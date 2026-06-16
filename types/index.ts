// Período del dashboard (selector superior)
export type Period = "MONTHLY" | "BIWEEKLY" | "WEEKLY";

// Resultado estándar de los Server Actions
export interface ActionState {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}

export const EMPTY_ACTION_STATE: ActionState = {};
