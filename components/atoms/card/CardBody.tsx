import React from "react";

import { useContextoCard } from "./types";

import { cn } from "@/lib/utils";

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardBody = ({ children, className, ...props }: CardBodyProps) => {
  const { classNames } = useContextoCard();

  return (
    <div
      {...props}
      className={cn(
        "relative flex w-full flex-auto flex-col overflow-y-auto px-3 py-2",
        classNames.body,
        className,
      )}
    >
      {children}
    </div>
  );
};
