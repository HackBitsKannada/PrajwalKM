export type AuditSeverity = "error" | "warn";

export interface AuditIssue {
  severity: AuditSeverity;
  message: string;
}

export interface AuditReport {
  source: "pkm-audit";
  viewportWidth: number;
  viewportHeight: number;
  issues: AuditIssue[];
  note: string | null;
  scannedAt: number;
}

/** Messages sent from the Viewport Lab to the page inside its frame. */
export const LAB_SOURCE = "pkm-lab";
