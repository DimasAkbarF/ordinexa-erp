export interface FormatDocNumberParams {
  pattern: string;
  prefix: string;
  branchCode: string;
  date: Date;
  sequence: number;
}

/**
 * Formatter pola penomoran dokumen deterministik (pure — aman dipakai di Client & Server).
 * Mendukung token: {PREFIX}, {BRANCH}, {YYYY}, {YY}, {MM}, {SEQ:N}
 */
export function formatDocumentNumber({
  pattern,
  prefix,
  branchCode,
  date,
  sequence,
}: FormatDocNumberParams): string {
  const yyyy = String(date.getFullYear());
  const yy = yyyy.slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");

  return pattern
    .replaceAll("{PREFIX}", prefix)
    .replaceAll("{BRANCH}", branchCode)
    .replaceAll("{YYYY}", yyyy)
    .replaceAll("{YY}", yy)
    .replaceAll("{MM}", mm)
    .replace(/\{SEQ:(\d+)\}/g, (_match, widthStr: string) => {
      const width = Number.parseInt(widthStr, 10);
      return String(sequence).padStart(width, "0");
    });
}
