"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { createTransaction } from "@/app/actions/transactions";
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
import { toDateInputValue } from "@/lib/format";

interface Option {
  id: string;
  name: string;
}

export function TransactionForm({
  incomeCategories,
  expenseCategories,
  incomes,
  expenses,
}: {
  incomeCategories: Option[];
  expenseCategories: Option[];
  incomes: Option[];
  expenses: Option[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createTransaction, {});
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [linkId, setLinkId] = useState("none");

  useEffect(() => {
    if (state.success) {
      toast.success(state.message ?? "Listo.");
      router.push("/transacciones");
    } else if (state.success === false && state.message && !state.errors) {
      toast.error(state.message);
    }
  }, [state, router]);

  const categories = type === "INCOME" ? incomeCategories : expenseCategories;
  const links = type === "INCOME" ? incomes : expenses;
  const categoryItems = categories.map((c) => ({ value: c.id, label: c.name }));
  const linkItems = [
    { value: "none", label: "Sin vincular" },
    ...links.map((l) => ({ value: l.id, label: l.name })),
  ];

  function onTypeChange(value: string) {
    setType(value as "INCOME" | "EXPENSE");
    setCategoryId("");
    setLinkId("none");
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="space-y-5">
          <input
            type="hidden"
            name={type === "INCOME" ? "incomeId" : "expenseId"}
            value={linkId === "none" ? "" : linkId}
          />

          <div className="space-y-2">
            <Label htmlFor="type">Tipo</Label>
            <Select
              name="type"
              value={type}
              onValueChange={(value) => onTypeChange(String(value))}
              items={[
                { value: "INCOME", label: "Ingreso" },
                { value: "EXPENSE", label: "Gasto" },
              ]}
            >
              <SelectTrigger className="w-full sm:w-60">
                <SelectValue placeholder="Selecciona el tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INCOME">Ingreso</SelectItem>
                <SelectItem value="EXPENSE">Gasto</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nombre / descripción</Label>
            <Input
              id="name"
              name="name"
              placeholder="Ej. Compra supermercado"
              required
            />
            <FieldError messages={state.errors?.name} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Monto (USD)</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                required
              />
              <FieldError messages={state.errors?.amount} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Fecha</Label>
              <Input
                id="date"
                name="date"
                type="date"
                defaultValue={toDateInputValue(new Date())}
                required
              />
              <FieldError messages={state.errors?.date} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">Categoría</Label>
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
            <FieldError messages={state.errors?.categoryId} />
          </div>

          {links.length > 0 ? (
            <div className="space-y-2">
              <Label htmlFor="linkId">
                Vincular a {type === "INCOME" ? "ingreso" : "gasto"} recurrente (opcional)
              </Label>
              <Select
                value={linkId}
                onValueChange={(value) => setLinkId(String(value))}
                items={linkItems}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Sin vincular" />
                </SelectTrigger>
                <SelectContent>
                  {linkItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              name="notes"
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
              render={<Link href="/transacciones" />}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : "Registrar transacción"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
