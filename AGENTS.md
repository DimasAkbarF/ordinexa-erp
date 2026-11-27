# AGENTS.md — Aturan Wajib AI & Developer (NEXORA ERP / `ordinexa-erp`)

Setiap AI agent dan developer yang bekerja di repositori ini **WAJIB** mematuhi aturan berikut sebelum membuat atau mengubah file apa pun.

## 1. Sumber Kebenaran (Baca Sebelum Coding)
1. [docs/constraints.md](./docs/constraints.md) — Larangan mutlak & pagar teknis.
2. [docs/task.md](./docs/task.md) — Roadmap bertahap Phase 0–8 (cek fase aktif).
3. [docs/style.md](./docs/style.md) — Sistem desain Emerald/Forest Green & Anti-AI-Slop.
4. [docs/architecture.md](./docs/architecture.md), [docs/db.md](./docs/db.md), [docs/business-rules.md](./docs/business-rules.md), [docs/navigation.md](./docs/navigation.md).

## 2. Aturan Mutlak (Build-Breaking Jika Dilanggar)
- **ZERO `lucide-react`**: Dilarang menginstal atau mengimpor `lucide-react` di mana pun. Gunakan **`@tabler/icons-react`** (`"iconLibrary": "tabler"` di `components.json`).
- **Full shadcn/ui & Template-First**: Jangan menulis primitif UI dari nol. Gunakan komponen resmi `shadcn/ui`, official blocks, dan fondasi starter template **Studio Admin (`next-shadcn-admin-dashboard`)**.
- **Kerjakan Bertahap (1 Fase / 1 Slice per Iterasi)**: Dilarang membuat boilerplate banyak modul sekaligus atau loncat fase sebelum Verification Gate fase aktif lulus dan disetujui user.
- **Anti-AI-Slop**: Palet Emerald/Forest Green + gradien hijau sangat halus (*subtle*) hanya lewat 3 utility class resmi di `docs/style.md`. Tanpa emoji di UI, tanpa gradien neon/ungu, wajib `font-mono tabular-nums text-right` untuk seluruh nominal.
- **Presisi Finansial & Double-Entry**: Dilarang memakai JavaScript `Number` untuk uang; wajib `decimal.js` + PostgreSQL `NUMERIC(18,2)`. Setiap jurnal `POSTED` wajib `SUM(debit) === SUM(credit)` dan mematuhi Period Lock.
- **Zero Client-Side Auth Trust**: Seluruh mutasi wajib lewat `createProtectedAction` (Zod + RBAC + Branch Scope + Audit Log).

## 3. Verifikasi Wajib Sebelum Selesai
Setiap perubahan kode wajib lulus:
```bash
pnpm tsc --noEmit && pnpm lint && pnpm build
```
Dan pastikan tidak ada impor `lucide-react` di seluruh codebase.
