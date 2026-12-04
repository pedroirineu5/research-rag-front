"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Button,
  Link,
} from "@heroui/react";
import { MailCheck } from "lucide-react";

import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { siteConfig } from "@/config/site";

export default function PendingActivationPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6 transition-colors duration-300 dark:bg-gray-900">
      <div className="absolute right-8 top-6">
        <ThemeSwitcher />
      </div>

      <Card className="w-full max-w-md bg-white p-8 text-center shadow-lg dark:border dark:border-gray-700 dark:bg-gray-800">
        <CardHeader className="flex flex-col items-center justify-center gap-4">
          <MailCheck className="h-14 w-14 text-primary" />
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Confirme seu E-mail
          </h1>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-gray-600 dark:text-gray-300">
            Sua conta no{" "}
            <span className="font-semibold text-gray-700 dark:text-gray-200">
              {siteConfig.name}
            </span>{" "}
            foi criada com sucesso!
          </p>
          <p className="text-justify font-medium text-gray-800 dark:text-gray-200">
            Enviamos um link de ativação para o seu endereço de e-mail. Por
            favor, verifique sua caixa de entrada (e a pasta de spam) para
            ativar sua conta.
          </p>
        </CardBody>
        <CardFooter className="flex flex-col pt-6">
          <Button
            fullWidth
            as={Link}
            className="bg-primary font-bold text-white hover:bg-primary/90"
            href="/auth/login"
            size="lg"
          >
            Voltar para o Login
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
