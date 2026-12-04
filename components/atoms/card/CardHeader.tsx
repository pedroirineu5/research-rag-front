import React from "react";

import { useContextoCard } from "./types";

import { cn } from "@/lib/utils";

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardHeader = ({
  children,
  className,
  ...props
}: CardHeaderProps) => {
  const { classNames } = useContextoCard();

  return (
    <div
      {...props}
      className={cn(
        "flex w-full items-start justify-start gap-2 px-3 pt-3",
        classNames.header,
        className,
      )}
    >
      {children}
    </div>
  );
};
