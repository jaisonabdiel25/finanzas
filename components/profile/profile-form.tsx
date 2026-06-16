"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { updateProfile } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/field-error";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ProfileForm({
  name,
  email,
  emailEditable,
}: {
  name: string;
  email: string;
  emailEditable: boolean;
}) {
  const [state, formAction, pending] = useActionState(updateProfile, {});

  useEffect(() => {
    if (state.success) toast.success(state.message ?? "Guardado.");
    else if (state.success === false && state.message && !state.errors)
      toast.error(state.message);
  }, [state]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Información personal</CardTitle>
        <CardDescription>Actualiza tu nombre.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" name="name" defaultValue={name} required />
            <FieldError messages={state.errors?.name} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input id="email" type="email" defaultValue={email} disabled readOnly />
            {!emailEditable ? (
              <p className="text-xs text-muted-foreground">
                El correo no se puede editar (cuenta vinculada con Google).
              </p>
            ) : null}
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
