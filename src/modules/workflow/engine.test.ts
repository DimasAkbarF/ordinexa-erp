import { describe, expect, it } from "vitest";
import { authorizeApprovalActor, resolveRequiredApprovalSteps } from "./engine";

describe("Approval Workflow Engine (Multi-Level & Delegation)", () => {
  it("menentukan level persetujuan bertingkat berdasarkan batas nominal", () => {
    const rules = [
      { stepOrder: 1, roleCode: "FINANCE_MANAGER", minAmount: "10000000", maxAmount: null },
      { stepOrder: 2, roleCode: "OWNER_DIRECTOR", minAmount: "50000000", maxAmount: null },
    ];

    expect(resolveRequiredApprovalSteps("5000000", rules)).toHaveLength(0);
    expect(resolveRequiredApprovalSteps("25000000", rules).map((r) => r.roleCode)).toEqual(["FINANCE_MANAGER"]);
    expect(resolveRequiredApprovalSteps("75000000", rules).map((r) => r.roleCode)).toEqual([
      "FINANCE_MANAGER",
      "OWNER_DIRECTOR",
    ]);
  });

  it("menolak self-approval dan menerima delegasi aktif", () => {
    const selfAttempt = authorizeApprovalActor({
      requesterId: "u-1",
      actorId: "u-1",
      assignedApproverId: "u-1",
    });
    expect(selfAttempt.allowed).toBe(false);

    const delegated = authorizeApprovalActor({
      requesterId: "u-1",
      actorId: "u-delegate",
      assignedApproverId: "u-mgr",
      delegatedToUserId: "u-delegate",
    });
    expect(delegated).toEqual({ allowed: true, actedOnBehalfOf: "u-mgr" });
  });
});
