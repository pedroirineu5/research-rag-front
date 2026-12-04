"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Link,
} from "@heroui/react";
import {
  Mail,
  AlertTriangle,
  LockKeyhole,
  Eye,
  EyeOff,
  User,
} from "lucide-react";

import { Input } from "@/components/atoms/input";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { Logo } from "@/components/icons";
import { siteConfig } from "@/config/site";
import { registerSchema } from "@/lib/validators";
import { useAuthStore } from "@/stores/authStore";

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isLoading } = useAuthStore();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: FormData) => {
    setError("");

    const result = await registerUser({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    if (result.success) {
      router.push("/auth/login");
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-auth-gradient p-6 transition-colors duration-300 dark:bg-auth-gradient-dark">
      <div className="absolute right-8 top-6">
        <ThemeSwitcher />
      </div>

      <Card className="w-full max-w-md bg-card p-6 shadow-md sm:p-8">
        <CardHeader className="flex flex-col items-center justify-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Logo size={34} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-primary dark:text-white">
              Crie sua conta
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Cadastre-se no {siteConfig.name}
            </p>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardBody className="space-y-4 pt-4">
            <Input
              {...register("name")}
              autoComplete="name"
              conteudoInicio={
                <User className="pointer-events-none shrink-0 text-gray-400" />
              }
              disabled={isSubmitting}
              isInvalido={!!errors.name}
              label="Nome completo"
              mensagemErro={errors.name?.message}
              placeholder="Seu nome"
              variante="underlined"
            />

            <Input
              {...register("email")}
              autoComplete="email"
              conteudoInicio={
                <Mail className="pointer-events-none shrink-0 text-gray-400" />
              }
              disabled={isSubmitting}
              isInvalido={!!errors.email}
              label="E-mail"
              mensagemErro={errors.email?.message}
              placeholder="seu.email@exemplo.com"
              type="email"
              variante="underlined"
            />

            <Input
              {...register("password")}
              autoComplete="new-password"
              conteudoFim={
                <button
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="rounded-full text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              }
              conteudoInicio={
                <LockKeyhole className="pointer-events-none shrink-0 text-gray-400" />
              }
              disabled={isSubmitting}
              isInvalido={!!errors.password}
              label="Senha"
              mensagemErro={errors.password?.message}
              placeholder="Mínimo 8 caracteres"
              type={showPassword ? "text" : "password"}
              variante="underlined"
            />

            <Input
              {...register("confirmPassword")}
              autoComplete="new-password"
              conteudoFim={
                <button
                  aria-label={showConfirm ? "Ocultar senha" : "Mostrar senha"}
                  className="rounded-full text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                >
                  {showConfirm ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              }
              conteudoInicio={
                <LockKeyhole className="pointer-events-none shrink-0 text-gray-400" />
              }
              disabled={isSubmitting}
              isInvalido={!!errors.confirmPassword}
              label="Confirmar senha"
              mensagemErro={errors.confirmPassword?.message}
              placeholder="Repita sua senha"
              type={showConfirm ? "text" : "password"}
              variante="underlined"
            />

            {error && (
              <div
                className="flex items-center gap-3 rounded-md border border-red-400/50 bg-red-100/70 px-4 py-2 text-sm text-red-800 dark:border-red-700/60 dark:bg-red-900/40 dark:text-red-300"
                role="alert"
              >
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            )}
          </CardBody>

          <CardFooter className="mt-4 flex flex-col gap-4">
            <Button
              fullWidth
              className="bg-primary font-bold text-white hover:bg-primary/90"
              disabled={isSubmitting || isLoading}
              isLoading={isSubmitting || isLoading}
              type="submit"
            >
              {isSubmitting || isLoading ? "Criando conta..." : "Criar Conta"}
            </Button>

            <p className="text-center text-sm text-text-secondary">
              Já possui uma conta?{" "}
              <Link
                className="font-semibold text-primary hover:underline"
                href="/auth/login"
              >
                Entre no sistema
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
