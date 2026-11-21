import { z } from 'zod';

const email = z.email({ error: 'Podaj poprawny adres e-mail.' }).transform((value) => value.toLowerCase());

export const signInFormSchema = z.object({ email });

export const registrationFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'Podaj imię i nazwisko.' }).max(120, { error: 'Najwyżej 120 znaków.' }),
  email,
});

export const MESSAGE_MAX_LENGTH = 2000;

export const messageFormSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, { error: 'Napisz wiadomość.' })
    .max(MESSAGE_MAX_LENGTH, { error: 'Wiadomość może mieć najwyżej 2000 znaków.' }),
});

export type FieldErrors = Partial<Record<string, string>>;

/** The first message of each field, for showing under it. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }
  return errors;
}
