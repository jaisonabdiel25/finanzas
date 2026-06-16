"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { createIncome, updateIncome } from "@/app/actions/incomes";
import { IncomeCategoryDialog } from "@/components/categories/income-category-dialog";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FREQUENCY_OPTIONS, DEDUCTION_TYPE_OPTIONS } from "@/lib/constants";
import { deductionsTotal } from "@/lib/finance";
import { formatCurrency, toNumber } from "@/lib/format";

type DeductionType = "FIXED" | "PERCENT" | "VARIABLE";

export interface IncomeFormDeduction {
  name: string;
  type: DeductionType;
  value: number;
}

interface DeductionRow {
  key: string;
  name: string;
  type: DeductionType;
  value: string;
}

export interface IncomeFormInitial {
  id: string;
  name: string;
  categoryId: string;
  amount: number;
  frequency: string;
  isRecurring: boolean;
  receivedAt: string;
  notes: string;
  deductions: IncomeFormDeduction[];
}

let rowCounter = 0;
const newRow = (): DeductionRow => ({
  key: `d${rowCounter++}`,
  name: "",
  type: "FIXED",
  value: "",
});

export function IncomeForm({
  categories,
  initial,
}: {
  categories: { id: string; name: string }[];
  initial?: IncomeFormInitial;
}) {
  const isEdit = Boolean(initial);
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    isEdit ? updateIncome : createIncome,
    {},
  );
  const [recurring, setRecurring] = useState(initial?.isRecurring ?? true);
  const [amount, setAmount] = useState(
    initial?.amount != null ? String(initial.amount) : "",
  );
  const [deductions, setDeductions] = useState<DeductionRow[]>(
    initial?.deductions.map((d) => ({
      key: `d${rowCounter++}`,
      name: d.name,
      type: d.type,
      value: String(d.value),
    })) ?? [],
  );

  const updateRow = (key: string, patch: Partial<DeductionRow>) =>
    setDeductions((rows) =>
      rows.map((r) => (r.key === key ? { ...r, ...patch } : r)),
    );
  const removeRow = (key: string) =>
    setDeductions((rows) => rows.filter((r) => r.key !== key));

  const gross = toNumber(amount);
  const totalDeductions = deductionsTotal(
    gross,
    deductions.map((d) => ({ type: d.type, value: d.value })),
  );
  const net = Math.max(0, gross - totalDeductions);
  const hasVariable = deductions.some((d) => d.type === "VARIABLE");
  const deductionsPayload = JSON.stringify(
    deductions.map((d) => ({ name: d.name, type: d.type, value: d.value })),
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.message ?? "Guardado.");
      router.push("/ingresos");
    } else if (state.success === false && state.message && !state.errors) {
      toast.error(state.message);
    }
  }, [state, router]);

  const categoryItems = categories.map((c) => ({ value: c.id, label: c.name }));

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="space-y-5">
          {isEdit ? <input type="hidden" name="id" value={initial!.id} /> : null}

          <div className="space-y-2">
            <Label htmlFor="name">Nombre / descripción</Label>
            <Input
              id="name"
              name="name"
              defaultValue={initial?.name}
              placeholder="Ej. Salario empresa X"
              required
            />
            <FieldError messages={state.errors?.name} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="categoryId">Categoría</Label>
                <IncomeCategoryDialog
                  onSuccess={() => router.refresh()}
                  trigger={
                    <Button type="button" variant="ghost" size="xs">
                      <PlusIcon />
                      Nueva
                    </Button>
                  }
                />
              </div>
              <Select
                name="categoryId"
                defaultValue={initial?.categoryId}
                items={categoryItems}
                required
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError messages={state.errors?.categoryId} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Monto (USD)</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
              />
              <FieldError messages={state.errors?.amount} />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="frequency">Frecuencia</Label>
              <Select
                name="frequency"
                defaultValue={initial?.frequency ?? "MONTHLY"}
                items={FREQUENCY_OPTIONS as unknown as { value: string; label: string }[]}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona la frecuencia" />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError messages={state.errors?.frequency} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="receivedAt">Día / fecha de recepción</Label>
              <Input
                id="receivedAt"
                name="receivedAt"
                type="date"
                defaultValue={initial?.receivedAt || ""}
              />
              <FieldError messages={state.errors?.receivedAt} />
            </div>
          </div>

          {/* Deducciones */}
          <div className="space-y-3 rounded-lg border p-3">
            <input type="hidden" name="deductions" value={deductionsPayload} />
            <div className="flex items-center justify-between gap-2">
              <div>
                <Label>Deducciones</Label>
                <p className="text-sm text-muted-foreground">
                  Descuentos sobre el bruto (Seguro Social, ISR, AFP…).
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setDeductions((rows) => [...rows, newRow()])}
              >
                <PlusIcon />
                Agregar
              </Button>
            </div>

            {deductions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sin deducciones. El neto es igual al bruto.
              </p>
            ) : (
              <div className="space-y-2">
                {deductions.map((row) => (
                  <div key={row.key} className="flex flex-wrap items-start gap-2">
                    <Input
                      aria-label="Nombre de la deducción"
                      className="min-w-32 flex-1"
                      placeholder="Ej. Seguro Social"
                      value={row.name}
                      onChange={(e) => updateRow(row.key, { name: e.target.value })}
                      required
                    />
                    <Select
                      value={row.type}
                      onValueChange={(value) =>
                        updateRow(row.key, { type: value as DeductionType })
                      }
                      items={DEDUCTION_TYPE_OPTIONS as unknown as { value: string; label: string }[]}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DEDUCTION_TYPE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      aria-label="Valor de la deducción"
                      className="w-28"
                      type="number"
                      min="0"
                      step="0.01"
                      max={row.type === "PERCENT" ? "100" : undefined}
                      placeholder={row.type === "PERCENT" ? "%" : "$"}
                      value={row.value}
                      onChange={(e) => updateRow(row.key, { value: e.target.value })}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Eliminar deducción"
                      onClick={() => removeRow(row.key)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <FieldError messages={state.errors?.deductions} />

            {gross > 0 ? (
              <div className="flex items-center justify-between border-t pt-2 text-sm">
                <span className="text-muted-foreground">
                  {hasVariable ? "Neto estimado" : "Neto"}
                  {totalDeductions > 0
                    ? ` (− ${formatCurrency(totalDeductions)} en deducciones)`
                    : ""}
                </span>
                <span className="font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(net)}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor="isRecurring">¿Es recurrente?</Label>
              <p className="text-sm text-muted-foreground">
                Actívalo si este ingreso se repite cada período.
              </p>
            </div>
            <input type="hidden" name="isRecurring" value={recurring ? "true" : "false"} />
            <Switch
              id="isRecurring"
              checked={recurring}
              onCheckedChange={(value) => setRecurring(Boolean(value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={initial?.notes}
              placeholder="Detalles adicionales…"
              rows={3}
            />
            <FieldError messages={state.errors?.notes} />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              nativeButton={false}
              render={<Link href="/ingresos" />}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear ingreso"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
