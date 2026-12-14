import type { ChangeEvent } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

export const sanitizeName = (value: string) =>
  value.replace(/[^\p{L}\p{M}'’ .-]/gu, "").replaceAll("’", "'");
export const sanitizePhone = (value: string) =>
  value.replace(/[^0-9+\s().-]/g, "").replace(/(?!^)\+/g, "");

export function sanitizedRegister<T extends string>(
  registration: UseFormRegisterReturn<T>,
  sanitize: (value: string) => string,
) {
  return {
    ...registration,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      event.target.value = sanitize(event.target.value);
      return registration.onChange(event);
    },
  };
}
