interface AudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

/**
 * A soft ambient drone synthesised live with the Web Audio API.
 * There are no audio files, no downloads and nothing copyrighted.
 * Must be started from a user gesture (browsers block autoplay).
 */
export class AmbientSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sources: OscillatorNode[] = [];
  private stopTimer = 0;
  private active = false;

  get playing(): boolean {
    return this.active;
  }

  async start(): Promise<void> {
    if (this.active) return;
    window.clearTimeout(this.stopTimer);
    this.teardownGraph();

    const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Ctor) throw new Error("Web Audio is not supported in this browser.");
    if (!this.ctx) this.ctx = new Ctor();
    const ctx = this.ctx;
    await ctx.resume();

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(0.07, now + 2.5); // gentle fade-in, quiet overall

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 480;
    filter.Q.value = 0.7;
    filter.connect(master);
    master.connect(ctx.destination);

    // [frequency Hz, wave, level, detune cents]
    const voices: ReadonlyArray<readonly [number, OscillatorType, number, number]> = [
      [55, "sine", 0.5, 0],
      [82.41, "sine", 0.32, 4],
      [110, "triangle", 0.16, -6],
      [164.81, "sine", 0.06, 2],
    ];
    voices.forEach(([frequency, type, level, detune]) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.detune.value = detune;
      const gain = ctx.createGain();
      gain.gain.value = level;
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      this.sources.push(osc);
    });

    // Very slow movement: the filter opens and closes, the volume "breathes".
    const filterLfo = ctx.createOscillator();
    filterLfo.frequency.value = 0.06;
    const filterLfoGain = ctx.createGain();
    filterLfoGain.gain.value = 180;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);
    filterLfo.start(now);
    this.sources.push(filterLfo);

    const breathe = ctx.createOscillator();
    breathe.frequency.value = 0.045;
    const breatheGain = ctx.createGain();
    breatheGain.gain.value = 0.015;
    breathe.connect(breatheGain);
    breatheGain.connect(master.gain);
    breathe.start(now);
    this.sources.push(breathe);

    this.master = master;
    this.active = true;
  }

  /** Fade out, then release everything. */
  stop(): void {
    if (!this.active || !this.ctx || !this.master) return;
    this.active = false;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.8);

    window.clearTimeout(this.stopTimer);
    this.stopTimer = window.setTimeout(() => {
      this.teardownGraph();
      void ctx.suspend();
    }, 900);
  }

  /** Pause while the tab is hidden (saves battery). */
  pause(): void {
    if (this.active && this.ctx) void this.ctx.suspend();
  }

  resume(): void {
    if (this.active && this.ctx) void this.ctx.resume();
  }

  dispose(): void {
    window.clearTimeout(this.stopTimer);
    this.active = false;
    this.teardownGraph();
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx && ctx.state !== "closed") void ctx.close();
  }

  private teardownGraph(): void {
    this.sources.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        /* already stopped */
      }
      osc.disconnect();
    });
    this.sources = [];
    this.master?.disconnect();
    this.master = null;
  }
}
