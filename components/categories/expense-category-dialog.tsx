"use client";

import { useActionState, useEffect, useState, type ReactElement } from "react";
import { toast } from "sonner";
import { PencilIcon, PlusIcon } from "lucide-react";
import {
  createExpenseCategory,
  updateExpenseCategory,
} from "@/app/actions/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/field-error";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ExpenseCategoryDialog({
  category,
  onSuccess,
  trigger,
}: {
  category?: {
    id: string;
    name: string;
    budgetLimit: number | null;
    color: string | null;
  };
  onSuccess?: () => void;
  trigger?: ReactElement;
}) {
  const isEdit = Boolean(category);
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    isEdit ? updateExpenseCategory : createExpenseCategory,
    {},
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.message ?? "Guardado.");
      setOpen(false);
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ??
          (isEdit ? (
            <Button variant="ghost" size="icon-sm" aria-label="Editar categoría">
              <PencilIcon />
            </Button>
          ) : (
            <Button>
              <PlusIcon />
              Nueva categoría
            </Button>
          ))
        }
      />
      <DialogContent>
        <form action={formAction}>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Editar categoría" : "Nueva categoría de gastos"}
            </DialogTitle>
            <DialogDescription>
              Define un límite de presupuesto y un color para las gráficas.
            </DialogDescription>
          </DialogHeader>

          {isEdit ? <input type="hidden" name="id" value={category!.id} /> : null}

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="expense-category-name">Nombre</Label>
              <Input
                id="expense-category-name"
                name="name"
                defaultValue={category?.name}
                placeholder="Ej. Vivienda"
                required
                autoFocus
              />
              <FieldError messages={state.errors?.name} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expense-category-budget">
                Límite de presupuesto mensual (opcional)
              </Label>
              <Input
                id="expense-category-budget"
                name="budgetLimit"
                type="number"
                min="0"
                step="0.01"
                defaultValue={category?.budgetLimit ?? ""}
                placeholder="Ej. 500"
              />
              <FieldError messages={state.errors?.budgetLimit} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expense-category-color">Color</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="expense-category-color"
                  name="color"
                  type="color"
                  defaultValue={category?.color ?? "#2563eb"}
                  className="h-9 w-16 p-1"
                />
                <span className="text-sm text-muted-foreground">
                  Usado en las gráficas del dashboard.
                </span>
              </div>
              <FieldError messages={state.errors?.color} />
            </div>

            {state.success === false && state.message ? (
              <p className="text-xs text-destructive">{state.message}</p>
            ) : null}
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancelar
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
