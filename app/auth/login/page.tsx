"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Link } from "@heroui/react";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { BrandLoader } from "@/components/atoms/brand-loader";
import { Input } from "@/components/atoms/input";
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
        "Erro de conexão com a API. Verifique se o backend está em execução.",
      );
    }
  };

  if (isInitializing) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-background">
        <BrandLoader size={108} />
      </main>
    );
  }

  return (
    <AuthSplitShell
      headline="O oráculo de regras para a sua mesa de RPG."
      subtitle="Consulte mecânicas, magias e equipamentos do Dungeons & Dragons SRD 5.2.1 com citações diretas do livro e zero improvisação."
    >
      <div className="arcane-glow relative overflow-hidden rounded-3xl border border-divider/70 bg-card/95 p-7 backdrop-blur-xl sm:p-9">
        {/* Linha ornamental superior */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-button-gradient"
        />

        {/* Cabeçalho do Card */}
        <div className="mb-7 space-y-3 text-center">
          <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl border border-secondary/35 bg-primary/10 text-primary dark:bg-secondary/15 dark:text-secondary">
            <Logo size={30} />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-text-primary">
              Bem-vindo ao {siteConfig.name}
            </h2>
            <p className="text-sm text-text-secondary">
              Entre com sua conta para abrir o grimório de consultas
            </p>
          </div>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <Input
            {...register("email")}
            autoComplete="email"
            conteudoInicio={
              <Mail className="pointer-events-none h-4 w-4 shrink-0 text-text-muted" />
            }
            disabled={isSubmitting}
            isInvalido={!!errors.email}
            label="E-mail"
            mensagemErro={errors.email?.message}
            placeholder="seu.email@exemplo.com"
            type="email"
            variante="bordered"
          />

          <Input
            {...register("password")}
            autoComplete="current-password"
            conteudoFim={
              <button
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="rounded-full p-0.5 text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            conteudoInicio={
              <LockKeyhole className="pointer-events-none h-4 w-4 shrink-0 text-text-muted" />
            }
            disabled={isSubmitting}
            isInvalido={!!errors.password}
            label="Senha"
            mensagemErro={errors.password?.message}
            placeholder="Digite sua senha"
            type={showPassword ? "text" : "password"}
            variante="bordered"
          />

          {loginError && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
              role="alert"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="font-medium leading-relaxed">{loginError}</p>
            </div>
          )}

          <Button
            fullWidth
            className="h-11 bg-button-gradient font-semibold text-white shadow-md transition-transform hover:opacity-95 active:scale-[0.99]"
            disabled={isSubmitting}
            endContent={
              !isSubmitting ? <ArrowRight className="h-4 w-4" /> : undefined
            }
            isLoading={isSubmitting}
            radius="lg"
            type="submit"
          >
            {isSubmitting ? "Acessando grimório..." : "Entrar"}
          </Button>
        </form>

        <div className="mt-6 border-t border-divider/60 pt-5 text-center">
          <p className="text-sm text-text-secondary">
            Ainda não possui conta?{" "}
            <Link
              className="font-semibold text-primary hover:underline dark:text-secondary"
              href="/auth/registro"
            >
              Criar conta gratuita
            </Link>
          </p>
        </div>
      </div>
    </AuthSplitShell>
  );
}
