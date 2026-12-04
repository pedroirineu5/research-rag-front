"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const formatarSegmento = (segmento: string): string =>
  segmento.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const ehSegmentoDinamico = (segmento: string): boolean =>
  /^[0-9a-fA-F-]{8,}$/.test(segmento) || /^\d+$/.test(segmento);

interface ItemBreadcrumb {
  rotulo: string;
  href: string;
  atual: boolean;
}

const Breadcrumbs = () => {
  const pathname = usePathname();

  const segmentos = pathname
    .split("/")
    .filter(Boolean)
    .filter((s) => !ehSegmentoDinamico(s));

  const itens: ItemBreadcrumb[] = [
    { rotulo: "Início", href: "/", atual: segmentos.length === 0 },
    ...segmentos.map((segmento, index) => ({
      rotulo: formatarSegmento(segmento),
      href: "/" + segmentos.slice(0, index + 1).join("/"),
      atual: index === segmentos.length - 1,
    })),
  ];

  if (itens.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 text-sm flex-wrap">
        {itens.map((item, index) => (
          <li key={item.href} className="flex items-center gap-1">
            {index > 0 && (
              <ChevronRight
                className="text-muted-foreground shrink-0"
                size={14}
              />
            )}
            {item.atual ? (
              <span className="font-semibold text-foreground flex items-center gap-1">
                {index === 0 && <Home size={14} />}
                {item.rotulo}
              </span>
            ) : (
              <Link
                className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                href={item.href}
              >
                {index === 0 && <Home size={14} />}
                {item.rotulo}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
