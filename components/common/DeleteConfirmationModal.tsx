import { Button } from "@heroui/react";
import { Trash2 } from "lucide-react";

import ResponsiveModal from "@/components/common/ResponsiveModal";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
  itemType: string; // "origem", "habilidade", "raça", etc.
  description?: string;
  isLoading?: boolean;
}

export default function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  itemName,
  itemType,
  description = "Esta ação pode ser revertida através da lixeira.",
  isLoading = false,
}: DeleteConfirmationModalProps) {
  return (
    <ResponsiveModal
      footer={
        <>
          <Button
            color="danger"
            disabled={isLoading}
            variant="bordered"
            onPress={onClose}
          >
            Cancelar
          </Button>
          <Button color="danger" isLoading={isLoading} onPress={onConfirm}>
            Excluir
          </Button>
        </>
      }
      isOpen={isOpen}
      isSubmitting={isLoading}
      size="md"
      title={
        <div className="flex items-center gap-2">
          <Trash2 className="text-danger" size={20} />
          Confirmar Exclusão
        </div>
      }
      onClose={onClose}
    >
      <div className="space-y-3">
        <p>
          Tem certeza que deseja excluir {itemType} <strong>{itemName}</strong>?
        </p>
        <p className="text-sm text-default-500">{description}</p>
      </div>
    </ResponsiveModal>
  );
}
