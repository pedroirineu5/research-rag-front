"use client";

import React, { useCallback, useRef, useState } from "react";

import {
  ClassesCard,
  ContextoCard,
  Raio,
  Sombra,
  raioClasses,
  sombraClasses,
} from "./types";

import { cn } from "@/lib/utils";

interface ItemRipple {
  id: number;
  x: number;
  y: number;
  tamanho: number;
}

export interface CardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onPress"> {
  /** Intensidade da sombra. Padrão: "md" */
  shadow?: Sombra;
  /** Arredondamento das bordas. Padrão: "lg" */
  radius?: Raio;
  /** Ocupa 100% da largura do pai */
  fullWidth?: boolean;
  /** Aplica efeito de escala ao hover */
  isHoverable?: boolean;
  /** Torna o card clicável com efeito de press e ripple */
  isPressable?: boolean;
  /** Aplica backdrop-blur no fundo */
  isBlurred?: boolean;
  /** Aplica backdrop-blur apenas no CardFooter */
  isFooterBlurred?: boolean;
  /** Desabilita interações e aplica opacidade */
  isDisabled?: boolean;
  /** Remove todas as animações */
  disableAnimation?: boolean;
  /** Remove o efeito ripple ao clicar */
  disableRipple?: boolean;
  /** Permite seleção de texto mesmo com isPressable */
  allowTextSelectionOnPress?: boolean;
  /** Classes customizadas por slot */
  classNames?: ClassesCard;
  /** Disparado ao confirmar o clique */
  onPress?: () => void;
  /** Disparado ao iniciar o pressionamento */
  onPressStart?: (e: React.MouseEvent) => void;
  /** Disparado ao finalizar o pressionamento */
  onPressEnd?: (e: React.MouseEvent) => void;
  /** Disparado ao soltar o botão do mouse */
  onPressUp?: (e: React.MouseEvent) => void;
  /** Disparado com o estado booleano do press */
  onPressChange?: (pressionado: boolean) => void;
}

export const Card = ({
  children,
  shadow = "md",
  radius = "lg",
  fullWidth = false,
  isHoverable = false,
  isPressable = false,
  isBlurred = false,
  isFooterBlurred = false,
  isDisabled = false,
  disableAnimation = false,
  disableRipple = false,
  allowTextSelectionOnPress = false,
  classNames = {},
  onPress,
  onPressStart,
  onPressEnd,
  onPressUp,
  onPressChange,
  className,
  ...props
}: CardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isFocusVisible, setIsFocusVisible] = useState(false);
  const [ripples, setRipples] = useState<ItemRipple[]>([]);
  const contadorRipple = useRef(0);

  const adicionarRipple = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (disableRipple || !isPressable) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const tamanho = Math.max(rect.width, rect.height) * 2;
      const x = e.clientX - rect.left - tamanho / 2;
      const y = e.clientY - rect.top - tamanho / 2;
      const id = contadorRipple.current++;

      setRipples((prev) => [...prev, { id, x, y, tamanho }]);
      setTimeout(
        () => setRipples((prev) => prev.filter((r) => r.id !== id)),
        600,
      );
    },
    [disableRipple, isPressable],
  );

  const handleMouseEnter = () => {
    if (isDisabled) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (isPressed) {
      setIsPressed(false);
      onPressChange?.(false);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDisabled || !isPressable) return;
    setIsPressed(true);
    onPressChange?.(true);
    onPressStart?.(e);
    adicionarRipple(e);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDisabled || !isPressable) return;
    setIsPressed(false);
    onPressChange?.(false);
    onPressEnd?.(e);
    onPressUp?.(e);
    onPress?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isPressable || isDisabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsPressed(true);
      onPressChange?.(true);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isPressable || isDisabled) return;
    if (e.key === "Enter" || e.key === " ") {
      setIsPressed(false);
      onPressChange?.(false);
      onPress?.();
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setIsFocused(true);
    if (e.target.matches(":focus-visible")) setIsFocusVisible(true);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setIsFocused(false);
    setIsFocusVisible(false);
  };

  return (
    <ContextoCard.Provider value={{ isFooterBlurred, classNames }}>
      <div
        {...props}
        className={cn(
          "relative flex flex-col overflow-hidden",
          "bg-card text-text-primary",
          "border border-neutral/20",
          "box-border subpixel-antialiased",
          sombraClasses[shadow],
          raioClasses[radius],
          fullWidth && "w-full",
          isBlurred &&
            "bg-background/80 backdrop-blur-md backdrop-saturate-150",
          isHoverable &&
            !isDisabled &&
            !disableAnimation &&
            "hover:scale-[1.02] hover:shadow-lg transition-[transform,box-shadow] duration-200 ease-in-out",
          isPressable &&
            !isDisabled && [
              "cursor-pointer",
              !disableAnimation &&
                "active:scale-[0.98] transition-transform duration-75 ease-in-out",
            ],
          isPressable && !allowTextSelectionOnPress && "select-none",
          !isPressable && "cursor-default",
          isDisabled && "opacity-50 cursor-not-allowed pointer-events-none",
          isFocusVisible &&
            "outline-none ring-2 ring-primary ring-offset-2 ring-offset-background",
          classNames.base,
          className,
        )}
        data-disabled={isDisabled ? "" : undefined}
        data-focus={isFocused ? "" : undefined}
        data-focus-visible={isFocusVisible ? "" : undefined}
        data-hover={isHovered ? "" : undefined}
        data-pressed={isPressed ? "" : undefined}
        role={isPressable ? "button" : undefined}
        tabIndex={isPressable && !isDisabled ? 0 : undefined}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onMouseDown={handleMouseDown}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
      >
        {children}

        {isPressable &&
          !disableRipple &&
          ripples.map(({ id, x, y, tamanho }) => (
            <span
              key={id}
              aria-hidden
              className="absolute rounded-full animate-ripple pointer-events-none bg-current/20"
              style={{ left: x, top: y, width: tamanho, height: tamanho }}
            />
          ))}
      </div>
    </ContextoCard.Provider>
  );
};
