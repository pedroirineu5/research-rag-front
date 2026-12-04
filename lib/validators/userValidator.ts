import { z } from "zod";

const nameField = z
  .string()
  .min(2, "O nome deve ter pelo menos 2 caracteres.")
  .max(50, "O nome não pode ter mais de 50 caracteres.")
  .regex(/^[a-zA-ZÀ-ÿ\s]+$/, "O nome deve conter apenas letras e espaços.");

const emailField = z
  .string()
  .email("Formato de e-mail inválido.")
  .max(254, "E-mail muito longo.");

const passwordField = z
  .string()
  .min(8, "A senha deve ter no mínimo 8 caracteres.")
  .max(128, "Senha muito longa.")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "A senha deve conter pelo menos uma letra minúscula, uma maiúscula e um número.",
  );

export const userCreationSchema = z.object({
  name: z.string().trim().nullable().optional(),
  email: emailField,
  password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().email("Formato de e-mail inválido.").optional(),
});

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(6, "A senha deve ter pelo menos 6 caracteres.")
    .max(128, "Senha muito longa."),
});

export const registerSchema = z
  .object({
    name: nameField.min(2, "O nome é obrigatório."),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const userProfileSchema = z.object({
  name: nameField,
  email: emailField,
});

export const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, "A senha deve ter pelo menos 6 caracteres."),
    newPassword: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const profileFormSchema = z.object({
  name: nameField,
  imageUrl: z.string().url("Deve ser uma URL válida.").optional().nullable(),
});
