"use client";

import { Card, CardBody } from "@heroui/react";
import { Sparkles } from "lucide-react";

import { TemplateBase } from "@/components/template";
import { siteConfig } from "@/config/site";

export default function DashboardPage() {
  return (
    <TemplateBase
      subtitle={`Bem-vindo ao ${siteConfig.name}.`}
      title="Dashboard"
    >
      <Card className="rounded-2xl border border-divider bg-card shadow-sm">
        <CardBody className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles size={24} />
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            Base pronta para desenvolvimento
          </h2>
          <p className="max-w-md text-sm text-default-500">
            O boilerplate foi zerado com autenticação JWT Bearer para FastAPI,
            layout base e suporte a Markdown. Adicione suas novas features em{" "}
            <code>features/</code> e rotas em <code>app/sistema/</code>.
          </p>
        </CardBody>
      </Card>
    </TemplateBase>
  );
}
