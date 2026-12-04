import Link from "next/link";

/**
 * Atalho de navegação do dashboard.
 *
 * Tile compacto: o ícone identifica, o título nomeia. A descrição não é
 * impressa — em uma grade de dez atalhos, "Gerenciar cursos" embaixo de
 * "Cursos" só ocupa altura — mas continua no `title`, para quem passa o mouse.
 */
export default function LinkCard({
  href,
  title,
  description,
  icon: Icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}) {
  return (
    <Link
      className="group flex items-center gap-3 rounded-xl border border-divider bg-card px-3 py-2.5 transition-colors hover:border-primary/60 hover:bg-primary/5"
      href={href}
      title={description}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
        <Icon className="size-4.5" />
      </span>

      <span className="truncate text-sm font-medium text-foreground">
        {title}
      </span>
    </Link>
  );
}
