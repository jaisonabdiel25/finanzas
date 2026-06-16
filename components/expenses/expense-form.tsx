"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { PlusIcon } from "lucide-react";
import { createExpense, updateExpense } from "@/app/actions/expenses";
import { ExpenseCategoryDialog } from "@/components/categories/expense-category-dialog";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXPENSE_TYPE_OPTIONS, RECURRING_FREQUENCY_OPTIONS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";

export interface ExpenseCategoryOption {
  id: string;
  name: string;
  budgetLimit: number | null;
}

export interface ExpenseFormInitial {
  id: string;
  name: string;
  categoryId: string;
  amount: number;
  type: "RECURRING" | "ONE_TIME";
  frequency: string;
  paymentDay: string;
  dueDate: string;
  isPaid: boolean;
  notes: string;
}

export function ExpenseForm({
  categories,
  initial,
}: {
  categories: ExpenseCategoryOption[];
  initial?: ExpenseFormInitial;
}) {
  const isEdit = Boolean(initial);
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    isEdit ? updateExpense : createExpense,
    {},
  );
  const [type, setType] = useState<"RECURRING" | "ONE_TIME">(
    initial?.type ?? "RECURRING",
  );
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");

  useEffect(() => {
    if (state.success) {
      toast.success(state.message ?? "Guardado.");
      router.push("/gastos");
    } else if (state.success === false && state.message && !state.errors) {
      toast.error(state.message);
    }
  }, [state, router]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId],
  );

  const categoryItems = categories.map((c) => ({ value: c.id, label: c.name }));

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="space-y-5">
          {isEdit ? <input type="hidden" name="id" value={initial!.id} /> : null}
          <input type="hidden" name="isPaid" value={initial?.isPaid ? "true" : "false"} />

          <div className="space-y-2">
            <Label htmlFor="name">Nombre / descripción</Label>
            <Input
              id="name"
              name="name"
              defaultValue={initial?.name}
              placeholder="Ej. Alquiler"
              required
            />
            <FieldError messages={state.errors?.name} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="categoryId">Categoría</Label>
                <ExpenseCategoryDialog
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
                value={categoryId}
                onValueChange={(value) => setCategoryId(String(value))}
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
              {selectedCategory?.budgetLimit != null ? (
                <p className="text-xs text-muted-foreground">
                  Presupuesto mensual: {formatCurrency(selectedCategory.budgetLimit)}
                </p>
              ) : null}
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
                defaultValue={initial?.amount}
                placeholder="0.00"
                required
              />
              <FieldError messages={state.errors?.amount} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipo</Label>
            <Select
              name="type"
              value={type}
              onValueChange={(value) => setType(value as "RECURRING" | "ONE_TIME")}
              items={EXPENSE_TYPE_OPTIONS as unknown as { value: string; label: string }[]}
            >
              <SelectTrigger className="w-full sm:w-60">
                <SelectValue placeholder="Selecciona el tipo" />
              </SelectTrigger>
              <SelectContent>
                {EXPENSE_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {type === "RECURRING" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="frequency">Frecuencia</Label>
                <Select
                  name="frequency"
                  defaultValue={initial?.frequency || "MONTHLY"}
                  items={
                    RECURRING_FREQUENCY_OPTIONS as unknown as { value: string; label: string }[]
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona la frecuencia" />
                  </SelectTrigger>
                  <SelectContent>
                    {RECURRING_FREQUENCY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError messages={state.errors?.frequency} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentDay">Día de pago (1-31)</Label>
                <Input
                  id="paymentDay"
                  name="paymentDay"
                  type="number"
                  min="1"
                  max="31"
                  defaultValue={initial?.paymentDay}
                  placeholder="Ej. 5"
                />
                <FieldError messages={state.errors?.paymentDay} />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="dueDate">Fecha de pago</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="date"
                defaultValue={initial?.dueDate || ""}
              />
              <FieldError messages={state.errors?.dueDate} />
            </div>
          )}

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
              render={<Link href="/gastos" />}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear gasto"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
