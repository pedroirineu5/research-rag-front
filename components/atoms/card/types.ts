import { createContext, useContext } from "react";

export type Sombra = "none" | "sm" | "md" | "lg";
export type Raio = "none" | "sm" | "md" | "lg";

export interface ClassesCard {
  base?: string;
  header?: string;
  body?: string;
  footer?: string;
}

export interface ContextoCardValor {
  isFooterBlurred: boolean;
  classNames: ClassesCard;
}

export const ContextoCard = createContext<ContextoCardValor>({
  isFooterBlurred: false,
  classNames: {},
});

export const useContextoCard = () => useContext(ContextoCard);

export const sombraClasses: Record<Sombra, string> = {
  none: "shadow-none",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
};

export const raioClasses: Record<Raio, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-xl",
};
