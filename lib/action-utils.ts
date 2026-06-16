import { z } from "zod";
import type { ActionState } from "@/types";

export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}

export function fail(message: string, errors?: Record<string, string[]>): ActionState {
  return { success: false, message, errors };
}

export function ok(message?: string): ActionState {
  return { success: true, message };
}
