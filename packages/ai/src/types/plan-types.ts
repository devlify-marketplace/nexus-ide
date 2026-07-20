// src/types/plan-types.ts
/**
 * Types describing a planning structure for AI requests.
 */
export interface Subtask {
  /** Unique identifier for the subtask */
  id: string;
  /** Human‑readable description of what the subtask should accomplish */
  description: string;
  /** Optional list of target files or resources */
  targets?: string[];
  /** Optional estimated duration in seconds */
  estimateSeconds?: number;
}

export interface Plan {
  /** Identifier linking back to the original request */
  requestId: string;
  /** Creation timestamp */
  createdAt: Date;
  /** Ordered list of subtasks */
  subtasks: Subtask[];
}
