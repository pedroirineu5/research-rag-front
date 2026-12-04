"use client";

import {
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type Variante = "solid" | "bordered" | "ghost" | "light";
type Cor =
  | "primary"
  | "secondary"
  | "danger"
  | "success"
  | "attention"
  | "neutral";
type Tamanho = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  cor?: Cor;
  color?: Cor;
  tamanho?: Tamanho;
  iconeInicio?: ReactNode;
  iconeFim?: ReactNode;
  apenasIcone?: boolean;
  carregando?: boolean;
  isLoading?: boolean;
  children?: ReactNode;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  tamanho: number;
}

const estilosCor: Record<Cor, Record<Variante, string>> = {
  primary: {
    solid: "bg-primary text-text-contrast hover:opacity-90",
    bordered: "border-2 border-primary text-primary hover:bg-primary/10",
    ghost: "text-primary hover:bg-primary/10",
    light: "bg-primary/15 text-primary hover:bg-primary/25",
  },
  secondary: {
    solid: "bg-secondary text-text-contrast hover:opacity-90",
    bordered: "border-2 border-secondary text-secondary hover:bg-secondary/10",
    ghost: "text-secondary hover:bg-secondary/10",
    light: "bg-secondary/15 text-secondary hover:bg-secondary/25",
  },
  danger: {
    solid: "bg-danger text-white hover:opacity-90",
    bordered: "border-2 border-danger text-danger hover:bg-danger/10",
    ghost: "text-danger hover:bg-danger/10",
    light: "bg-danger/15 text-danger hover:bg-danger/25",
  },
  success: {
    solid: "bg-success text-white hover:opacity-90",
    bordered: "border-2 border-success text-success hover:bg-success/10",
    ghost: "text-success hover:bg-success/10",
    light: "bg-success/15 text-success hover:bg-success/25",
  },
  attention: {
    solid: "bg-attention text-white hover:opacity-90",
    bordered: "border-2 border-attention text-attention hover:bg-attention/10",
    ghost: "text-attention hover:bg-attention/10",
    light: "bg-attention/15 text-attention hover:bg-attention/25",
  },
  neutral: {
    solid: "bg-neutral text-text-primary hover:opacity-90",
    bordered: "border-2 border-neutral text-text-primary hover:bg-neutral/10",
    ghost: "text-text-primary hover:bg-neutral/10",
    light: "bg-neutral/15 text-text-primary hover:bg-neutral/25",
  },
};

const estilosTamanho: Record<Tamanho, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-5 text-base gap-2.5",
};

const estilosTamanhoIcone: Record<Tamanho, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const corRipple: Record<Cor, Record<Variante, string>> = {
  primary: {
    solid: "bg-white/30",
    bordered: "bg-primary/20",
    ghost: "bg-primary/20",
    light: "bg-primary/20",
  },
  secondary: {
    solid: "bg-white/30",
    bordered: "bg-secondary/20",
    ghost: "bg-secondary/20",
    light: "bg-secondary/20",
  },
  danger: {
    solid: "bg-white/30",
    bordered: "bg-danger/20",
    ghost: "bg-danger/20",
    light: "bg-danger/20",
  },
  success: {
    solid: "bg-white/30",
    bordered: "bg-success/20",
    ghost: "bg-success/20",
    light: "bg-success/20",
  },
  attention: {
    solid: "bg-white/30",
    bordered: "bg-attention/20",
    ghost: "bg-attention/20",
    light: "bg-attention/20",
  },
  neutral: {
    solid: "bg-black/10",
    bordered: "bg-neutral/20",
    ghost: "bg-neutral/20",
    light: "bg-neutral/20",
  },
};

const Spinner = ({ tamanho }: { tamanho: Tamanho }) => {
  const sz =
    tamanho === "sm" ? "h-3 w-3" : tamanho === "lg" ? "h-5 w-5" : "h-4 w-4";

  return (
    <span
      aria-label="carregando"
      className={cn(
        "animate-spin rounded-full border-2 border-current border-t-transparent",
        sz,
      )}
      role="status"
    />
  );
};

export const Button = ({
  variante = "solid",
  cor: corProp,
  color: colorProp,
  tamanho = "md",
  iconeInicio,
  iconeFim,
  apenasIcone = false,
  carregando = false,
  isLoading = false,
  disabled,
  className,
  children,
  onClick,
  ...props
}: ButtonProps) => {
  const cor: Cor = corProp ?? colorProp ?? "primary";

  if (
    process.env.NODE_ENV !== "production" &&
    apenasIcone &&
    !props["aria-label"] &&
    !props["aria-labelledby"]
  ) {
    console.warn(
      "Button: botão `apenasIcone` precisa de `aria-label` para acessibilidade.",
    );
  }

  const estaCarregando = carregando || isLoading;
  const desabilitado = disabled || estaCarregando;
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const contadorRef = useRef(0);

  const adicionarRipple = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget.getBoundingClientRect();
    const diametro = Math.max(button.width, button.height) * 2;
    const x = e.clientX - button.left - diametro / 2;
    const y = e.clientY - button.top - diametro / 2;
    const id = contadorRef.current++;

    setRipples((prev) => [...prev, { id, x, y, tamanho: diametro }]);

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);
  }, []);

  const handleClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      adicionarRipple(e);
      onClick?.(e);
    },
    [adicionarRipple, onClick],
  );

  return (
    <button
      className={cn(
        "relative overflow-hidden inline-flex items-center justify-center rounded-xl font-medium",
        "transition-all duration-100 ease-out motion-reduce:transition-none",
        "motion-safe:active:scale-[0.94] active:duration-75",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        estilosCor[cor][variante],
        apenasIcone ? estilosTamanhoIcone[tamanho] : estilosTamanho[tamanho],
        className,
      )}
      disabled={desabilitado}
      onClick={handleClick}
      {...props}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className={cn(
            "absolute rounded-full animate-ripple pointer-events-none motion-reduce:hidden",
            corRipple[cor][variante],
          )}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.tamanho,
            height: ripple.tamanho,
          }}
        />
      ))}

      {estaCarregando ? <Spinner tamanho={tamanho} /> : iconeInicio}
      {!apenasIcone && children}
      {!estaCarregando && iconeFim}
    </button>
  );
};
