"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { TrashIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import type { ActionState } from "@/types";

export function DeleteButton({
  action,
  id,
  title = "Confirmar eliminación",
  description = "Esta acción no se puede deshacer.",
  trigger,
  onDeleted,
}: {
  action: (id: string) => Promise<ActionState>;
  id: string;
  title?: string;
  description?: string;
  trigger?: React.ReactElement;
  onDeleted?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const res = await action(id);
      if (res.success) {
        toast.success(res.message ?? "Eliminado correctamente.");
        setOpen(false);
        onDeleted?.();
      } else {
        toast.error(res.message ?? "No se pudo eliminar.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button variant="ghost" size="icon-sm" aria-label="Eliminar">
              <TrashIcon className="text-destructive" />
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" type="button" />}>
            Cancelar
          </DialogClose>
          <Button variant="destructive" onClick={handleConfirm} disabled={pending}>
            {pending ? "Eliminando…" : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
