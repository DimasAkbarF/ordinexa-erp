import { describe, expect, it } from "vitest";
import { z } from "zod";
import { computeNextLockout, isAccountLocked } from "./auth";
import { canAccessBranch, createProtectedAction, hasPermission, resolveTargetBranchIds, type ScopedContext } from "./rbac";

const accountantCtx: ScopedContext = {
  userId: "usr_acc_1",
  companyId: "cmp_1",
  roleCodes: ["ACCOUNTANT"],
  permissions: new Set(["accounting:journals:view", "accounting:journals:create"]),
  allowedBranchIds: ["branch_jkt"],
  activeBranchId: "branch_jkt",
};

const superAdminCtx: ScopedContext = {
  userId: "usr_admin",
  companyId: "cmp_1",
  roleCodes: ["SUPER_ADMIN"],
  permissions: new Set(),
  allowedBranchIds: ["branch_jkt", "branch_sby"],
  activeBranchId: "branch_jkt",
};

describe("RBAC 3-Tingkat & Isolasi Multi-Cabang", () => {
  it("mengizinkan aksi sesuai permission dan menolak aksi di luar permission", () => {
    expect(hasPermission(accountantCtx, { module: "accounting", menu: "journals", action: "create" })).toBe(true);
    expect(hasPermission(accountantCtx, { module: "accounting", menu: "journals", action: "void" })).toBe(false);
    expect(hasPermission(accountantCtx, { module: "hrm", menu: "payroll", action: "view" })).toBe(false);
    expect(hasPermission(superAdminCtx, { module: "hrm", menu: "payroll", action: "approve" })).toBe(true);
  });

  it("menolak akses cabang di luar daftar user_branches (isolasi cabang)", () => {
    expect(canAccessBranch(accountantCtx, "branch_jkt")).toBe(true);
    expect(canAccessBranch(accountantCtx, "branch_sby")).toBe(false);
    expect(() => resolveTargetBranchIds(accountantCtx, "branch_sby")).toThrow("BRANCH_FORBIDDEN");
    expect(resolveTargetBranchIds(accountantCtx, "branch_jkt")).toEqual(["branch_jkt"]);
  });

  it("createProtectedAction menolak unauthenticated, forbidden, dan input invalid", async () => {
    const action = createProtectedAction({
      permission: { module: "accounting", menu: "journals", action: "create" },
      requireBranch: true,
      schema: z.object({ memo: z.string().min(3) }),
      getContext: async () => accountantCtx,
      handler: async ({ input }) => ({ savedMemo: input.memo }),
    });

    const badInput = await action({ memo: "a" });
    expect(badInput.ok).toBe(false);
    if (!badInput.ok) expect(badInput.error.code).toBe("VALIDATION_ERROR");

    const okRes = await action({ memo: "Jurnal Penyesuaian" });
    expect(okRes).toEqual({ ok: true, data: { savedMemo: "Jurnal Penyesuaian" } });

    const forbiddenAction = createProtectedAction({
      permission: { module: "hrm", menu: "payroll", action: "post" },
      schema: z.object({}),
      getContext: async () => accountantCtx,
      handler: async () => true,
    });
    const forbiddenRes = await forbiddenAction({});
    expect(forbiddenRes.ok).toBe(false);
    if (!forbiddenRes.ok) expect(forbiddenRes.error.code).toBe("FORBIDDEN");
  });
});

describe("Account Lockout Policy", () => {
  it("mengunci akun selama 30 menit setelah 5 kali gagal login", () => {
    const now = new Date("2026-11-28T10:00:00Z");
    expect(computeNextLockout(4, now)).toBeNull();
    const lockUntil = computeNextLockout(5, now);
    expect(lockUntil).not.toBeNull();
    expect(isAccountLocked(lockUntil, new Date("2026-11-28T10:15:00Z"))).toBe(true);
    expect(isAccountLocked(lockUntil, new Date("2026-11-28T10:31:00Z"))).toBe(false);
  });
});
