"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Input,
  Link,
} from "@heroui/react";
import {
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
  LockKeyhole,
} from "lucide-react";

import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { Logo } from "@/components/icons";
import { AUTH_ENDPOINTS, apiClient } from "@/lib/api";
import { passwordSchema } from "@/lib/validators";

interface FormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function MudarSenhaPage() {
  const [isCurrentVisible, setIsCurrentVisible] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = async (data: FormData) => {
    setMessage("");
    try {
      await apiClient.post(AUTH_ENDPOINTS.changePassword, {
        current_password: data.currentPassword,
        new_password: data.newPassword,
      });

      setMessage("Senha alterada com sucesso!");
      setIsSuccess(true);
      reset();
    } catch (error: any) {
      setMessage(
        error?.message || "Erro ao alterar senha. Verifique os dados.",
      );
      setIsSuccess(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-auth-gradient p-4 transition-colors duration-300 dark:bg-auth-gradient-dark">
      <div className="absolute right-8 top-6">
        <ThemeSwitcher />
      </div>

      <Card className="w-full max-w-md bg-card p-8 shadow-md">
        <CardHeader className="flex flex-col items-center justify-center gap-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Logo size={34} />
          </div>
          <h1 className="mt-2 text-2xl font-bold text-primary dark:text-white">
            Alterar Senha
          </h1>
          <p className="text-sm text-text-secondary">
            Para sua segurança, informe sua senha atual antes de definir uma
            nova.
          </p>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardBody className="space-y-5 pt-6">
            <Input
              {...register("currentPassword")}
              fullWidth
              autoComplete="current-password"
              classNames={{
                input: ["text-gray-500 dark:text-gray-400"],
              }}
              endContent={
                <button
                  className="rounded-full text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  type="button"
                  onClick={() => setIsCurrentVisible(!isCurrentVisible)}
                >
                  {isCurrentVisible ? <EyeOff /> : <Eye />}
                </button>
              }
              errorMessage={errors.currentPassword?.message}
              isInvalid={!!errors.currentPassword}
              placeholder="Senha Atual"
              startContent={
                <LockKeyhole className="pointer-events-none shrink-0 text-2xl text-gray-400" />
              }
              type={isCurrentVisible ? "text" : "password"}
              variant="underlined"
            />
            <Input
              {...register("newPassword")}
              fullWidth
              autoComplete="new-password"
              classNames={{
                input: ["text-gray-500 dark:text-gray-400"],
              }}
              endContent={
                <button
                  className="rounded-full text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  type="button"
                  onClick={() => setIsVisible(!isVisible)}
                >
                  {isVisible ? <EyeOff /> : <Eye />}
                </button>
              }
              errorMessage={errors.newPassword?.message}
              isInvalid={!!errors.newPassword}
              placeholder="Nova Senha"
              startContent={
                <LockKeyhole className="pointer-events-none shrink-0 text-2xl text-gray-400" />
              }
              type={isVisible ? "text" : "password"}
              variant="underlined"
            />
            <Input
              {...register("confirmPassword")}
              fullWidth
              autoComplete="new-password"
              classNames={{
                input: ["text-gray-500 dark:text-gray-400"],
              }}
              endContent={
                <button
                  className="rounded-full text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  type="button"
                  onClick={() => setIsConfirmVisible(!isConfirmVisible)}
                >
                  {isConfirmVisible ? <EyeOff /> : <Eye />}
                </button>
              }
              errorMessage={errors.confirmPassword?.message}
              isInvalid={!!errors.confirmPassword}
              placeholder="Confirmar Nova Senha"
              startContent={
                <LockKeyhole className="pointer-events-none shrink-0 text-2xl text-gray-400" />
              }
              type={isConfirmVisible ? "text" : "password"}
              variant="underlined"
            />

            {message && (
              <div
                className={`flex items-center gap-3 rounded-md border px-4 py-3 text-sm ${
                  isSuccess
                    ? "border-green-400/50 bg-green-100/70 text-green-800 dark:border-green-700/60 dark:bg-green-900/40 dark:text-green-300"
                    : "border-red-400/50 bg-red-100/70 text-red-800 dark:border-red-700/60 dark:bg-red-900/40 dark:text-red-300"
                }`}
              >
                {isSuccess ? (
                  <CheckCircle className="h-5 w-5 shrink-0" />
                ) : (
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                )}
                <p className="font-medium">{message}</p>
              </div>
            )}
          </CardBody>

          <CardFooter className="flex flex-col gap-4 pt-6">
            <Button
              fullWidth
              className="bg-primary font-bold text-white hover:bg-primary/90"
              isLoading={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Alterando..." : "Alterar Senha"}
            </Button>
            <Link
              className="text-sm font-semibold text-primary hover:text-primary/80"
              href="/sistema"
            >
              Voltar para a página principal
            </Link>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
