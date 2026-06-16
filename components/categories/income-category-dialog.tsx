"use client";

import { useActionState, useEffect, useState, type ReactElement } from "react";
import { toast } from "sonner";
import { PencilIcon, PlusIcon } from "lucide-react";
import {
  createIncomeCategory,
  updateIncomeCategory,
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

export function IncomeCategoryDialog({
  category,
  onSuccess,
  trigger,
}: {
  category?: { id: string; name: string };
  onSuccess?: () => void;
  trigger?: ReactElement;
}) {
  const isEdit = Boolean(category);
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    isEdit ? updateIncomeCategory : createIncomeCategory,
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
              {isEdit ? "Editar categoría" : "Nueva categoría de ingresos"}
            </DialogTitle>
            <DialogDescription>
              Las categorías te ayudan a organizar tus ingresos.
            </DialogDescription>
          </DialogHeader>

          {isEdit ? <input type="hidden" name="id" value={category!.id} /> : null}

          <div className="space-y-2 py-4">
            <Label htmlFor="income-category-name">Nombre</Label>
            <Input
              id="income-category-name"
              name="name"
              defaultValue={category?.name}
              placeholder="Ej. Freelance"
              required
              autoFocus
            />
            <FieldError messages={state.errors?.name} />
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
