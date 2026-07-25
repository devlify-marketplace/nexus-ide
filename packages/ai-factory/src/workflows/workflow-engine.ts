/**
 * @nexus/ai-factory — Workflow Engine & Human Approvals
 */

export interface ApprovalGate {
  id: string;
  actionName: string;
  approved: boolean;
  timestamp?: number;
}

export class WorkflowEngine {
  private _gates = new Map<string, ApprovalGate>();

  requestApproval(actionName: string): ApprovalGate {
    const id = `appr-${Date.now()}`;
    const gate: ApprovalGate = { id, actionName, approved: false };
    this._gates.set(id, gate);
    return gate;
  }

  approve(id: string): boolean {
    const g = this._gates.get(id);
    if (!g) return false;
    g.approved = true;
    g.timestamp = Date.now();
    return true;
  }

  isApproved(id: string): boolean {
    return this._gates.get(id)?.approved ?? false;
  }
}
