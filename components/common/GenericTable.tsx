"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Button,
  ButtonGroup,
  Pagination,
  Chip,
  useDisclosure,
  Slider,
  Switch,
  Tooltip,
} from "@heroui/react";
import {
  Search,
  Trash2,
  Edit,
  PlusCircle,
  Check,
  X,
  AlertTriangle,
  Lightbulb,
  Pencil,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

import ResponsiveModal from "@/components/common/ResponsiveModal";
import ConfirmationModal from "@/components/common/ConfirmationModal";

const EditableNumberInput = ({
  initialValue,
  onCommit,
  min,
  max,
}: {
  initialValue: number;
  onCommit: (value: number) => void;
  min?: number;
  max?: number;
}) => {
  // Estado local para garantir que a atualização visual seja instantânea
  const [localValue, setLocalValue] = useState(String(initialValue ?? ""));

  // Sincroniza se o valor inicial mudar (ex: ao cancelar a edição)
  useEffect(() => {
    setLocalValue(String(initialValue ?? ""));
  }, [initialValue]);

  const handleChange = (newValue: string) => {
    // 1. Atualiza o estado visual local imediatamente
    if (newValue === "") {
      setLocalValue("");
      onCommit(0);

      return;
    }

    let numVal = Number(newValue);

    // Validação para garantir que o valor está dentro dos limites min/max
    if (max !== undefined && numVal > max) {
      numVal = max;
    }
    if (min !== undefined && numVal < min) {
      numVal = min;
    }

    setLocalValue(String(numVal));
    if (!isNaN(numVal)) {
      onCommit(numVal);
    }
  };

  return (
    <Input
      // Atendendo ao seu pedido para diminuir o input
      className="w-24"
      max={max}
      min={min}
      size="sm"
      type="number"
      value={localValue}
      onClick={(e) => e.stopPropagation()}
      onFocus={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onValueChange={handleChange}
    />
  );
};

const ThemedSwitch = ({
  isSelected: initialIsSelected,
  onValueChange,
}: {
  isSelected: boolean;
  onValueChange: (isSelected: boolean) => void;
}) => {
  const [isSelected, setIsSelected] = useState(initialIsSelected);

  useEffect(() => {
    setIsSelected(initialIsSelected);
  }, [initialIsSelected]);

  const handleChange = (newIsSelected: boolean) => {
    setIsSelected(newIsSelected);
    onValueChange(newIsSelected);
  };

  return (
    <Switch
      classNames={{
        wrapper: "group-data-[selected=true]:bg-emerald-700 bg-gray-600",
        thumb: "group-data-[selected=true]:bg-emerald-300 ",
      }}
      color="success"
      isSelected={isSelected}
      size="sm"
      thumbIcon={({ isSelected, className }) =>
        isSelected ? (
          <Check className={`${className} text-emerald-900`} size={12} />
        ) : (
          <X className={`${className} text-gray-400`} size={12} />
        )
      }
      onValueChange={handleChange}
    />
  );
};

interface Column {
  key: string;
  label: string;
  allowsSorting?: boolean;
  width?: number;
  className?: string;
  render?: (item: any, value: any) => React.ReactNode;
}

interface Action {
  key: string;
  label: string;
  icon: React.ElementType;
  color?:
    | "default"
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "danger";
  isIconOnly?: boolean;
  onClick: (item: any) => void;
  isVisible?: (item: any) => boolean;
}

interface GenericTableProps {
  data: any[];
  columns: Column[];
  actions?: Action[];
  searchPlaceholder?: string;
  emptyContent?: string;
  rowsPerPage?: number;
  enableBulkActions?: boolean;
  bulkActions?: {
    delete?: {
      enabled: boolean;
      onDelete: (selectedItems: any[]) => Promise<void>;
      confirmMessage?: string;
      isDisabled?: (selectedItems: any[]) => boolean;
    };
    update?: {
      enabled: boolean;
      onUpdate: (updates: Record<string, any>) => Promise<void>;
      fields: {
        key: string;
        label: string;
        type: "number" | "text" | "select" | "slider" | "switch";
        options?: { value: any; label: string }[];
        min?: number;
        max?: number | ((item: any) => number | undefined);
      }[];
    };
    enable?: {
      enabled: boolean;
      onEnable: (selectedItems: any[]) => Promise<void>;
      isDisabled?: (selectedItems: any[]) => boolean;
    };
    disable?: {
      enabled: boolean;
      onDisable: (selectedItems: any[]) => Promise<void>;
      isDisabled?: (selectedItems: any[]) => boolean;
    };
    customActions?: {
      key: string;
      label: string;
      icon: React.ElementType;
      color?:
        | "default"
        | "primary"
        | "secondary"
        | "success"
        | "warning"
        | "danger";
      onPress: (selectedItems: any[]) => void;
      isDisabled?: (selectedItems: any[]) => boolean;
    }[];
  };
  customHeader?:
    | React.ReactNode
    | ((editedValues: Record<string, any>) => React.ReactNode);
  onAdd?: () => void;
  isLoading?: boolean;
  onRefresh?: () => void;
  getItemKey?: (item: any) => string;
  searchFields?: string[];
  canSelectItem?: (item: any) => boolean;
}

export default function GenericTable({
  data,
  columns,
  actions = [],
  searchPlaceholder = "Filtrar itens...",
  emptyContent = "Nenhum item encontrado.",
  rowsPerPage = 10,
  enableBulkActions = false,
  bulkActions,
  customHeader,
  onAdd,
  isLoading = false,
  onRefresh,
  getItemKey = (item) => item._id || item.id || String(Math.random()),
  searchFields = [],
  canSelectItem = () => true,
}: GenericTableProps) {
  const [filter, setFilter] = useState("");
  const [sortDescriptor, setSortDescriptor] = useState({
    column: columns[0]?.key || "",
    direction: "ascending" as "ascending" | "descending",
  });
  const [page, setPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState<Set<string> | "all">(
    new Set(),
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editedValues, setEditedValues] = useState<Record<string, any>>({});
  const [isDeletingItems, setIsDeletingItems] = useState(false);

  const {
    isOpen: isDeleteModalOpen,
    onOpen: onDeleteModalOpen,
    onClose: onDeleteModalClose,
  } = useDisclosure();
  const {
    isOpen: isUpdateModalOpen,
    onOpen: onUpdateModalOpen,
    onClose: onUpdateModalClose,
  } = useDisclosure();

  const filteredData = useMemo(() => {
    if (!filter) return data;

    return data.filter((item) => {
      if (searchFields.length > 0) {
        return searchFields.some((field) => {
          const value = field.split(".").reduce((obj, key) => obj?.[key], item);

          return value?.toString().toLowerCase().includes(filter.toLowerCase());
        });
      }

      return columns.some((column) => {
        const value = item[column.key];

        return value?.toString().toLowerCase().includes(filter.toLowerCase());
      });
    });
  }, [data, filter, columns, searchFields]);

  const sortedData = useMemo(() => {
    const sorted = [...filteredData].sort((a, b) => {
      const first = a[sortDescriptor.column];
      const second = b[sortDescriptor.column];
      const direction = sortDescriptor.direction === "ascending" ? 1 : -1;

      if (first == null) return -1 * direction;
      if (second == null) return 1 * direction;
      if (typeof first === "number" && typeof second === "number") {
        return (first - second) * direction;
      }

      return first.toString().localeCompare(second.toString()) * direction;
    });

    return sorted;
  }, [filteredData, sortDescriptor]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;

    return sortedData.slice(start, end);
  }, [sortedData, page, rowsPerPage]);

  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  useEffect(() => {
    resetPage();
  }, [filter, resetPage]);

  const getSelectedItemsArray = (): any[] => {
    if (selectedItems === "all") return sortedData;
    if (selectedItems instanceof Set) {
      const selectedItemKeys = Array.from(selectedItems as Set<string>);

      return data.filter((item) =>
        selectedItemKeys.includes(String(getItemKey(item))),
      );
    }

    return [];
  };

  const handleBulkDelete = async () => {
    if (bulkActions?.delete?.onDelete) {
      setIsDeletingItems(true);
      let itemsToDelete: any[];

      if (selectedItems === "all") {
        itemsToDelete = sortedData;
      } else {
        const selectedItemKeys = Array.from(selectedItems as Set<string>);

        itemsToDelete = data.filter((item) =>
          selectedItemKeys.includes(String(getItemKey(item))),
        );
      }
      await bulkActions.delete.onDelete(itemsToDelete);
      setSelectedItems(new Set());
      setIsDeletingItems(false);
      onDeleteModalClose();
    }
  };

  const handleBulkUpdate = async () => {
    if (bulkActions?.update?.onUpdate && Object.keys(editedValues).length > 0) {
      await bulkActions.update.onUpdate(editedValues);
      setEditedValues({});
      setIsEditing(false);
      setSelectedItems(new Set());
    }
    onUpdateModalClose();
  };

  const handleCancelEdit = () => {
    setEditedValues({});
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setIsEditing(true);

    // Inicializa os valores editados com os valores atuais dos itens selecionados
    if (bulkActions?.update?.enabled && selectedItems instanceof Set) {
      const initialValues: Record<string, any> = {};

      // Para cada item selecionado, inicializa os campos editáveis com seus valores atuais
      selectedItems.forEach((selectedItemKey) => {
        const item = data.find(
          (d) => String(getItemKey(d)) === String(selectedItemKey),
        );

        if (item && bulkActions.update) {
          bulkActions.update.fields.forEach((field) => {
            const currentValue = item[field.key];

            initialValues[`${selectedItemKey}:${field.key}`] = currentValue;
          });
        }
      });

      setEditedValues(initialValues);
    }
  };

  const handleBulkEnable = async () => {
    if (bulkActions?.enable?.onEnable) {
      await bulkActions.enable.onEnable(getSelectedItemsArray());
      setSelectedItems(new Set());
    }
  };
  const handleBulkDisable = async () => {
    if (bulkActions?.disable?.onDisable) {
      await bulkActions.disable.onDisable(getSelectedItemsArray());
      setSelectedItems(new Set());
    }
  };

  // Sair automaticamente do modo edição se todos os itens forem desmarcados
  useEffect(() => {
    if (isEditing && selectedItems instanceof Set && selectedItems.size === 0) {
      setIsEditing(false);
      setEditedValues({});
    }
  }, [selectedItems, isEditing]);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            isClearable
            className="w-full sm:max-w-xs"
            placeholder={searchPlaceholder}
            startContent={<Search className="text-gray-400" />}
            value={filter}
            onValueChange={setFilter}
          />
          <div className="flex gap-3 items-center justify-end">
            {
              typeof customHeader === "function"
                ? customHeader(editedValues) // Se for uma função, a executamos com os valores editados
                : customHeader // Se não for, apenas renderizamos o elemento JSX diretamente
            }
            <div className="flex gap-2 items-center">
              {onRefresh && (
                <Button
                  isIconOnly
                  isLoading={isLoading}
                  size="sm"
                  variant="flat"
                  onPress={onRefresh}
                >
                  <RefreshCw size={16} />
                </Button>
              )}
              {onAdd && (
                <Button isIconOnly size="sm" variant="light" onPress={onAdd}>
                  <PlusCircle className="text-primary" />
                </Button>
              )}
            </div>
          </div>
        </div>
        {enableBulkActions &&
          (selectedItems === "all" ||
            (selectedItems instanceof Set && selectedItems.size > 0)) && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <Chip className="w-full sm:w-auto" size="sm" variant="flat">
                {selectedItems === "all"
                  ? `${sortedData.length} selecionado(s)`
                  : `${(selectedItems as Set<string>).size} selecionado(s)`}
              </Chip>
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                {bulkActions?.update?.enabled && (
                  <>
                    {isEditing ? (
                      <ButtonGroup className="w-full sm:w-auto" size="sm">
                        <Button
                          className="flex-1 sm:flex-none"
                          color="success"
                          startContent={<Check size={16} />}
                          variant="flat"
                          onPress={onUpdateModalOpen}
                        >
                          Salvar
                        </Button>
                        <Button
                          className="flex-1 sm:flex-none"
                          color="danger"
                          startContent={<X size={16} />}
                          variant="flat"
                          onPress={handleCancelEdit}
                        >
                          Cancelar
                        </Button>
                      </ButtonGroup>
                    ) : (
                      <Button
                        className="w-full sm:w-auto"
                        isDisabled={
                          selectedItems === new Set() ||
                          (selectedItems instanceof Set &&
                            selectedItems.size === 0)
                        }
                        size="sm"
                        startContent={<Edit size={16} />}
                        variant="flat"
                        onPress={handleStartEdit}
                      >
                        Editar
                      </Button>
                    )}
                  </>
                )}
                {/* Lógica de Habilitar/Desabilitar em Lote */}
                {bulkActions?.enable?.enabled && !isEditing && (
                  <Button
                    color="success"
                    isDisabled={bulkActions.enable.isDisabled?.(
                      getSelectedItemsArray(),
                    )}
                    size="sm"
                    startContent={<CheckCircle size={16} />}
                    variant="flat"
                    onPress={handleBulkEnable}
                  >
                    Habilitar
                  </Button>
                )}
                {bulkActions?.disable?.enabled && !isEditing && (
                  <Button
                    color="warning"
                    isDisabled={bulkActions.disable.isDisabled?.(
                      getSelectedItemsArray(),
                    )}
                    size="sm"
                    startContent={<XCircle size={16} />}
                    variant="flat"
                    onPress={handleBulkDisable}
                  >
                    Desabilitar
                  </Button>
                )}
                {bulkActions?.delete?.enabled && (
                  <Button
                    className="w-full sm:w-auto"
                    color="danger"
                    isDisabled={
                      (bulkActions?.delete?.isDisabled?.(
                        getSelectedItemsArray(),
                      ) ??
                        false) ||
                      (selectedItems !== "all" &&
                        selectedItems instanceof Set &&
                        selectedItems.size === 0)
                    }
                    size="sm"
                    startContent={<Trash2 size={16} />}
                    variant="flat"
                    onPress={onDeleteModalOpen}
                  >
                    Excluir
                  </Button>
                )}
                {bulkActions?.customActions?.map((action) => (
                  <Button
                    key={action.key}
                    className="w-full sm:w-auto"
                    color={action.color || "default"}
                    isDisabled={
                      action.isDisabled?.(getSelectedItemsArray()) ?? false
                    }
                    size="sm"
                    startContent={React.createElement(action.icon, {
                      size: 16,
                    })}
                    variant="flat"
                    onPress={() => action.onPress(getSelectedItemsArray())}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        {enableBulkActions &&
          selectedItems instanceof Set &&
          selectedItems.size === 0 &&
          !isEditing && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <p className="text-sm text-blue-600 dark:text-blue-400 flex items-start gap-2">
                <strong className="flex items-center gap-2 text-sm sm:text-base">
                  <Lightbulb
                    className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 flex-shrink-0"
                    strokeWidth={3}
                  />
                  Dica:
                </strong>
                <span className="text-xs sm:text-sm leading-snug sm:mt-0.5">
                  Selecione os itens que deseja editar usando os checkboxes e
                  depois clique em &quot;Editar&quot; ou &quot;Excluir&quot;
                  para usar os controles de edição em lote.
                </span>
              </p>
            </div>
          )}
      </div>

      {/* Indicador visual do modo de edição */}
      {isEditing && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <p className="text-sm text-blue-600 dark:text-blue-400 flex items-start gap-2">
            <strong className="flex items-center gap-2 text-sm sm:text-base">
              <Pencil
                className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 flex-shrink-0"
                strokeWidth={3}
              />
              Modo de edição ativo:
            </strong>
            <span className="text-xs sm:text-sm leading-snug sm:mt-0.5">
              Ajuste os valores usando os controles abaixo e clique em
              &quot;Salvar&quot; para aplicar as alterações.
            </span>
          </p>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-divider">
        <Table
          key={`table-${isEditing}`}
          aria-label="Tabela Genérica"
          className="min-w-full"
          disabledKeys={
            enableBulkActions
              ? new Set(
                  data
                    .filter((item) => !canSelectItem(item))
                    .map((item) => String(getItemKey(item))),
                )
              : undefined
          }
          selectedKeys={selectedItems}
          selectionMode={enableBulkActions ? "multiple" : "none"}
          sortDescriptor={sortDescriptor as any}
          onSelectionChange={setSelectedItems as any}
          onSortChange={setSortDescriptor as any}
        >
          <TableHeader>
            {[
              ...columns.map((column) => (
                <TableColumn
                  key={column.key}
                  allowsSorting={column.allowsSorting}
                  className={column.className}
                  width={column.width}
                >
                  {column.label}
                </TableColumn>
              )),
              ...(actions.length > 0
                ? [
                    <TableColumn key="actions" className="text-right">
                      AÇÕES
                    </TableColumn>,
                  ]
                : []),
            ]}
          </TableHeader>
          <TableBody emptyContent={emptyContent} items={paginatedData}>
            {(item) => {
              const itemKey = getItemKey(item);

              const cells = [];

              // Add column cells
              columns.forEach((column) => {
                const value = item[column.key];
                const isItemSelected =
                  selectedItems === "all" ||
                  (selectedItems instanceof Set &&
                    (selectedItems.has(String(itemKey)) ||
                      selectedItems.has(itemKey)));

                // Verifica se o campo é editável no modo de edição
                const editableField =
                  isEditing &&
                  isItemSelected &&
                  bulkActions?.update?.enabled &&
                  bulkActions?.update?.fields?.find(
                    (f) => f.key === column.key,
                  );

                if (editableField) {
                  cells.push(
                    <TableCell key={column.key}>
                      {editableField.type === "slider" ? (
                        <div className="flex flex-col items-center space-y-2 min-w-[240px]">
                          <Slider
                            showSteps
                            className="w-full"
                            color="primary"
                            defaultValue={Number(
                              editedValues[`${itemKey}:${column.key}`] ?? value,
                            )}
                            label={`${editableField.label}: ${editedValues[`${itemKey}:${column.key}`] ?? value}`}
                            maxValue={
                              typeof editableField.max === "function"
                                ? editableField.max(item) || 10
                                : editableField.max || 10
                            }
                            minValue={editableField.min || 0}
                            radius={"md"}
                            size="sm"
                            step={1}
                            onChange={(val) => {
                              setEditedValues((prev) => ({
                                ...prev,
                                [`${itemKey}:${column.key}`]: Number(val),
                              }));
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                          />
                        </div>
                      ) : editableField.type === "number" ? (
                        (() => {
                          // Resolve o valor de 'max' (que pode ser uma função)
                          const maxProp =
                            typeof editableField.max === "function"
                              ? editableField.max(item)
                              : editableField.max;

                          return (
                            <EditableNumberInput
                              initialValue={
                                editedValues[`${itemKey}:${column.key}`] ??
                                value
                              }
                              max={maxProp}
                              min={editableField.min}
                              onCommit={(numericValue) => {
                                setEditedValues((prev) => ({
                                  ...prev,
                                  [`${itemKey}:${column.key}`]: numericValue,
                                }));
                              }}
                            />
                          );
                        })()
                      ) : editableField.type === "switch" ? (
                        <ThemedSwitch
                          isSelected={
                            editedValues[`${itemKey}:${column.key}`] ?? value
                          }
                          onValueChange={(isSelected) => {
                            setEditedValues((prev) => ({
                              ...prev,
                              [`${itemKey}:${column.key}`]: isSelected,
                            }));
                          }}
                        />
                      ) : (
                        <div
                          role="presentation"
                          onClick={(e) => e.stopPropagation()}
                          onFocus={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <Input
                            size="sm"
                            value={
                              editedValues[`${itemKey}:${column.key}`] ?? value
                            }
                            onValueChange={(val) =>
                              setEditedValues((prev) => ({
                                ...prev,
                                [`${itemKey}:${column.key}`]: val,
                              }))
                            }
                          />
                        </div>
                      )}
                    </TableCell>,
                  );
                } else {
                  // Para campos editáveis, use o valor editado se disponível
                  const editableField =
                    bulkActions?.update?.enabled &&
                    bulkActions?.update?.fields?.find(
                      (f) => f.key === column.key,
                    );

                  const displayValue =
                    editableField &&
                    editedValues[`${itemKey}:${column.key}`] !== undefined
                      ? editedValues[`${itemKey}:${column.key}`]
                      : value;

                  cells.push(
                    <TableCell key={column.key}>
                      {column.render
                        ? column.render(item, displayValue)
                        : String(displayValue ?? "")}
                    </TableCell>,
                  );
                }
              });

              // Add actions cell if actions exist
              if (actions.length > 0) {
                cells.push(
                  <TableCell key="actions">
                    <div className="flex justify-end">
                      <ButtonGroup size="sm" variant="flat">
                        {actions
                          .filter(
                            (action) =>
                              !action.isVisible || action.isVisible(item),
                          )
                          .map((action) => {
                            const Icon = action.icon;

                            return (
                              <Tooltip key={action.key} content={action.label}>
                                <Button
                                  key={action.key}
                                  color={action.color}
                                  isIconOnly={action.isIconOnly !== false}
                                  size="sm"
                                  onPress={() => action.onClick(item)}
                                >
                                  <Icon size={16} />
                                </Button>
                              </Tooltip>
                            );
                          })}
                      </ButtonGroup>
                    </div>
                  </TableCell>,
                );
              }

              return <TableRow key={String(itemKey)}>{cells}</TableRow>;
            }}
          </TableBody>
        </Table>
      </div>

      {sortedData.length > rowsPerPage && (
        <div className="flex w-full items-center justify-center">
          <Pagination
            showControls
            showShadow
            boundaries={1}
            classNames={{
              wrapper: "gap-0.5 sm:gap-1",
              item: "text-[0.7rem] sm:text-sm",
              cursor: "font-bold",
            }}
            color="primary"
            page={page}
            total={Math.ceil(sortedData.length / rowsPerPage)}
            onChange={setPage}
          />
        </div>
      )}

      <ResponsiveModal
        footer={
          <>
            <Button
              color="danger"
              disabled={isDeletingItems}
              variant="bordered"
              onPress={onDeleteModalClose}
            >
              Cancelar
            </Button>
            <Button
              color="danger"
              isLoading={isDeletingItems}
              onPress={handleBulkDelete}
            >
              Confirmar
            </Button>
          </>
        }
        isOpen={isDeleteModalOpen}
        isSubmitting={isDeletingItems}
        size="md"
        title={
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-danger" />
            Confirmar Exclusão
          </div>
        }
        onClose={onDeleteModalClose}
      >
        <p>
          {bulkActions?.delete?.confirmMessage ||
            (selectedItems === "all"
              ? `Tem certeza que deseja excluir ${sortedData.length} item(s) selecionado(s)?`
              : `Tem certeza que deseja excluir ${(selectedItems as Set<string>).size} item(s) selecionado(s)?`)}
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Esta ação não pode ser desfeita.
        </p>
      </ResponsiveModal>

      <ConfirmationModal
        color="success"
        isOpen={isUpdateModalOpen}
        message={
          selectedItems === "all"
            ? `Confirma a alteração de ${sortedData.length} item(s) selecionado(s)?`
            : `Confirma a alteração de ${(selectedItems as Set<string>).size} item(s) selecionado(s)?`
        }
        title="Confirmar alterações"
        onClose={onUpdateModalClose}
        onConfirm={handleBulkUpdate}
      />
    </div>
  );
}
