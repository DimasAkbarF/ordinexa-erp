import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { documentSequences } from "@/db/schema";
import { formatDocumentNumber } from "./format";

export { type FormatDocNumberParams, formatDocumentNumber } from "./format";

export interface NextDocNumberInput {
  companyId: string;
  branchId: string;
  branchCode: string;
  docType: string;
  prefix: string;
  pattern?: string;
  date?: Date;
}

/**
 * Race-Safe Auto-Numbering Engine menggunakan PostgreSQL INSERT ... ON CONFLICT DO UPDATE RETURNING.
 * Menjamin tidak pernah ada nomor dokumen duplikat pada request konkuren.
 */
export async function nextDocumentNumber(input: NextDocNumberInput): Promise<string> {
  const db = getDb();
  const date = input.date ?? new Date();
  const periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const pattern = input.pattern ?? "{PREFIX}/{BRANCH}/{YYYY}/{MM}/{SEQ:5}";

  const [row] = await db
    .insert(documentSequences)
    .values({
      companyId: input.companyId,
      branchId: input.branchId,
      docType: input.docType,
      prefix: input.prefix,
      pattern,
      periodKey,
      lastNumber: 1,
    })
    .onConflictDoUpdate({
      target: [
        documentSequences.companyId,
        documentSequences.branchId,
        documentSequences.docType,
        documentSequences.periodKey,
      ],
      set: {
        lastNumber: sql`${documentSequences.lastNumber} + 1`,
        updatedAt: new Date(),
      },
    })
    .returning({ lastNumber: documentSequences.lastNumber });

  return formatDocumentNumber({
    pattern,
    prefix: input.prefix,
    branchCode: input.branchCode,
    date,
    sequence: row.lastNumber,
  });
}
