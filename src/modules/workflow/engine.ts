import { type MoneyInput, money } from "@/lib/decimal";

export interface ApprovalRuleDef {
  stepOrder: number;
  roleCode: string;
  minAmount: MoneyInput;
  maxAmount?: MoneyInput | null;
}

/** Menentukan level persetujuan bertingkat berdasarkan nominal transaksi */
export function resolveRequiredApprovalSteps(amount: MoneyInput, rules: ApprovalRuleDef[]): ApprovalRuleDef[] {
  const amt = money(amount);
  return rules
    .filter((r) => {
      const meetsMin = amt.gte(money(r.minAmount));
      const meetsMax = r.maxAmount == null ? true : amt.lte(money(r.maxAmount));
      return meetsMin && meetsMax;
    })
    .sort((a, b) => a.stepOrder - b.stepOrder);
}

export interface ApprovalDecisionInput {
  requesterId: string;
  actorId: string;
  assignedApproverId: string;
  delegatedToUserId?: string | null;
}

export interface ApprovalDecisionAuth {
  allowed: boolean;
  actedOnBehalfOf: string | null;
  reason?: string;
}

/**
 * Menegakkan Segregation of Duties (pembuat dokumen tidak boleh self-approve)
 * dan mendukung Delegasi Persetujuan sementara.
 */
export function authorizeApprovalActor(input: ApprovalDecisionInput): ApprovalDecisionAuth {
  if (input.actorId === input.requesterId) {
    return {
      allowed: false,
      actedOnBehalfOf: null,
      reason: "Pembuat dokumen tidak diizinkan menyetujui transaksinya sendiri (Segregation of Duties).",
    };
  }
  if (input.actorId === input.assignedApproverId) {
    return { allowed: true, actedOnBehalfOf: null };
  }
  if (input.delegatedToUserId && input.actorId === input.delegatedToUserId) {
    return { allowed: true, actedOnBehalfOf: input.assignedApproverId };
  }
  return {
    allowed: false,
    actedOnBehalfOf: null,
    reason: "Anda bukan approver yang ditugaskan atau delegasi aktif untuk dokumen ini.",
  };
}
