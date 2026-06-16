import { z } from "zod";

const emptyToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

const optionalString = z.preprocess(emptyToUndefined, z.string().trim().max(1000).optional());
const optionalDate = z.preprocess(emptyToUndefined, z.coerce.date().optional());

// FormData entrega strings; interpretamos "true"/"on"/"1" como verdadero.
const boolFromForm = z.preprocess(
  (v) => v === true || v === "true" || v === "on" || v === "1",
  z.boolean(),
);

const frequencyEnum = z.enum(["MONTHLY", "BIWEEKLY", "WEEKLY", "ANNUAL", "ONE_TIME"]);
const recurringFrequencyEnum = z.enum(["MONTHLY", "BIWEEKLY", "WEEKLY", "ANNUAL"]);

// ─── Auth ─────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.email("Correo electrónico inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "El nombre es requerido"),
    email: z.email("Correo electrónico inválido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirma la contraseña"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

// ─── Categorías ──────────────────────────────────────────────────────────

export const incomeCategorySchema = z.object({
  name: z.string().trim().min(1, "El nombre es requerido").max(60),
});

export const expenseCategorySchema = z.object({
  name: z.string().trim().min(1, "El nombre es requerido").max(60),
  budgetLimit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().nonnegative("Debe ser un número positivo").optional(),
  ),
  color: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^#([0-9a-fA-F]{6})$/, "Color hexadecimal inválido (ej. #2563eb)")
      .optional(),
  ),
});

// ─── Ingresos ────────────────────────────────────────────────────────────

// Las deducciones llegan al server action como un string JSON (campo hidden del form).
function safeJsonParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export const deductionSchema = z
  .object({
    name: z.string().trim().min(1, "El nombre es requerido").max(60),
    type: z.enum(["FIXED", "PERCENT", "VARIABLE"]),
    value: z.coerce.number().positive("El valor debe ser mayor a 0"),
  })
  .refine((d) => d.type !== "PERCENT" || d.value <= 100, {
    message: "El porcentaje no puede superar 100",
    path: ["value"],
  });

export const incomeSchema = z.object({
  name: z.string().trim().min(1, "El nombre es requerido").max(120),
  categoryId: z.string().min(1, "Selecciona una categoría"),
  amount: z.coerce.number().positive("El monto debe ser mayor a 0"),
  frequency: frequencyEnum,
  isRecurring: boolFromForm.default(false),
  receivedAt: optionalDate,
  notes: optionalString,
  deductions: z.preprocess(
    (v) => (typeof v === "string" ? safeJsonParse(v) : (v ?? [])),
    z.array(deductionSchema).max(20, "Demasiadas deducciones"),
  ),
});

// ─── Gastos ──────────────────────────────────────────────────────────────

export const expenseSchema = z
  .object({
    name: z.string().trim().min(1, "El nombre es requerido").max(120),
    categoryId: z.string().min(1, "Selecciona una categoría"),
    amount: z.coerce.number().positive("El monto debe ser mayor a 0"),
    type: z.enum(["RECURRING", "ONE_TIME"]),
    frequency: z.preprocess(emptyToUndefined, recurringFrequencyEnum.optional()),
    paymentDay: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int().min(1, "Día inválido").max(31, "Día inválido").optional(),
    ),
    dueDate: optionalDate,
    isPaid: boolFromForm.default(false),
    notes: optionalString,
  })
  .refine((d) => d.type !== "RECURRING" || !!d.frequency, {
    message: "Selecciona una frecuencia",
    path: ["frequency"],
  })
  .refine((d) => d.type !== "ONE_TIME" || !!d.dueDate, {
    message: "Selecciona la fecha de pago",
    path: ["dueDate"],
  });

// ─── Transacciones ───────────────────────────────────────────────────────

export const transactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  name: z.string().trim().min(1, "El nombre es requerido").max(120),
  amount: z.coerce.number().positive("El monto debe ser mayor a 0"),
  categoryId: z.string().min(1, "Selecciona una categoría"),
  date: z.coerce.date(),
  expenseId: optionalString,
  incomeId: optionalString,
  notes: optionalString,
});

// ─── Perfil ──────────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "El nombre es requerido").max(80),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es requerida"),
  newPassword: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres"),
});

export type LoginInput = z.input<typeof loginSchema>;
export type RegisterInput = z.input<typeof registerSchema>;
export type IncomeInput = z.input<typeof incomeSchema>;
export type DeductionInput = z.infer<typeof deductionSchema>;
export type ExpenseInput = z.input<typeof expenseSchema>;
export type TransactionInput = z.input<typeof transactionSchema>;
export type IncomeCategoryInput = z.input<typeof incomeCategorySchema>;
export type ExpenseCategoryInput = z.input<typeof expenseCategorySchema>;
