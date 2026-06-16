"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2Icon, CircleDashedIcon } from "lucide-react";
import { setExpensePaid } from "@/app/actions/expenses";
import { Button } from "@/components/ui/button";

export function PaidToggle({ id, isPaid }: { id: string; isPaid: boolean }) {
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const res = await setExpensePaid(id, !isPaid);
      if (res.success) toast.success(res.message ?? "Actualizado.");
      else toast.error(res.message ?? "No se pudo actualizar.");
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggle}
      disabled={pending}
      className={isPaid ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}
    >
      {isPaid ? <CheckCircle2Icon /> : <CircleDashedIcon />}
      {isPaid ? "Pagado" : "Pendiente"}
    </Button>
  );
}
