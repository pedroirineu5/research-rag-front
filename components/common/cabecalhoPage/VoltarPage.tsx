"use client";
import { ChevronLeft } from "lucide-react";
import React from "react";

interface VoltarPaginaProps {
  onClick?: () => void;
  paginaAtual?: string;
}

export default function VoltarPagina(props: VoltarPaginaProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        className="text-sm text-blue-500 hover:underline flex items-center justify-center p-2 rounded-full bg-primary/15 hover:bg-primary/25"
        onClick={props.onClick ? props.onClick : () => window.history.back()}
      >
        <ChevronLeft className="text-primary" size={22} />
      </button>
      <p className="text-text-primary text-lg font-semibold">
        {props.paginaAtual}
      </p>
    </div>
  );
}
