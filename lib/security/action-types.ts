export type SecurityActionState = {
  error?: string;
  success?: string;
  enrollment?: { secret: string; uri: string };
  recoveryCodes?: string[];
} | null;

export type PasswordFlowState = {
  error?: string;
  success?: string;
} | null;
