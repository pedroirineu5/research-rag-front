"use client";

import {
  InputHTMLAttributes,
  ReactNode,
  useCallback,
  useId,
  useState,
} from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

type Variante = "flat" | "bordered" | "faded" | "underlined";
type Cor =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger";
type Tamanho = "sm" | "md" | "lg";
type PosicaoLabel = "inside" | "outside" | "outside-left";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "color"> {
  variante?: Variante;
  cor?: Cor;
  tamanho?: Tamanho;
  label?: string;
  posicaoLabel?: PosicaoLabel;
  descricao?: string;
  mensagemErro?: ReactNode;
  conteudoInicio?: ReactNode;
  conteudoFim?: ReactNode;
  isLimpavel?: boolean;
  isInvalido?: boolean;
  aoLimpar?: () => void;
}

const estilosBase: Record<Variante, string> = {
  flat: "rounded-xl",
  bordered: "rounded-xl border-2",
  faded: "rounded-xl border",
  underlined: "rounded-none border-b-2",
};

const estilosFundo: Record<Variante, Record<Cor, string>> = {
  flat: {
    default: "bg-zinc-100 dark:bg-zinc-800/60",
    primary: "bg-primary/10",
    secondary: "bg-secondary/10",
    success: "bg-success/10",
    warning: "bg-attention/10",
    danger: "bg-danger/10",
  },
  bordered: {
    default: "border-zinc-200 dark:border-zinc-700 bg-transparent",
    primary: "border-primary/40 bg-transparent",
    secondary: "border-secondary/40 bg-transparent",
    success: "border-success/40 bg-transparent",
    warning: "border-attention/40 bg-transparent",
    danger: "border-danger/40 bg-transparent",
  },
  faded: {
    default:
      "bg-zinc-100 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700",
    primary: "bg-primary/10 border-primary/30",
    secondary: "bg-secondary/10 border-secondary/30",
    success: "bg-success/10 border-success/30",
    warning: "bg-attention/10 border-attention/30",
    danger: "bg-danger/10 border-danger/30",
  },
  underlined: {
    default: "border-zinc-300 dark:border-zinc-600 bg-transparent",
    primary: "border-primary/40 bg-transparent",
    secondary: "border-secondary/40 bg-transparent",
    success: "border-success/40 bg-transparent",
    warning: "border-attention/40 bg-transparent",
    danger: "border-danger/40 bg-transparent",
  },
};

const estilosFoco: Record<Variante, Record<Cor, string>> = {
  flat: {
    default: "focus-within:bg-zinc-200/80 dark:focus-within:bg-zinc-700/60",
    primary: "focus-within:bg-primary/15",
    secondary: "focus-within:bg-secondary/15",
    success: "focus-within:bg-success/15",
    warning: "focus-within:bg-attention/15",
    danger: "focus-within:bg-danger/15",
  },
  bordered: {
    default: "focus-within:border-zinc-600 dark:focus-within:border-zinc-300",
    primary: "focus-within:border-primary",
    secondary: "focus-within:border-secondary",
    success: "focus-within:border-success",
    warning: "focus-within:border-attention",
    danger: "focus-within:border-danger",
  },
  faded: {
    default: "focus-within:border-zinc-500 dark:focus-within:border-zinc-400",
    primary: "focus-within:border-primary",
    secondary: "focus-within:border-secondary",
    success: "focus-within:border-success",
    warning: "focus-within:border-attention",
    danger: "focus-within:border-danger",
  },
  underlined: {
    default: "focus-within:border-zinc-700 dark:focus-within:border-zinc-300",
    primary: "focus-within:border-primary",
    secondary: "focus-within:border-secondary",
    success: "focus-within:border-success",
    warning: "focus-within:border-attention",
    danger: "focus-within:border-danger",
  },
};

const corLabel: Record<Cor, string> = {
  default: "text-zinc-500 dark:text-zinc-400",
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-attention",
  danger: "text-danger",
};

const alturaWrapper: Record<Tamanho, string> = {
  sm: "h-8",
  md: "h-10",
  lg: "h-12",
};

const alturaWrapperInside: Record<Tamanho, string> = {
  sm: "min-h-10",
  md: "min-h-14",
  lg: "min-h-16",
};

const paddingHorizontal: Record<Variante, string> = {
  flat: "px-3",
  bordered: "px-3",
  faded: "px-3",
  underlined: "px-1",
};

const paddingInputInside: Record<Tamanho, string> = {
  sm: "pt-3.5 pb-0.5",
  md: "pt-5 pb-1.5",
  lg: "pt-6 pb-2",
};

const posicaoLabelFlutua: Record<Tamanho, string> = {
  sm: "top-1.5",
  md: "top-2",
  lg: "top-2.5",
};

const tamanhoTexto: Record<Tamanho, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

export const Input = ({
  variante = "flat",
  cor = "default",
  tamanho = "md",
  label,
  posicaoLabel = "inside",
  descricao,
  mensagemErro,
  conteudoInicio,
  conteudoFim,
  isLimpavel = false,
  isInvalido = false,
  aoLimpar,
  disabled,
  readOnly,
  required,
  className,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  ...props
}: InputProps) => {
  const id = useId();
  const helperId = `${id}-helper`;
  const temHelper = !!(mensagemErro || descricao);
  const corEfetiva: Cor = isInvalido ? "danger" : cor;

  const [focado, setFocado] = useState(false);
  const [valorInterno, setValorInterno] = useState(
    value !== undefined
      ? String(value)
      : defaultValue !== undefined
        ? String(defaultValue)
        : "",
  );

  const valorAtual = value !== undefined ? String(value) : valorInterno;
  const temValor = valorAtual.length > 0;
  const labelFlutua = focado || temValor || !!placeholder;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) setValorInterno(e.target.value);
      onChange?.(e);
    },
    [value, onChange],
  );

  const handleFocus = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      setFocado(true);
      onFocus?.(e);
    },
    [onFocus],
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      setFocado(false);
      onBlur?.(e);
    },
    [onBlur],
  );

  const handleLimpar = useCallback(() => {
    setValorInterno("");
    aoLimpar?.();
  }, [aoLimpar]);

  const isInside = posicaoLabel === "inside";
  const isOutside = posicaoLabel === "outside";

  const temLabelInside = isInside && !!label;

  const wrapperClasses = cn(
    "group flex items-center gap-2 cursor-text w-full transition-colors duration-150",
    estilosBase[variante],
    estilosFundo[variante][corEfetiva],
    !disabled && !readOnly && estilosFoco[variante][corEfetiva],
    temLabelInside ? alturaWrapperInside[tamanho] : alturaWrapper[tamanho],
    paddingHorizontal[variante],
    disabled && "opacity-50 cursor-not-allowed",
    className,
  );

  const inputElement = (
    <input
      aria-describedby={temHelper ? helperId : undefined}
      aria-invalid={isInvalido || undefined}
      className={cn(
        "w-full bg-transparent outline-none appearance-none text-text-primary",
        "placeholder:text-zinc-500 dark:placeholder:text-zinc-400",
        "disabled:cursor-not-allowed",
        tamanhoTexto[tamanho],
        temLabelInside && paddingInputInside[tamanho],
      )}
      defaultValue={value === undefined ? defaultValue : undefined}
      disabled={disabled}
      id={id}
      placeholder={placeholder}
      readOnly={readOnly}
      required={required}
      value={value}
      onBlur={handleBlur}
      onChange={handleChange}
      onFocus={handleFocus}
      {...props}
    />
  );

  const botaoLimpar = isLimpavel && temValor && !disabled && !readOnly && (
    <button
      aria-label="Limpar campo"
      className="flex-shrink-0 p-0.5 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors duration-150"
      tabIndex={-1}
      type="button"
      onClick={handleLimpar}
    >
      <X size={14} />
    </button>
  );

  const textoHelper = temHelper && (
    <p
      aria-live={mensagemErro ? "polite" : undefined}
      className={cn(
        "text-xs px-1 mt-1",
        mensagemErro ? "text-danger" : "text-zinc-500 dark:text-zinc-400",
      )}
      id={helperId}
    >
      {mensagemErro ?? descricao}
    </p>
  );

  const labelExterno = label && (
    <label
      className={cn(
        "text-sm font-medium select-none",
        corLabel[corEfetiva],
        required && "after:content-['*'] after:text-danger after:ml-0.5",
      )}
      htmlFor={id}
    >
      {label}
    </label>
  );

  if (isInside) {
    return (
      <div className="flex flex-col w-full">
        <div className={cn(wrapperClasses, "relative")}>
          {conteudoInicio && (
            <span className="flex-shrink-0 text-zinc-400">
              {conteudoInicio}
            </span>
          )}
          <div className="relative flex-1 min-w-0 self-stretch">
            {label && (
              <label
                className={cn(
                  "absolute left-0 right-0 pointer-events-none select-none transition-all duration-150",
                  labelFlutua
                    ? cn(
                        "text-xs font-medium translate-y-0",
                        posicaoLabelFlutua[tamanho],
                        corLabel[corEfetiva],
                      )
                    : "top-1/2 -translate-y-1/2 text-sm text-zinc-400 dark:text-zinc-500",
                )}
                htmlFor={id}
              >
                {label}
                {required && <span className="text-danger ml-0.5">*</span>}
              </label>
            )}
            {inputElement}
          </div>
          {botaoLimpar}
          {conteudoFim && (
            <span className="flex-shrink-0 text-zinc-400">{conteudoFim}</span>
          )}
        </div>
        {textoHelper}
      </div>
    );
  }

  if (isOutside) {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {labelExterno}
        <div className={wrapperClasses}>
          {conteudoInicio && (
            <span className="flex-shrink-0 text-zinc-400">
              {conteudoInicio}
            </span>
          )}
          {inputElement}
          {botaoLimpar}
          {conteudoFim && (
            <span className="flex-shrink-0 text-zinc-400">{conteudoFim}</span>
          )}
        </div>
        {textoHelper}
      </div>
    );
  }

  // outside-left
  return (
    <div className="flex items-center gap-3 w-full">
      {labelExterno}
      <div className="flex flex-col flex-1 min-w-0">
        <div className={wrapperClasses}>
          {conteudoInicio && (
            <span className="flex-shrink-0 text-zinc-400">
              {conteudoInicio}
            </span>
          )}
          {inputElement}
          {botaoLimpar}
          {conteudoFim && (
            <span className="flex-shrink-0 text-zinc-400">{conteudoFim}</span>
          )}
        </div>
        {textoHelper}
      </div>
    </div>
  );
};
