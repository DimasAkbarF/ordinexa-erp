import type { z } from "zod";

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "approve"
  | "post"
  | "void"
  | "export"
  | "print";

export interface PermissionKey {
  module: string;
  menu: string;
  action: PermissionAction;
}

export interface ScopedContext {
  userId: string;
  companyId: string;
  roleCodes: string[];
  permissions: Set<string>;
  allowedBranchIds: string[];
  activeBranchId: string | null;
  ipAddress?: string | null;
}

export type ActionErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "BRANCH_FORBIDDEN"
  | "PERIOD_LOCKED"
  | "INSUFFICIENT_STOCK"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: ActionErrorCode;
        message: string;
        fieldErrors?: Record<string, string[]>;
      };
    };

export function toPermissionString(p: PermissionKey): string {
  return `${p.module}:${p.menu}:${p.action}`;
}

export function hasPermission(ctx: ScopedContext, required: PermissionKey): boolean {
  if (ctx.roleCodes.includes("SUPER_ADMIN")) return true;
  const key = toPermissionString(required);
  return (
    ctx.permissions.has(key) ||
    ctx.permissions.has(`${required.module}:${required.menu}:*`) ||
    ctx.permissions.has(`${required.module}:*:*`)
  );
}

export function canAccessBranch(ctx: ScopedContext, targetBranchId: string): boolean {
  if (ctx.roleCodes.includes("SUPER_ADMIN")) return true;
  return ctx.allowedBranchIds.includes(targetBranchId);
}

export function resolveTargetBranchIds(ctx: ScopedContext, requestedBranchId?: string | null): string[] {
  if (requestedBranchId) {
    if (!canAccessBranch(ctx, requestedBranchId)) {
      throw new Error("BRANCH_FORBIDDEN");
    }
    return [requestedBranchId];
  }
  if (ctx.activeBranchId && canAccessBranch(ctx, ctx.activeBranchId)) {
    return [ctx.activeBranchId];
  }
  return ctx.allowedBranchIds;
}

interface ProtectedActionOptions<TSchema extends z.ZodTypeAny, TResult> {
  permission: PermissionKey;
  requireBranch?: boolean;
  schema: TSchema;
  getContext: () => Promise<ScopedContext | null>;
  handler: (args: { input: z.infer<TSchema>; ctx: ScopedContext }) => Promise<TResult>;
}

/**
 * Wrapper wajib untuk seluruh Server Action mutasi (docs/api.md & docs/constraints.md).
 * Menegakkan: Session -> RBAC 3 tingkat -> Branch Scope -> Zod Validation -> Execution.
 */
export function createProtectedAction<TSchema extends z.ZodTypeAny, TResult>(
  options: ProtectedActionOptions<TSchema, TResult>,
) {
  return async (rawInput: unknown): Promise<ActionResult<TResult>> => {
    const ctx = await options.getContext();
    if (!ctx) {
      return {
        ok: false,
        error: { code: "UNAUTHORIZED", message: "Sesi tidak valid atau telah berakhir." },
      };
    }

    if (!hasPermission(ctx, options.permission)) {
      return {
        ok: false,
        error: {
          code: "FORBIDDEN",
          message: `Anda tidak memiliki izin untuk aksi ${toPermissionString(options.permission)}.`,
        },
      };
    }

    if (options.requireBranch && !ctx.activeBranchId && ctx.allowedBranchIds.length === 0) {
      return {
        ok: false,
        error: { code: "BRANCH_FORBIDDEN", message: "Cabang aktif belum dipilih atau tidak diizinkan." },
      };
    }

    const parsed = options.schema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Data masukan tidak valid.",
          fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        },
      };
    }

    try {
      const data = await options.handler({ input: parsed.data, ctx });
      return { ok: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Terjadi kesalahan internal.";
      if (message === "BRANCH_FORBIDDEN") {
        return {
          ok: false,
          error: { code: "BRANCH_FORBIDDEN", message: "Akses data cabang ditolak." },
        };
      }
      if (message === "PERIOD_LOCKED") {
        return {
          ok: false,
          error: { code: "PERIOD_LOCKED", message: "Periode akuntansi pada tanggal transaksi sudah dikunci." },
        };
      }
      return {
        ok: false,
        error: { code: "INTERNAL_ERROR", message },
      };
    }
  };
}
