"use client";

import React from "react";
import { Card, CardBody, CardHeader, Button, Link } from "@heroui/react";
import { MailCheck } from "lucide-react";

import { Logo } from "@/components/icons";

export default function VerificarEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <Card className="w-full max-w-md bg-white p-8 text-center shadow-lg dark:border dark:border-gray-700 dark:bg-gray-800">
        <CardHeader className="flex flex-col items-center justify-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Logo size={34} />
          </div>
          <MailCheck className="mt-2 h-14 w-14 text-primary" />
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Verifique seu E-mail
          </h1>
        </CardHeader>
        <CardBody className="flex flex-col items-center space-y-4">
          <p className="text-gray-600 dark:text-gray-300">
            Enviamos um link de verificação para o seu endereço de e-mail.
          </p>
          <p className="text-justify font-medium text-gray-800 dark:text-gray-200">
            Por favor, verifique sua caixa de entrada (e a pasta de spam) e
            clique no link para ativar sua conta.
          </p>
          <Button
            fullWidth
            as={Link}
            className="mt-4 bg-primary font-bold text-white hover:bg-primary/90"
            href="/auth/login"
            size="lg"
          >
            Voltar para o Login
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
