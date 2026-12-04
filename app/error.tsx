"use client";

import { useEffect } from "react";
import { Button, Card, CardBody, CardHeader, CardFooter } from "@heroui/react";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Página de erro padrão do Research RAG.
 * Exibida quando ocorrem erros recuperáveis.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error("Error caught by error boundary:", error);
  }, [error]);

  const handleGoHome = () => {
    router.push("/sistema");
  };

  const handleTryAgain = () => {
    reset();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <Card className="w-full max-w-lg bg-white p-4 shadow-lg dark:border dark:border-gray-700 dark:bg-gray-800">
        <CardHeader className="flex flex-col items-center gap-4 text-center">
          <AlertTriangle className="h-14 w-14 text-red-500" />
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Ops! Algo deu errado.
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Ocorreu um erro inesperado no sistema.
            </p>
          </div>
        </CardHeader>

        <CardBody className="space-y-4">
          {process.env.NODE_ENV === "development" && (
            <div className="rounded-lg bg-gray-100 p-3 text-left dark:bg-gray-700/50">
              <h3 className="mb-2 font-semibold text-red-600 dark:text-red-400">
                Detalhes Técnicos:
              </h3>
              <code className="block break-all text-xs text-gray-600 dark:text-gray-300">
                {error.message}
              </code>
              {error.digest && (
                <p className="mt-2 text-xs text-gray-500">
                  ID do Erro: {error.digest}
                </p>
              )}
            </div>
          )}

          <div className="rounded-lg bg-gray-100 p-3 text-left dark:bg-gray-700/50">
            <h3 className="mb-2 font-semibold text-gray-700 dark:text-gray-200">
              O que você pode fazer?
            </h3>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
              <li>• Tente novamente a ação que causou o erro.</li>
              <li>• Se o erro persistir, tente recarregar a página.</li>
            </ul>
          </div>
        </CardBody>

        <CardFooter className="flex flex-col gap-3 pt-4">
          <Button
            fullWidth
            className="bg-primary font-bold text-white hover:bg-primary/90"
            size="lg"
            onPress={handleTryAgain}
          >
            Tentar Novamente
          </Button>
          <div className="grid w-full grid-cols-2 gap-3">
            <Button
              fullWidth
              className="border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300"
              startContent={<Home className="h-4 w-4" />}
              variant="bordered"
              onPress={handleGoHome}
            >
              Página Inicial
            </Button>
            <Button
              fullWidth
              className="border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300"
              startContent={<RefreshCw className="h-4 w-4" />}
              variant="bordered"
              onPress={() => window.location.reload()}
            >
              Recarregar
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
