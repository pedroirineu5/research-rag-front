"use client";

import React, { useState } from "react";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Input,
  Link,
} from "@heroui/react";
import { Mail, AlertTriangle, CheckCircle } from "lucide-react";

import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { Logo } from "@/components/icons";
import { AUTH_ENDPOINTS, apiClient } from "@/lib/api";

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage("Por favor, insira seu e-mail.");
      setIsSuccess(false);

      return;
    }

    setMessage("");
    setIsSubmitting(true);
    try {
      await apiClient.post(AUTH_ENDPOINTS.forgotPassword, { email });

      setMessage(
        "Se esse e-mail estiver cadastrado, você receberá as instruções de redefinição em breve.",
      );
      setIsSuccess(true);
      setEmail("");
    } catch {
      setMessage("Erro ao processar solicitação. Tente novamente.");
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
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
            Recuperar Acesso
          </h1>
          <p className="text-sm text-text-secondary">
            Informe seu e-mail para receber as instruções de redefinição de
            senha.
          </p>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardBody className="space-y-6 pt-6">
            {!isSuccess && (
              <>
                <div>
                  <Input
                    fullWidth
                    autoComplete="email"
                    classNames={{
                      input: ["text-gray-500 dark:text-gray-400"],
                    }}
                    disabled={isSubmitting}
                    id="email"
                    placeholder="seu.email@exemplo.com"
                    startContent={
                      <Mail className="pointer-events-none shrink-0 text-gray-400" />
                    }
                    type="email"
                    value={email}
                    variant="underlined"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <Button
                  fullWidth
                  className="bg-primary font-bold text-white hover:bg-primary/90"
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? "Enviando..." : "Enviar Link de Recuperação"}
                </Button>
              </>
            )}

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
        </form>

        <CardFooter className="flex justify-center pt-6">
          <Link
            className="text-sm font-semibold text-primary hover:text-primary/80 dark:text-white"
            href="/auth/login"
          >
            Lembrou a senha? Voltar para o Login
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
