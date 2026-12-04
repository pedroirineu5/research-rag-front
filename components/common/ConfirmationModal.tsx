"use client";

import React, { useState } from "react";
import { Button } from "@heroui/react";
import { AlertTriangle, CheckCircle } from "lucide-react";

import ResponsiveModal from "@/components/common/ResponsiveModal";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  title?: string;
  message?: string;
  color?: "success" | "danger";
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmar Ação",
  message = "Você tem certeza?",
  color = "danger", // Define 'danger' como padrão
}: ConfirmationModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  // O `finally` é o que permite reabrir o modal depois de uma confirmação que
  // falhou: o componente não desmonta quando `isOpen` vira `false`, então um
  // `isLoading` deixado em `true` travaria o botão "Confirmar" para sempre.
  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
    } finally {
      setIsLoading(false);
    }
  };

  const Icon = color === "success" ? CheckCircle : AlertTriangle;
  const iconColorClass = color === "success" ? "text-success" : "text-danger";

  return (
    <ResponsiveModal
      footer={
        <>
          <Button color={color} variant="bordered" onPress={onClose}>
            Cancelar
          </Button>
          <Button color={color} isLoading={isLoading} onPress={handleConfirm}>
            Confirmar
          </Button>
        </>
      }
      isOpen={isOpen}
      isSubmitting={isLoading}
      size="md"
      title={
        <div className={`flex items-center gap-2 ${iconColorClass}`}>
          <Icon />
          {title}
        </div>
      }
      onClose={onClose}
    >
      <p>{message}</p>
    </ResponsiveModal>
  );
}
