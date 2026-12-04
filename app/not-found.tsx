"use client";

import { Button, Card, CardHeader, CardBody, CardFooter } from "@heroui/react";
import { SearchX, Home, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Página 404 - Não Encontrado do Research RAG.
 */
export default function NotFound() {
  const router = useRouter();

  const handleGoHome = () => {
    router.push("/sistema");
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <Card className="w-full max-w-lg bg-white p-4 text-center shadow-lg dark:border dark:border-gray-700 dark:bg-gray-800">
        <CardHeader className="flex flex-col items-center gap-4">
          <SearchX className="h-16 w-16 text-primary" />
          <div className="space-y-1">
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white">
              404
            </h1>
            <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-200">
              Página Não Encontrada
            </h2>
          </div>
        </CardHeader>

        <CardBody>
          <p className="text-justify text-gray-600 dark:text-gray-400">
            Desculpe, não conseguimos encontrar a página que você está
            procurando. Verifique se o endereço foi digitado corretamente ou
            utilize os botões abaixo para retornar a uma área segura do sistema.
          </p>
        </CardBody>

        <CardFooter className="flex flex-col gap-3 pt-6">
          <Button
            fullWidth
            className="bg-primary font-bold text-white hover:bg-primary/90"
            size="lg"
            startContent={<Home className="h-5 w-5" />}
            onPress={handleGoHome}
          >
            Ir para a Página Principal
          </Button>
          <Button
            fullWidth
            className="border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300"
            size="lg"
            startContent={<ArrowLeft className="h-5 w-5" />}
            variant="bordered"
            onPress={handleGoBack}
          >
            Voltar para a Página Anterior
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
