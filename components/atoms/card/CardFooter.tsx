import React from "react";

import { useContextoCard } from "./types";

import { cn } from "@/lib/utils";

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardFooter = ({
  children,
  className,
  ...props
}: CardFooterProps) => {
  const { isFooterBlurred, classNames } = useContextoCard();

  return (
    <div
      {...props}
      className={cn(
        "flex w-full items-center justify-start gap-2 overflow-hidden px-3 pb-3",
        isFooterBlurred && [
          "absolute inset-x-0 bottom-0",
          "border-t border-white/20",
          "bg-white/10 backdrop-blur-md backdrop-saturate-150",
        ],
        classNames.footer,
        className,
      )}
    >
      {children}
    </div>
  );
};
