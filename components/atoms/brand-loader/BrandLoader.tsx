import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";

interface BrandLoaderProps {
  size?: number;
  label?: string;
  className?: string;
}

export function BrandLoader({
  size = 96,
  label = "Carregando",
  className,
}: BrandLoaderProps) {
  const announces = label !== "";

  return (
    <div
      aria-busy={announces ? true : undefined}
      aria-hidden={announces ? undefined : true}
      aria-label={announces ? label : undefined}
      className={cn(
        "relative inline-flex items-center justify-center text-primary",
        className,
      )}
      role={announces ? "status" : undefined}
      style={{ width: size, height: size }}
    >
      <svg
        className="absolute inset-0 h-full w-full animate-spin"
        fill="none"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          className="opacity-20"
          cx="32"
          cy="32"
          r="27"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          className="text-secondary"
          d="M59 32A27 27 0 0 0 32 5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.8"
        />
      </svg>
      <Logo
        className="animate-pulse text-primary"
        size={Math.max(24, Math.round(size * 0.42))}
      />
    </div>
  );
}
