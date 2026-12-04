"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Trash2,
  Edit,
  Eye,
  Check,
  X,
  AlertTriangle,
  Lightbulb,
  Pencil,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

import { BrandLoader } from "@/components/atoms/brand-loader";
import { EditableNumberInput, ThemedSwitch } from "@/components/atoms/table";
import {
  TableTopBar,
  TableBottomBar,
  TableFiltersDropdown,
} from "@/components/molecules/table";
import ResponsiveModal from "@/components/common/ResponsiveModal";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TableColumnDef {
  key: string;
  label: string;
  allowsSorting?: boolean;
  /** Largura da coluna em rem — escala junto com `--font-scale` (acessibilidade). */
  width?: number;
  className?: string;
  render?: (item: any, value: any, rowIndex: number) => React.ReactNode;
}

export interface TableActionDef {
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
  /** `data-tour` do onboarding — aplicado só na 1ª linha (mesmo padrão de `firstRowActionsDataTour`). */
  dataTour?: string;
}

export interface TableFilterDef {
  key: string;
  label: string;
  options: { value: any; label: string }[];
  allLabel?: string;
  filterFn?: (item: any, value: any) => boolean;
}

export interface TableFilters {
  search?: string;
  page: number;
  page_size: number;
  dropdownFilters?: Record<string, any>;
}

interface BulkUpdateField {
  key: string;
  label: string;
  type: "number" | "text" | "select" | "slider" | "switch";
  options?: { value: any; label: string }[];
  min?: number;
  max?: number | ((item: any) => number | undefined);
}

interface GenericTableProps {
  data: any[];
  columns: TableColumnDef[];
  actions?: TableActionDef[];
  mobileCardRender?: (item: any, actions: TableActionDef[]) => React.ReactNode;
  searchPlaceholder?: string;
  emptyContent?: string;
  error?: string | null;
  onRetry?: () => void;
  rowsPerPage?: number;
  rowsPerPageOptions?: number[];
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
      fields: BulkUpdateField[];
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
  topAction?: React.ReactNode;
  onAdd?: () => void;
  isLoading?: boolean;
  onRefresh?: () => void;
  getItemKey?: (item: any) => string;
  searchFields?: string[];
  canSelectItem?: (item: any) => boolean;
  ariaLabel?: string;
  serverSide?: boolean;
  totalCount?: number;
  onFiltersChange?: (filters: TableFilters) => void;
  debounceMs?: number;
  showHeader?: boolean;
  showTotal?: boolean;
  showSelectionInfo?: boolean;
  showSearch?: boolean;
  showAddButton?: boolean;
  searchValue?: string;
  onSearchValueChange?: (value: string) => void;
  filters?: TableFilterDef[];
  autoRowsPerPage?: boolean;
  rowHeight?: number;
  defaultSortColumn?: string;
  renderHeader?: (context: {
    searchValue: string;
    setSearchValue: (value: string) => void;
    totalItems: number;
    isLoading: boolean;
  }) => React.ReactNode;
  onRowClick?: (item: any) => void;
  /** `data-tour` do container raiz da tabela (onboarding). */
  dataTour?: string;
  /** `data-tour` do wrapper de ações só na 1ª linha renderizada (onboarding). */
  firstRowActionsDataTour?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const btnColor: Record<string, string> = {
  success:
    "bg-success-50 text-success-700 hover:bg-success-100 border border-success-200",
  danger:
    "bg-danger-50  text-danger-700  hover:bg-danger-100  border border-danger-200",
  warning:
    "bg-warning-50 text-warning-700 hover:bg-warning-100 border border-warning-200",
  primary:
    "bg-primary-50 text-primary-700 hover:bg-primary-100 border border-primary-200",
  default: "bg-default-100 text-default-700 hover:bg-default-200",
};

function FlatButton({
  color = "default",
  disabled = false,
  isLoading = false,
  startIcon,
  children,
  className = "",
  onClick,
}: {
  color?: string;
  disabled?: boolean;
  isLoading?: boolean;
  startIcon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <button
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${btnColor[color] ?? btnColor.default} ${className}`}
      disabled={disabled || isLoading}
      type="button"
      onClick={onClick}
    >
      {isLoading ? (
        <span
          aria-label="Carregando..."
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          role="status"
        />
      ) : (
        startIcon
      )}
      {children}
    </button>
  );
}

function Tooltip({
  content,
  children,
}: {
  content: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group relative inline-flex">
      {children}
      <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-foreground/80 px-2 py-1 text-xs text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        {content}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-default-400">
      <BrandLoader label="Carregando..." size={64} />
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center gap-2 py-8 text-center"
      role="alert"
    >
      <AlertTriangle aria-hidden className="text-danger-500" size={20} />
      <span className="text-sm text-danger-600">{message}</span>
      {onRetry && (
        <FlatButton
          color="danger"
          startIcon={<RefreshCw size={14} />}
          onClick={onRetry}
        >
          Tentar novamente
        </FlatButton>
      )}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function GenericTable({
  data,
  columns,
  actions = [],
  mobileCardRender,
  searchPlaceholder = "Filtrar itens...",
  emptyContent = "Nenhum item encontrado.",
  error = null,
  onRetry,
  rowsPerPage: initialRowsPerPage = 10,
  rowsPerPageOptions = [5, 10, 15],
  enableBulkActions = false,
  bulkActions,
  customHeader,
  topAction,
  onAdd,
  isLoading = false,
  onRefresh,
  getItemKey = (item) => item._id || item.id || String(Math.random()),
  searchFields = [],
  canSelectItem = () => true,
  ariaLabel = "Tabela",
  serverSide = false,
  totalCount = 0,
  onFiltersChange,
  debounceMs = 400,
  showHeader = true,
  showTotal = true,
  showSelectionInfo = true,
  showSearch = true,
  showAddButton = true,
  searchValue,
  onSearchValueChange,
  renderHeader,
  filters,
  autoRowsPerPage = false,
  rowHeight = 48,
  onRowClick,
  defaultSortColumn,
  dataTour,
  firstRowActionsDataTour,
}: GenericTableProps) {
  const [internalFilter, setInternalFilter] = useState("");
  const [debouncedFilter, setDebouncedFilter] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const prevDebouncedFilterRef = useRef("");
  const prevActiveFiltersRef = useRef("{}");
  const onFiltersChangeRef = useRef(onFiltersChange);

  onFiltersChangeRef.current = onFiltersChange;
  const [sortDescriptor, setSortDescriptor] = useState({
    column:
      defaultSortColumn !== undefined
        ? defaultSortColumn
        : columns[0]?.key || "",
    direction: "ascending" as "ascending" | "descending",
  });
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoRowsPerPage) return;

    const TABLE_HEADER_HEIGHT = 40;
    const GAPS = 24;

    const recalculate = () => {
      if (!containerRef.current) return;
      const total = containerRef.current.clientHeight;
      const topEl = containerRef.current.querySelector<HTMLElement>(
        "[data-slot='top-content']",
      );
      const top = topEl?.offsetHeight ?? 0;
      const bottom = bottomContentRef.current?.offsetHeight ?? 0;
      const available = total - top - TABLE_HEADER_HEIGHT - bottom - GAPS;
      const rows = Math.max(1, Math.floor(available / rowHeight));

      setRowsPerPage(rows);
    };

    const observer = new ResizeObserver(recalculate);

    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [autoRowsPerPage, rowHeight]);

  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedValues, setEditedValues] = useState<Record<string, any>>({});
  const [isDeletingItems, setIsDeletingItems] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const isSearchControlled = searchValue !== undefined;
  const effectiveFilter = isSearchControlled ? searchValue : internalFilter;

  const setFilterValue = useCallback(
    (value: string) => {
      if (!isSearchControlled) setInternalFilter(value);
      onSearchValueChange?.(value);
      if (!serverSide) setPage(1);
    },
    [isSearchControlled, onSearchValueChange, serverSide],
  );

  const handleFilterChange = useCallback((key: string, value: any) => {
    setActiveFilters((prev) => {
      const next = { ...prev };

      if (value === null || value === undefined) delete next[key];
      else next[key] = value;

      return next;
    });
    setPage(1);
  }, []);

  useEffect(() => {
    if (!serverSide) return;
    const timer = setTimeout(
      () => setDebouncedFilter(effectiveFilter),
      debounceMs,
    );

    return () => clearTimeout(timer);
  }, [effectiveFilter, serverSide, debounceMs]);

  useEffect(() => {
    if (!onFiltersChangeRef.current) return;

    const serializedFilters = JSON.stringify(activeFilters);
    const searchChanged = debouncedFilter !== prevDebouncedFilterRef.current;
    const filtersChanged = serializedFilters !== prevActiveFiltersRef.current;

    prevDebouncedFilterRef.current = debouncedFilter;
    prevActiveFiltersRef.current = serializedFilters;

    const effectivePage = searchChanged || filtersChanged ? 1 : page;

    if (searchChanged || filtersChanged) setPage(1);

    onFiltersChangeRef.current({
      ...(debouncedFilter && { search: debouncedFilter }),
      page: effectivePage,
      page_size: rowsPerPage,
      ...(Object.keys(activeFilters).length > 0 && {
        dropdownFilters: activeFilters,
      }),
    });
  }, [debouncedFilter, page, rowsPerPage, serverSide, activeFilters]);

  const filteredData = useMemo(() => {
    if (serverSide) return data;

    let result = data;

    if (effectiveFilter) {
      const normalizedFilter = effectiveFilter.toLowerCase();

      result = result.filter((item) => {
        if (searchFields.length > 0) {
          return searchFields.some((field) => {
            const value = field
              .split(".")
              .reduce((obj: any, key) => obj?.[key], item);

            return value?.toString().toLowerCase().includes(normalizedFilter);
          });
        }

        return columns.some((column) => {
          const value = item[column.key];

          return value?.toString().toLowerCase().includes(normalizedFilter);
        });
      });
    }

    if (filters && filters.length > 0) {
      result = result.filter((item) =>
        filters.every((filter) => {
          const selected = activeFilters[filter.key];

          if (selected === null || selected === undefined) return true;

          if (filter.filterFn) return filter.filterFn(item, selected);

          return String(item[filter.key]) === String(selected);
        }),
      );
    }

    return result;
  }, [
    data,
    effectiveFilter,
    columns,
    searchFields,
    serverSide,
    filters,
    activeFilters,
  ]);

  const sortedData = useMemo(() => {
    if (serverSide) return filteredData;
    if (!sortDescriptor.column) return filteredData;

    return [...filteredData].sort((a, b) => {
      const first = a[sortDescriptor.column];
      const second = b[sortDescriptor.column];
      const direction = sortDescriptor.direction === "ascending" ? 1 : -1;

      if (first == null) return -1 * direction;
      if (second == null) return 1 * direction;
      if (typeof first === "number" && typeof second === "number")
        return (first - second) * direction;

      return first.toString().localeCompare(second.toString()) * direction;
    });
  }, [filteredData, sortDescriptor, serverSide]);

  const totalItems = serverSide ? totalCount : sortedData.length;
  const pages = Math.max(1, Math.ceil(totalItems / rowsPerPage));

  const paginatedData = useMemo(() => {
    if (serverSide) return data;
    const start = (page - 1) * rowsPerPage;

    return sortedData.slice(start, start + rowsPerPage);
  }, [sortedData, page, rowsPerPage, serverSide, data]);

  const resetPage = useCallback(() => setPage(1), []);

  useEffect(() => {
    if (!serverSide) resetPage();
  }, [effectiveFilter, resetPage, serverSide]);

  // ── Selection helpers ─────────────────────────────────────────────────────

  const selectableKeys = useMemo(
    () =>
      new Set(
        sortedData
          .filter(canSelectItem)
          .map((item) => String(getItemKey(item))),
      ),
    [sortedData, canSelectItem, getItemKey],
  );

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    setSelectedItems(checked ? new Set(selectableKeys) : new Set());
  };

  const handleSelectItem = (key: string, checked: boolean) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);

      checked ? next.add(key) : next.delete(key);
      setSelectAll(
        next.size === selectableKeys.size && selectableKeys.size > 0,
      );

      return next;
    });
  };

  const getSelectedItemsArray = (): any[] =>
    data.filter((item) => selectedItems.has(String(getItemKey(item))));

  // ── Bulk actions ──────────────────────────────────────────────────────────

  const handleBulkDelete = async () => {
    if (!bulkActions?.delete?.onDelete) return;
    setIsDeletingItems(true);
    await bulkActions.delete.onDelete(getSelectedItemsArray());
    setSelectedItems(new Set());
    setSelectAll(false);
    setIsDeletingItems(false);
    setIsDeleteModalOpen(false);
  };

  const handleBulkUpdate = async () => {
    if (bulkActions?.update?.onUpdate && Object.keys(editedValues).length > 0) {
      await bulkActions.update.onUpdate(editedValues);
      setEditedValues({});
      setIsEditing(false);
      setSelectedItems(new Set());
      setSelectAll(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedValues({});
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    if (bulkActions?.update?.enabled) {
      const initialValues: Record<string, any> = {};

      selectedItems.forEach((selectedItemKey) => {
        const item = data.find(
          (d) => String(getItemKey(d)) === String(selectedItemKey),
        );

        if (item && bulkActions.update) {
          bulkActions.update.fields.forEach((field) => {
            initialValues[`${selectedItemKey}:${field.key}`] = item[field.key];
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
      setSelectAll(false);
    }
  };

  const handleBulkDisable = async () => {
    if (bulkActions?.disable?.onDisable) {
      await bulkActions.disable.onDisable(getSelectedItemsArray());
      setSelectedItems(new Set());
      setSelectAll(false);
    }
  };

  useEffect(() => {
    if (isEditing && selectedItems.size === 0) {
      setIsEditing(false);
      setEditedValues({});
    }
  }, [selectedItems, isEditing]);

  const hasSelections = selectedItems.size > 0;

  // Quando a linha abre o detalhe (`onRowClick`), injeta a ação "Visualizar"
  // (olhinho) no início da coluna de ações, com o mesmo comportamento do clique
  // na linha. No mobile o corpo do card já abre o detalhe, então usa `actions`
  // cru (ver `mobileCardRender`).
  const rowActions = useMemo<TableActionDef[]>(() => {
    if (!onRowClick || actions.some((a) => a.key === "visualizar")) {
      return actions;
    }

    return [
      {
        key: "visualizar",
        label: "Visualizar",
        icon: Eye,
        isIconOnly: true,
        onClick: onRowClick,
      },
      ...actions,
    ];
  }, [actions, onRowClick]);

  // ── Sort toggle ───────────────────────────────────────────────────────────

  const handleSort = (columnKey: string) => {
    setSortDescriptor((prev) => ({
      column: columnKey,
      direction:
        prev.column === columnKey && prev.direction === "ascending"
          ? "descending"
          : "ascending",
    }));
  };

  // ── topContent ────────────────────────────────────────────────────────────

  const topContent = useMemo(() => {
    if (!showHeader) return null;

    if (renderHeader) {
      return renderHeader({
        searchValue: effectiveFilter,
        setSearchValue: setFilterValue,
        totalItems,
        isLoading,
      });
    }

    const existingCustomHeader =
      typeof customHeader === "function"
        ? customHeader(editedValues)
        : customHeader;

    const filterDropdown =
      filters && filters.length > 0 ? (
        <TableFiltersDropdown
          activeFilters={activeFilters}
          filters={filters}
          onFilterChange={handleFilterChange}
        />
      ) : null;

    const mergedCustomHeader =
      filterDropdown || existingCustomHeader ? (
        <>
          {filterDropdown}
          {existingCustomHeader}
        </>
      ) : undefined;

    return (
      <TableTopBar
        customHeader={mergedCustomHeader}
        isLoading={isLoading}
        searchPlaceholder={searchPlaceholder}
        searchValue={effectiveFilter}
        showAddButton={showAddButton}
        showSearch={showSearch}
        showTotal={showTotal}
        topAction={topAction}
        totalItems={totalItems}
        onAdd={onAdd}
        onRefresh={onRefresh}
        onSearchChange={setFilterValue}
      />
    );
  }, [
    showHeader,
    renderHeader,
    effectiveFilter,
    setFilterValue,
    totalItems,
    isLoading,
    customHeader,
    editedValues,
    onAdd,
    onRefresh,
    searchPlaceholder,
    showAddButton,
    showSearch,
    showTotal,
    topAction,
    filters,
    activeFilters,
    handleFilterChange,
  ]);

  // ── bottomContent ─────────────────────────────────────────────────────────

  const bottomContent = useMemo(
    () => (
      <TableBottomBar
        page={page}
        pages={pages}
        selectedItems={selectedItems}
        showSelectionInfo={showSelectionInfo}
        totalItems={totalItems}
        onPageChange={setPage}
      />
    ),
    [selectedItems, totalItems, page, pages, showSelectionInfo],
  );

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div
      ref={containerRef}
      className="flex h-full w-full flex-col gap-3 overflow-x-hidden"
      data-tour={dataTour}
    >
      {/* Bulk actions toolbar */}
      {enableBulkActions && (
        <div className="flex flex-col gap-2">
          {hasSelections && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <span className="inline-flex items-center rounded-full bg-default-100 px-2.5 py-0.5 text-xs font-medium text-default-700">
                {`${selectedItems.size} selecionado(s)`}
              </span>

              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                {bulkActions?.update?.enabled && (
                  <>
                    {isEditing ? (
                      <div className="flex divide-x divide-success-200 overflow-hidden rounded-lg border border-success-200 w-full sm:w-auto">
                        <FlatButton
                          color="success"
                          startIcon={<Check size={16} />}
                          onClick={handleBulkUpdate}
                        >
                          Salvar
                        </FlatButton>
                        <FlatButton
                          color="danger"
                          startIcon={<X size={16} />}
                          onClick={handleCancelEdit}
                        >
                          Cancelar
                        </FlatButton>
                      </div>
                    ) : (
                      <FlatButton
                        startIcon={<Edit size={16} />}
                        onClick={handleStartEdit}
                      >
                        Editar
                      </FlatButton>
                    )}
                  </>
                )}
                {bulkActions?.enable?.enabled && !isEditing && (
                  <FlatButton
                    color="success"
                    disabled={bulkActions.enable.isDisabled?.(
                      getSelectedItemsArray(),
                    )}
                    startIcon={<CheckCircle size={16} />}
                    onClick={handleBulkEnable}
                  >
                    Habilitar
                  </FlatButton>
                )}
                {bulkActions?.disable?.enabled && !isEditing && (
                  <FlatButton
                    color="warning"
                    disabled={bulkActions.disable.isDisabled?.(
                      getSelectedItemsArray(),
                    )}
                    startIcon={<XCircle size={16} />}
                    onClick={handleBulkDisable}
                  >
                    Desabilitar
                  </FlatButton>
                )}
                {bulkActions?.delete?.enabled && (
                  <FlatButton
                    color="danger"
                    disabled={
                      (bulkActions?.delete?.isDisabled?.(
                        getSelectedItemsArray(),
                      ) ??
                        false) ||
                      selectedItems.size === 0
                    }
                    startIcon={<Trash2 size={16} />}
                    onClick={() => setIsDeleteModalOpen(true)}
                  >
                    Excluir
                  </FlatButton>
                )}
                {bulkActions?.customActions?.map((action) => (
                  <FlatButton
                    key={action.key}
                    color={action.color}
                    disabled={
                      action.isDisabled?.(getSelectedItemsArray()) ?? false
                    }
                    startIcon={React.createElement(action.icon, { size: 16 })}
                    onClick={() => action.onPress(getSelectedItemsArray())}
                  >
                    {action.label}
                  </FlatButton>
                ))}
              </div>
            </div>
          )}

          {!hasSelections && !isEditing && (
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-3">
              <p className="flex items-start gap-2 text-sm text-primary">
                <strong className="flex items-center gap-2 text-sm sm:text-base">
                  <Lightbulb
                    className="h-5 w-5 shrink-0 text-primary"
                    strokeWidth={3}
                  />
                  Dica:
                </strong>
                <span className="text-xs leading-snug sm:mt-0.5 sm:text-sm">
                  Selecione os itens que deseja editar usando os checkboxes e
                  depois clique em &quot;Editar&quot; ou &quot;Excluir&quot;
                  para usar os controles de edição em lote.
                </span>
              </p>
            </div>
          )}
        </div>
      )}

      {isEditing && (
        <div className="rounded-lg border border-primary/30 bg-primary/10 p-3">
          <p className="flex items-start gap-2 text-sm text-primary">
            <strong className="flex items-center gap-2 text-sm sm:text-base">
              <Pencil
                className="h-5 w-5 shrink-0 text-primary"
                strokeWidth={3}
              />
              Modo de edição ativo:
            </strong>
            <span className="text-xs leading-snug sm:mt-0.5 sm:text-sm">
              Ajuste os valores usando os controles abaixo e clique em
              &quot;Salvar&quot; para aplicar as alterações.
            </span>
          </p>
        </div>
      )}

      {/* Main table */}
      <div className="flex w-full flex-1 min-h-0 flex-col">
        {/* topContent slot */}
        {topContent && (
          <div className="mb-3" data-slot="top-content">
            {topContent}
          </div>
        )}

        {/* Mobile card list */}
        {mobileCardRender && (
          <div className="flex w-full flex-col gap-3 overflow-x-hidden sm:hidden">
            {isLoading ? (
              <Spinner />
            ) : error ? (
              <ErrorState message={error} onRetry={onRetry} />
            ) : paginatedData.length === 0 ? (
              <p className="py-8 text-center text-sm text-default-400">
                {emptyContent}
              </p>
            ) : (
              paginatedData.map((item) => (
                <div key={String(getItemKey(item))}>
                  {mobileCardRender(item, actions)}
                </div>
              ))
            )}
          </div>
        )}

        <div
          className={`min-w-full flex-1 min-h-0 overflow-auto rounded-xl bg-card ${mobileCardRender ? "hidden sm:block" : ""}`}
        >
          <table aria-label={ariaLabel} className="min-w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="[&>th:first-child]:rounded-tl-xl [&>th:last-child]:rounded-tr-xl">
                {enableBulkActions && (
                  <th className="bg-primary px-4 py-3 text-left" scope="col">
                    <input
                      aria-label="Selecionar todos os itens"
                      checked={selectAll}
                      className="h-4 w-4 accent-primary cursor-pointer"
                      type="checkbox"
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </th>
                )}
                {columns.map((column) => (
                  <th
                    key={column.key}
                    aria-sort={
                      column.allowsSorting
                        ? sortDescriptor.column === column.key
                          ? sortDescriptor.direction === "ascending"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    className={`bg-primary px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-blue-50 ${column.className ?? ""}`}
                    scope="col"
                    style={
                      column.width ? { width: `${column.width}rem` } : undefined
                    }
                  >
                    {column.allowsSorting ? (
                      <button
                        className="inline-flex items-center gap-1 hover:text-white/80 transition-colors"
                        type="button"
                        onClick={() => handleSort(column.key)}
                      >
                        {column.label}
                        {sortDescriptor.column === column.key ? (
                          sortDescriptor.direction === "ascending" ? (
                            <ChevronUp size={13} />
                          ) : (
                            <ChevronDown size={13} />
                          )
                        ) : (
                          <ChevronsUpDown className="opacity-40" size={13} />
                        )}
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                ))}
                {rowActions.length > 0 && (
                  <th
                    className="bg-primary px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-blue-50"
                    scope="col"
                  >
                    Ações
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={
                      columns.length +
                      (enableBulkActions ? 1 : 0) +
                      (rowActions.length > 0 ? 1 : 0)
                    }
                  >
                    <Spinner />
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={
                      columns.length +
                      (enableBulkActions ? 1 : 0) +
                      (rowActions.length > 0 ? 1 : 0)
                    }
                  >
                    <ErrorState message={error} onRetry={onRetry} />
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-sm text-default-400"
                    colSpan={
                      columns.length +
                      (enableBulkActions ? 1 : 0) +
                      (rowActions.length > 0 ? 1 : 0)
                    }
                  >
                    {emptyContent}
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, rowIndex) => {
                  const itemKey = String(getItemKey(item));
                  const isItemSelected = selectedItems.has(itemKey);
                  const isDisabled = enableBulkActions && !canSelectItem(item);

                  return (
                    <tr
                      key={itemKey}
                      className={`border-b border-divider transition-colors
                        ${isDisabled ? "opacity-50 pointer-events-none" : "hover:bg-primary/5"}
                        ${isItemSelected ? "bg-primary/10" : ""}
                        ${onRowClick && !isDisabled ? "cursor-pointer" : ""}
                      `}
                      onClick={
                        onRowClick && !isDisabled
                          ? () => onRowClick(item)
                          : undefined
                      }
                    >
                      {enableBulkActions && (
                        <td className="px-4 py-3">
                          <input
                            aria-label={`Selecionar item ${itemKey}`}
                            checked={isItemSelected}
                            className="h-4 w-4 accent-primary cursor-pointer"
                            disabled={isDisabled}
                            type="checkbox"
                            onChange={(e) =>
                              handleSelectItem(itemKey, e.target.checked)
                            }
                          />
                        </td>
                      )}

                      {columns.map((column) => {
                        const value = item[column.key];
                        const editableField =
                          isEditing &&
                          isItemSelected &&
                          bulkActions?.update?.enabled &&
                          bulkActions?.update?.fields?.find(
                            (f) => f.key === column.key,
                          );

                        if (editableField) {
                          return (
                            <td
                              key={column.key}
                              className={`px-4 py-2 ${column.className ?? ""}`}
                            >
                              {editableField.type === "slider" ? (
                                <div className="flex min-w-60 flex-col gap-1">
                                  <label className="text-xs text-default-500">
                                    {editableField.label}:{" "}
                                    <strong>
                                      {editedValues[
                                        `${itemKey}:${column.key}`
                                      ] ?? value}
                                    </strong>
                                  </label>
                                  <input
                                    className="w-full accent-primary"
                                    max={
                                      typeof editableField.max === "function"
                                        ? (editableField.max(item) ?? 10)
                                        : (editableField.max ?? 10)
                                    }
                                    min={editableField.min ?? 0}
                                    step={1}
                                    type="range"
                                    value={
                                      editedValues[
                                        `${itemKey}:${column.key}`
                                      ] ?? value
                                    }
                                    onChange={(e) =>
                                      setEditedValues((prev) => ({
                                        ...prev,
                                        [`${itemKey}:${column.key}`]: Number(
                                          e.target.value,
                                        ),
                                      }))
                                    }
                                    onMouseDown={(e) => e.stopPropagation()}
                                  />
                                </div>
                              ) : editableField.type === "number" ? (
                                (() => {
                                  const maxProp =
                                    typeof editableField.max === "function"
                                      ? editableField.max(item)
                                      : editableField.max;

                                  return (
                                    <EditableNumberInput
                                      initialValue={
                                        editedValues[
                                          `${itemKey}:${column.key}`
                                        ] ?? value
                                      }
                                      max={maxProp}
                                      min={editableField.min}
                                      onCommit={(numericValue) =>
                                        setEditedValues((prev) => ({
                                          ...prev,
                                          [`${itemKey}:${column.key}`]:
                                            numericValue,
                                        }))
                                      }
                                    />
                                  );
                                })()
                              ) : editableField.type === "switch" ? (
                                <ThemedSwitch
                                  isSelected={
                                    editedValues[`${itemKey}:${column.key}`] ??
                                    value
                                  }
                                  onValueChange={(val) =>
                                    setEditedValues((prev) => ({
                                      ...prev,
                                      [`${itemKey}:${column.key}`]: val,
                                    }))
                                  }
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
                                  <input
                                    className="rounded-lg border border-default-200 bg-card px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={
                                      editedValues[
                                        `${itemKey}:${column.key}`
                                      ] ?? value
                                    }
                                    onChange={(e) =>
                                      setEditedValues((prev) => ({
                                        ...prev,
                                        [`${itemKey}:${column.key}`]:
                                          e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              )}
                            </td>
                          );
                        }

                        const displayableEditField =
                          bulkActions?.update?.enabled &&
                          bulkActions?.update?.fields?.find(
                            (f) => f.key === column.key,
                          );
                        const displayValue =
                          displayableEditField &&
                          editedValues[`${itemKey}:${column.key}`] !== undefined
                            ? editedValues[`${itemKey}:${column.key}`]
                            : value;

                        return (
                          <td
                            key={column.key}
                            className={`px-4 py-3 text-sm ${column.className ?? ""}`}
                          >
                            {column.render
                              ? column.render(item, displayValue, rowIndex)
                              : String(displayValue ?? "")}
                          </td>
                        );
                      })}

                      {rowActions.length > 0 && (
                        <td
                          className="px-4 py-3"
                          data-tour={
                            rowIndex === 0 ? firstRowActionsDataTour : undefined
                          }
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-end">
                            <div className="flex divide-x divide-default-200 overflow-hidden rounded-lg border border-default-200">
                              {rowActions
                                .filter(
                                  (action) =>
                                    !action.isVisible || action.isVisible(item),
                                )
                                .map((action) => {
                                  const Icon = action.icon;

                                  return (
                                    <Tooltip
                                      key={action.key}
                                      content={action.label}
                                    >
                                      <button
                                        aria-label={action.label}
                                        className={`flex h-8 w-8 cursor-pointer items-center justify-center text-sm transition-colors
                                          ${action.color === "danger" ? "text-danger-500  hover:bg-danger-50" : ""}
                                          ${action.color === "success" ? "text-success-500 hover:bg-success-50" : ""}
                                          ${action.color === "warning" ? "text-warning-500 hover:bg-warning-50" : ""}
                                          ${action.color === "primary" ? "text-primary-500 hover:bg-primary-50" : ""}
                                          ${!action.color || action.color === "default" ? "text-foreground/60 hover:bg-default-100" : ""}
                                        `}
                                        data-tour={
                                          rowIndex === 0
                                            ? action.dataTour
                                            : undefined
                                        }
                                        type="button"
                                        onClick={() => action.onClick(item)}
                                      >
                                        <Icon aria-hidden="true" size={15} />
                                      </button>
                                    </Tooltip>
                                  );
                                })}
                            </div>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div ref={bottomContentRef} className="mt-auto">
          {bottomContent}
        </div>

        {/* Delete confirmation modal */}
        <ResponsiveModal
          footer={
            <>
              <button
                className="rounded-lg border border-danger-300 px-4 py-2 text-sm text-danger-600 transition-colors hover:bg-danger-50 disabled:opacity-50"
                disabled={isDeletingItems}
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-danger-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-danger-600 disabled:opacity-50"
                disabled={isDeletingItems}
                type="button"
                onClick={handleBulkDelete}
              >
                {isDeletingItems && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                Confirmar
              </button>
            </>
          }
          isOpen={isDeleteModalOpen}
          isSubmitting={isDeletingItems}
          size="md"
          title={
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-danger-500" />
              Confirmar Exclusão
            </div>
          }
          onClose={() => setIsDeleteModalOpen(false)}
        >
          <p>
            {bulkActions?.delete?.confirmMessage ||
              `Tem certeza que deseja excluir ${selectedItems.size} item(s) selecionado(s)?`}
          </p>
          <p className="mt-2 text-sm text-default-500">
            Esta ação não pode ser desfeita.
          </p>
        </ResponsiveModal>
      </div>
    </div>
  );
}
