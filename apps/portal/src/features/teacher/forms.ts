import { z } from 'zod';

const email = z.email({ error: 'Podaj poprawny adres e-mail.' }).transform((value) => value.toLowerCase());

export const signInFormSchema = z.object({ email });

export const registrationFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'Podaj nazwę.' }).max(120, { error: 'Najwyżej 120 znaków.' }),
  email,
});

export const MESSAGE_MAX_LENGTH = 2000;

export const messageFormSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, { error: 'Napisz wiadomość.' })
    .max(MESSAGE_MAX_LENGTH, { error: `Wiadomość może mieć najwyżej ${MESSAGE_MAX_LENGTH} znaków.` }),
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

/** The message of a submitted form, or the error to show under the box. */
export function readMessage(form: HTMLFormElement): { text: string } | { error: string } {
  const parsed = messageFormSchema.safeParse({ text: new FormData(form).get('text') });
  return parsed.success ? parsed.data : { error: parsed.error.issues[0].message };
}
