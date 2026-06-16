import type { Period } from "@/types";

export const FREQUENCY_LABELS: Record<string, string> = {
  MONTHLY: "Mensual",
  BIWEEKLY: "Quincenal",
  WEEKLY: "Semanal",
  ANNUAL: "Anual",
  ONE_TIME: "Único",
};

export const FREQUENCY_OPTIONS = [
  { value: "MONTHLY", label: "Mensual" },
  { value: "BIWEEKLY", label: "Quincenal" },
  { value: "WEEKLY", label: "Semanal" },
  { value: "ANNUAL", label: "Anual" },
  { value: "ONE_TIME", label: "Único" },
] as const;

// Frecuencias válidas para gastos recurrentes (sin "Único")
export const RECURRING_FREQUENCY_OPTIONS = [
  { value: "MONTHLY", label: "Mensual" },
  { value: "BIWEEKLY", label: "Quincenal" },
  { value: "WEEKLY", label: "Semanal" },
  { value: "ANNUAL", label: "Anual" },
] as const;

export const EXPENSE_TYPE_LABELS: Record<string, string> = {
  RECURRING: "Recurrente",
  ONE_TIME: "Puntual",
};

export const EXPENSE_TYPE_OPTIONS = [
  { value: "RECURRING", label: "Recurrente" },
  { value: "ONE_TIME", label: "Puntual" },
] as const;

export const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  INCOME: "Ingreso",
  EXPENSE: "Gasto",
};

export const DEDUCTION_TYPE_OPTIONS = [
  { value: "FIXED", label: "Monto fijo ($)" },
  { value: "PERCENT", label: "Porcentaje (%)" },
  { value: "VARIABLE", label: "Variable (estimado)" },
] as const;

export const DEDUCTION_TYPE_LABELS: Record<string, string> = {
  FIXED: "Fijo",
  PERCENT: "%",
  VARIABLE: "Variable",
};

export const PERIOD_LABELS: Record<Period, string> = {
  MONTHLY: "Mensual",
  BIWEEKLY: "Quincenal",
  WEEKLY: "Semanal",
};

export const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "MONTHLY", label: "Mensual" },
  { value: "BIWEEKLY", label: "Quincenal" },
  { value: "WEEKLY", label: "Semanal" },
];

// Categorías predefinidas creadas con cada cuenta nueva
export const DEFAULT_INCOME_CATEGORIES = [
  "Salario fijo",
  "Décimo tercer mes",
  "Bono",
  "Freelance",
  "Inversión",
  "Otro",
];

export const DEFAULT_EXPENSE_CATEGORIES: { name: string; color: string }[] = [
  { name: "Vivienda", color: "#2563eb" },
  { name: "Alimentación", color: "#16a34a" },
  { name: "Transporte", color: "#f59e0b" },
  { name: "Salud", color: "#ef4444" },
  { name: "Entretenimiento", color: "#a855f7" },
  { name: "Educación", color: "#0ea5e9" },
  { name: "Deudas", color: "#dc2626" },
  { name: "Servicios", color: "#14b8a6" },
  { name: "Otro", color: "#6b7280" },
];

// Paleta de respaldo para categorías sin color asignado
export const CHART_COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#0ea5e9",
  "#14b8a6",
  "#ec4899",
  "#84cc16",
  "#6b7280",
];
