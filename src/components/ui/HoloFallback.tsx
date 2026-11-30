/** CSS-only static core. It fills its parent zone (see .hero-orb in responsive.css). */
export default function HoloFallback() {
  return (
    <div aria-hidden="true" className="hero-orb-wrap">
      <div className="hero-orb">
        {/* Glow */}
        <div
          className="absolute inset-[-30%] rounded-full opacity-60"
          style={{
            background:
              "radial-gradient(closest-side, rgba(168,85,247,0.35), rgba(0,183,255,0.12) 60%, transparent)",
          }}
        />
        {/* Sphere */}
        <div
          className="absolute inset-[12%] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgba(0,183,255,0.55), rgba(168,85,247,0.45) 45%, rgba(5,5,8,0.92) 75%)",
            boxShadow: "0 0 60px rgba(168,85,247,0.45), inset 0 0 40px rgba(0,183,255,0.35)",
          }}
        />
        {/* Rings */}
        <div className="absolute inset-[-2%] animate-spin-slow rounded-full border border-dashed border-neon-blue/50" />
        <div className="absolute inset-[-8%] origin-center rotate-[-18deg] scale-y-[0.32]">
          <div className="h-full w-full animate-spin-slow rounded-full border border-dashed border-neon-green/40 [animation-direction:reverse]" />
        </div>
        <div className="absolute inset-[-14%] origin-center rotate-[24deg] scale-y-[0.4]">
          <div className="h-full w-full animate-spin-slow rounded-full border border-neon-purple/50" />
        </div>
      </div>
    </div>
  );
}
