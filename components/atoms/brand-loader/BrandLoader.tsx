import { cn } from "@/lib/utils";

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
        "inline-flex items-center justify-center text-primary",
        className,
      )}
      role={announces ? "status" : undefined}
      style={{ width: size, height: size }}
    >
      <svg
        className="h-3/4 w-3/4 animate-spin"
        fill="none"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          className="opacity-20"
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          className="opacity-90"
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}
