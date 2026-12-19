import { z } from "zod";
import { parseRupiah } from "./format";

const uuid = z.string().uuid("Pilihan tidak valid");

/** Field nominal: string berformat ("Rp 1.000.000" / "1.000.000") atau angka → angka > 0.
 * Menerima keduanya agar validasi tetap jalan baik di form (state berformat)
 * maupun di server action (hasil transform zod). */
export const rupiahField = (label = "Nominal") =>
  z
    .union([z.string(), z.number()])
    .transform((v, ctx) => {
      const n = typeof v === "number" ? v : parseRupiah(v);
      if (!(n > 0))
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${label} harus lebih dari 0` });
      return n;
    })
    .pipe(z.number().max(999_999_999_999_999, `${label} terlalu besar`));

export const emailField = z
  .string({ required_error: "Email wajib diisi" })
  .trim()
  .min(1, "Email wajib diisi")
  .email("Format email tidak valid");

export const passwordField = z
  .string({ required_error: "Password wajib diisi" })
  .min(8, "Password minimal 8 karakter");

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ required_error: "Password wajib diisi" }).min(1, "Password wajib diisi"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80, "Nama terlalu panjang"),
    email: emailField,
    password: passwordField,
    confirm: z.string({ required_error: "Ulangi password wajib diisi" }),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Konfirmasi password tidak sama",
    path: ["confirm"],
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const sourceSchema = z.object({
  name: z.string().trim().min(1, "Nama sumber dana wajib diisi").max(50, "Nama terlalu panjang"),
  type: z.enum(["dompet", "rekening", "e-wallet", "lainnya"], {
    required_error: "Tipe wajib dipilih",
  }),
  initial_balance: z
    .union([z.string(), z.number()])
    .transform((v, ctx) => {
      const n = typeof v === "number" ? v : parseRupiah(v || "0");
      if (n < 0) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Saldo awal tidak valid" });
      return n;
    })
    .pipe(z.number().max(999_999_999_999_999)),
});
export type SourceValues = z.infer<typeof sourceSchema>;

/** Berlaku untuk pemasukan & pengeluaran (FR-3.1, FR-4.1) */
export const transactionSchema = z.object({
  source_id: uuid.pipe(z.string().min(1, "Sumber dana wajib dipilih")),
  category_id: uuid.pipe(z.string().min(1, "Kategori wajib dipilih")),
  type: z.enum(["income", "expense"]),
  amount: rupiahField("Nominal"),
  note: z.string().trim().max(200, "Catatan terlalu panjang").optional().or(z.literal("")),
  transaction_at: z
    .string({ required_error: "Tanggal & jam wajib diisi" })
    .min(1, "Tanggal & jam wajib diisi"),
});
export type TransactionValues = z.infer<typeof transactionSchema>;

export const budgetSchema = z.object({
  // '' = anggaran total (category_id null)
  category_id: z.string(),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Format bulan tidak valid"),
  amount_limit: rupiahField("Batas anggaran"),
});
export type BudgetValues = z.infer<typeof budgetSchema>;

export const goalSchema = z.object({
  name: z.string().trim().min(1, "Nama target wajib diisi").max(50, "Nama terlalu panjang"),
  type: z.enum(["dana_darurat", "tabungan", "lainnya"], { required_error: "Tipe wajib dipilih" }),
  target_amount: rupiahField("Nominal target"),
  deadline: z.string().optional().or(z.literal("")),
});
export type GoalValues = z.infer<typeof goalSchema>;

export const contributionSchema = z
  .object({
    goal_id: uuid,
    source_id: uuid.pipe(z.string().min(1, "Sumber dana wajib dipilih")),
    mode: z.enum(["setor", "tarik"]),
    amount: rupiahField("Nominal"),
    note: z.string().trim().max(200).optional().or(z.literal("")),
    contributed_at: z.string().min(1, "Tanggal & jam wajib diisi"),
  })
  .transform((v) => ({
    ...v,
    // penarikan disimpan sebagai angka negatif (PRD 8.3)
    signedAmount: v.mode === "tarik" ? -v.amount : v.amount,
  }));
export type ContributionValues = z.infer<typeof contributionSchema>;

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80, "Nama terlalu panjang"),
  emergency_months: z.coerce
    .number()
    .int()
    .min(3, "Pengali minimal 3")
    .max(6, "Pengali maksimal 6"),
});
export type ProfileValues = z.infer<typeof profileSchema>;
