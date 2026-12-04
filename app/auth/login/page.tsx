"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Link,
} from "@heroui/react";
import { AlertTriangle, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import { BrandLoader } from "@/components/atoms/brand-loader";
import { Input } from "@/components/atoms/input";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { Logo } from "@/components/icons";
import { siteConfig } from "@/config/site";
import { useGuestRoute } from "@/hooks/useAuthGuard";
import { loginSchema } from "@/lib/validators";
import { useAuthStore } from "@/stores/authStore";

interface LoginFormData {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { redirectToSystem, isInitializing } = useGuestRoute();
  const { login } = useAuthStore();
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoginError("");
    try {
      const result = await login({
        email: data.email,
        password: data.password,
      });

      if (result.success) {
        redirectToSystem();
      } else {
        setLoginError(result.message);
      }
    } catch {
      setLoginError(
        "Erro de conexão. Verifique sua internet e tente novamente.",
      );
    }
  };

  if (isInitializing) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background">
        <BrandLoader size={120} />
      </main>
    );
  }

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
              {siteConfig.name}
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Entre com suas credenciais para continuar
            </p>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardBody className="space-y-4 pt-4">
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
              variante="underlined"
            />

            <Input
              {...register("password")}
              autoComplete="current-password"
              conteudoFim={
                <button
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="rounded-full text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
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
              placeholder="Digite sua senha..."
              type={showPassword ? "text" : "password"}
              variante="underlined"
            />

            <div className="flex justify-end">
              <Link
                className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
                href="/auth/esqueci-senha"
              >
                Esqueceu sua senha?
              </Link>
            </div>

            {loginError && (
              <div
                className="flex items-center gap-3 rounded-md border border-red-400/50 bg-red-100/70 px-4 py-2 text-sm text-red-800 dark:border-red-700/60 dark:bg-red-900/40 dark:text-red-300"
                role="alert"
              >
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <p className="font-medium">{loginError}</p>
              </div>
            )}

            <Button
              fullWidth
              className="bg-primary font-bold text-white hover:bg-primary/90"
              disabled={isSubmitting}
              isLoading={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Acessando..." : "Acessar Sistema"}
            </Button>
          </CardBody>

          <CardFooter className="flex justify-center pt-4">
            <p className="text-center text-sm text-text-secondary">
              Não possui uma conta?{" "}
              <Link
                className="font-semibold text-primary hover:underline"
                href="/auth/registro"
              >
                Cadastre-se
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
