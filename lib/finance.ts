import type { Period } from "@/types";
import {
  getPeriodRange,
  isWithinRange,
  projectRecurring,
  type PeriodRange,
} from "@/lib/period";
import { toNumber } from "@/lib/format";

type AnyFrequency = "MONTHLY" | "BIWEEKLY" | "WEEKLY" | "ANNUAL" | "ONE_TIME";

export interface ExpenseLike {
  amount: unknown;
  type: "RECURRING" | "ONE_TIME";
  frequency: string | null;
  dueDate: Date | string | null;
  categoryId: string;
  isPaid?: boolean;
}

export interface DeductionLike {
  type: "FIXED" | "PERCENT" | "VARIABLE";
  value: unknown;
}

export interface IncomeLike {
  amount: unknown;
  frequency: string;
  isRecurring: boolean;
  receivedAt: Date | string | null;
  deductions?: DeductionLike[];
}

/**
 * Suma de deducciones de un ingreso, dado su monto bruto.
 * `PERCENT` se calcula sobre el bruto; `FIXED` y `VARIABLE` son montos en USD.
 */
export function deductionsTotal(gross: number, deductions: DeductionLike[]): number {
  return deductions.reduce((sum, d) => {
    const v = toNumber(d.value);
    return sum + (d.type === "PERCENT" ? (gross * v) / 100 : v);
  }, 0);
}

/** Monto neto de un ingreso (bruto − deducciones), nunca negativo. */
export function netIncomeAmount(income: IncomeLike): number {
  const gross = toNumber(income.amount);
  const net = gross - deductionsTotal(gross, income.deductions ?? []);
  return Math.max(0, net);
}

/** Monto de un gasto proyectado al período seleccionado. */
export function expenseForPeriod(
  expense: ExpenseLike,
  period: Period,
  range: PeriodRange,
): number {
  const amount = toNumber(expense.amount);
  if (expense.type === "RECURRING" && expense.frequency) {
    return projectRecurring(amount, expense.frequency as AnyFrequency, period);
  }
  return isWithinRange(expense.dueDate, range) ? amount : 0;
}

/** Monto NETO de un ingreso (bruto − deducciones) proyectado al período seleccionado. */
export function incomeForPeriod(
  income: IncomeLike,
  period: Period,
  range: PeriodRange,
): number {
  const amount = netIncomeAmount(income);
  if (income.isRecurring && income.frequency !== "ONE_TIME") {
    return projectRecurring(amount, income.frequency as AnyFrequency, period);
  }
  return isWithinRange(income.receivedAt, range) ? amount : 0;
}

export function totalIncome(incomes: IncomeLike[], period: Period, ref?: Date): number {
  const range = getPeriodRange(period, ref);
  return incomes.reduce((sum, i) => sum + incomeForPeriod(i, period, range), 0);
}

export function totalExpenses(expenses: ExpenseLike[], period: Period, ref?: Date): number {
  const range = getPeriodRange(period, ref);
  return expenses.reduce((sum, e) => sum + expenseForPeriod(e, period, range), 0);
}

export interface UpcomingExpense {
  id: string;
  name: string;
  amount: unknown;
  type: "RECURRING" | "ONE_TIME";
  paymentDay: number | null;
  dueDate: Date | string | null;
  isPaid: boolean;
  categoryId: string;
}

/** Calcula la próxima fecha de pago de un gasto (o null si no aplica). */
export function nextPaymentDate(
  expense: Pick<UpcomingExpense, "type" | "paymentDay" | "dueDate">,
  from: Date = new Date(),
): Date | null {
  if (expense.type === "ONE_TIME") {
    if (!expense.dueDate) return null;
    const due = new Date(expense.dueDate);
    return Number.isNaN(due.getTime()) ? null : due;
  }

  if (!expense.paymentDay) return null;
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let candidate = new Date(from.getFullYear(), from.getMonth(), expense.paymentDay);
  if (candidate < today) {
    candidate = new Date(from.getFullYear(), from.getMonth() + 1, expense.paymentDay);
  }
  return candidate;
}

export interface UpcomingPayment {
  id: string;
  name: string;
  amount: number;
  date: Date;
  categoryId: string;
  isPaid: boolean;
}

/** Gastos con fecha de pago dentro de los próximos `days` días, ordenados por fecha. */
export function upcomingPayments(
  expenses: UpcomingExpense[],
  days = 15,
  from: Date = new Date(),
): UpcomingPayment[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + days);

  const results: UpcomingPayment[] = [];
  for (const expense of expenses) {
    const date = nextPaymentDate(expense, from);
    if (!date) continue;
    if (date >= start && date <= end) {
      results.push({
        id: expense.id,
        name: expense.name,
        amount: toNumber(expense.amount),
        date,
        categoryId: expense.categoryId,
        isPaid: expense.isPaid,
      });
    }
  }

  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Suma de gastos por categoría proyectada al período. */
export function expensesByCategory(
  expenses: ExpenseLike[],
  period: Period,
  ref?: Date,
): Map<string, number> {
  const range = getPeriodRange(period, ref);
  const map = new Map<string, number>();
  for (const expense of expenses) {
    const amount = expenseForPeriod(expense, period, range);
    if (amount <= 0) continue;
    map.set(expense.categoryId, (map.get(expense.categoryId) ?? 0) + amount);
  }
  return map;
}
