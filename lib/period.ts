import type { Period } from "@/types";

export interface PeriodRange {
  start: Date;
  end: Date;
}

/** Devuelve el rango [inicio, fin] del período según la fecha de referencia. */
export function getPeriodRange(period: Period, ref: Date = new Date()): PeriodRange {
  const d = new Date(ref);
  const year = d.getFullYear();
  const month = d.getMonth();

  if (period === "MONTHLY") {
    return {
      start: new Date(year, month, 1, 0, 0, 0, 0),
      end: new Date(year, month + 1, 0, 23, 59, 59, 999),
    };
  }

  if (period === "BIWEEKLY") {
    if (d.getDate() <= 15) {
      return {
        start: new Date(year, month, 1, 0, 0, 0, 0),
        end: new Date(year, month, 15, 23, 59, 59, 999),
      };
    }
    return {
      start: new Date(year, month, 16, 0, 0, 0, 0),
      end: new Date(year, month + 1, 0, 23, 59, 59, 999),
    };
  }

  // WEEKLY: lunes a domingo
  const dayOfWeek = d.getDay(); // 0 = domingo ... 6 = sábado
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  const start = new Date(year, month, d.getDate() - daysSinceMonday, 0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/** Devuelve los rangos de los últimos `count` períodos (más antiguo primero). */
export function getRecentPeriods(period: Period, count: number, ref: Date = new Date()): PeriodRange[] {
  const ranges: PeriodRange[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const cursor = shiftDate(period, ref, -i);
    ranges.push(getPeriodRange(period, cursor));
  }
  return ranges;
}

function shiftDate(period: Period, ref: Date, steps: number): Date {
  const d = new Date(ref);
  if (period === "MONTHLY") {
    d.setMonth(d.getMonth() + steps);
  } else if (period === "BIWEEKLY") {
    d.setDate(d.getDate() + steps * 15);
  } else {
    d.setDate(d.getDate() + steps * 7);
  }
  return d;
}

export const PERIODS_PER_YEAR: Record<Period, number> = {
  MONTHLY: 12,
  BIWEEKLY: 24,
  WEEKLY: 52,
};

type AnyFrequency = "MONTHLY" | "BIWEEKLY" | "WEEKLY" | "ANNUAL" | "ONE_TIME";

/** Convierte un monto recurrente a su equivalente anual. */
export function toAnnual(amount: number, frequency: AnyFrequency): number {
  switch (frequency) {
    case "MONTHLY":
      return amount * 12;
    case "BIWEEKLY":
      return amount * 24;
    case "WEEKLY":
      return amount * 52;
    case "ANNUAL":
    case "ONE_TIME":
      return amount;
    default:
      return amount;
  }
}

/**
 * Proyecta un monto recurrente a la duración del período seleccionado.
 * Ej.: mensual $100 → quincenal $50; semanal $25 → mensual ~$108.
 */
export function projectRecurring(amount: number, frequency: AnyFrequency, target: Period): number {
  return toAnnual(amount, frequency) / PERIODS_PER_YEAR[target];
}

export function isWithinRange(date: Date | string | null | undefined, range: PeriodRange): boolean {
  if (!date) return false;
  const t = (date instanceof Date ? date : new Date(date)).getTime();
  if (Number.isNaN(t)) return false;
  return t >= range.start.getTime() && t <= range.end.getTime();
}

/** Etiqueta corta para un rango (ej. "Jun", "1-15 Jun", "9-15 Jun"). */
export function formatPeriodLabel(period: Period, range: PeriodRange): string {
  if (period === "MONTHLY") {
    return new Intl.DateTimeFormat("es", { month: "short", year: "2-digit" }).format(range.start);
  }
  const monthFmt = new Intl.DateTimeFormat("es", { month: "short" });
  return `${range.start.getDate()}-${range.end.getDate()} ${monthFmt.format(range.start)}`;
}
