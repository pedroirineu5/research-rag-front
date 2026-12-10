"use client";

import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import {
  Tooltip,
  User,
  Divider,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import {
  ChevronDown,
  ChevronUp,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";

import { navGroups } from "./navConfig";

import FontSizeControl from "@/components/common/FontSizeControl";
import { Logo } from "@/components/icons";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/hooks/useAuth";
import { useAuthActions } from "@/stores/authStore";

type AlturaViewport = "normal" | "media" | "pequena";

function useViewportHeight(): AlturaViewport {
  const [categoria, setCategoria] = useState<AlturaViewport>("normal");

  useEffect(() => {
    const atualizar = () => {
      const h = window.innerHeight;

      setCategoria(h < 600 ? "pequena" : h < 750 ? "media" : "normal");
    };

    atualizar();
    window.addEventListener("resize", atualizar);

    return () => window.removeEventListener("resize", atualizar);
  }, []);

  return categoria;
}

interface NavbarLateralProps {
  isNavOpen?: boolean;
  setIsNavOpen: (v: boolean) => void;
}

export default function NavbarLateral({
  isNavOpen,
  setIsNavOpen,
}: NavbarLateralProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { logout } = useAuthActions();
  const { resolvedTheme, setTheme } = useTheme();

  const [isExpanded, setIsExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const alturaViewport = useViewportHeight();
  const navRef = useRef<HTMLElement>(null);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayName =
    user?.name ||
    `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() ||
    user?.email ||
    "Aventureiro";

  const isDark = mounted ? resolvedTheme === "dark" : true;

  useEffect(() => {
    if (!isExpanded) return;

    const aoClicarFora = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };

    document.addEventListener("mousedown", aoClicarFora);

    return () => document.removeEventListener("mousedown", aoClicarFora);
  }, [isExpanded]);

  const atualizarEstadoScroll = useCallback(() => {
    const el = navScrollRef.current;

    if (!el) return;

    const { scrollTop, scrollHeight, clientHeight } = el;

    setCanScrollUp(scrollTop > 4);
    setCanScrollDown(scrollTop + clientHeight < scrollHeight - 4);
  }, []);

  const rolarNav = (direcao: 1 | -1) => {
    navScrollRef.current?.scrollBy({ top: direcao * 140, behavior: "smooth" });
  };

  const alturaClasses = {
    normal: { outerPad: "py-5", gap: "gap-4", navPad: "py-3", divMy: "my-3" },
    media: { outerPad: "py-4", gap: "gap-3", navPad: "py-2", divMy: "my-2" },
    pequena: {
      outerPad: "py-2",
      gap: "gap-2",
      navPad: "py-1",
      divMy: "my-1.5",
    },
  } as const;

  const alt = alturaClasses[alturaViewport];

  const toggleMenu = () => {
    setIsExpanded((prev) => !prev);
  };

  useEffect(() => {
    const el = navScrollRef.current;

    if (!el) return;

    atualizarEstadoScroll();

    const resizeObserver = new ResizeObserver(atualizarEstadoScroll);

    resizeObserver.observe(el);

    return () => resizeObserver.disconnect();
  }, [atualizarEstadoScroll, isExpanded, alturaViewport]);

  return (
    <>
      {/* Desktop sidebar — estilo lombada de grimório */}
      <nav
        ref={navRef}
        className="fixed left-0 top-0 z-50 hidden h-dvh flex-row items-center border-r border-[#e2b35e]/15 bg-[#161119] text-[#f3ede2] shadow-[4px_0_24px_-8px_rgba(0,0,0,0.45)] lg:flex"
      >
        <div
          className={clsx(
            "z-50 flex h-full flex-col transition-all duration-300",
            isExpanded ? "w-60 items-start px-3.5" : "w-20 items-center px-3",
            alt.outerPad,
            alt.gap,
          )}
        >
          {/* Header fixo: logo + toggle */}
          <div
            className={clsx(
              "flex shrink-0 gap-2.5",
              isExpanded
                ? "w-full flex-row items-center justify-between"
                : "flex-col items-center",
            )}
          >
            <NextLink
              className="group flex min-w-0 items-center gap-2.5"
              href="/sistema/chat"
              onClick={() => setIsExpanded(false)}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e2b35e]/30 bg-gradient-to-br from-[#d9485b]/25 to-[#e2b35e]/15 text-[#e2b35e] transition-transform duration-200 group-hover:scale-105">
                <Logo size={26} />
              </div>
              {isExpanded && (
                <div className="min-w-0">
                  <span className="block truncate font-display text-base font-bold tracking-tight text-[#f3ede2]">
                    {siteConfig.name}
                  </span>
                  <span className="block truncate text-[10px] font-medium uppercase tracking-[0.16em] text-[#e2b35e]/75">
                    SRD 5.2.1
                  </span>
                </div>
              )}
            </NextLink>

            <Tooltip
              content={isExpanded ? "Recolher menu" : "Expandir menu"}
              placement="right"
            >
              <button
                aria-expanded={isExpanded}
                aria-label={
                  isExpanded
                    ? "Fechar menu de navegação"
                    : "Abrir menu de navegação"
                }
                className="shrink-0 rounded-xl p-2 text-[#a89f94] transition-colors hover:bg-white/8 hover:text-[#f3ede2]"
                type="button"
                onClick={toggleMenu}
              >
                {isExpanded ? (
                  <PanelLeftClose aria-hidden="true" size={18} />
                ) : (
                  <PanelLeftOpen aria-hidden="true" size={18} />
                )}
              </button>
            </Tooltip>
          </div>

          <Divider className="w-full bg-white/10" />

          {/* Nav items */}
          <div className="relative min-h-0 w-full flex-1">
            {canScrollUp && (
              <button
                aria-label="Rolar para cima"
                className="absolute inset-x-0 top-0 z-10 flex h-5 items-start justify-center text-[#f3ede2]/70 transition-colors hover:text-[#f3ede2]"
                type="button"
                onClick={() => rolarNav(-1)}
              >
                <ChevronUp size={20} />
              </button>
            )}

            <div
              ref={navScrollRef}
              className={clsx(
                "flex h-full flex-col gap-1.5 overflow-y-auto",
                "[&::-webkit-scrollbar]:hidden!",
                alt.navPad,
              )}
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                maskImage: `linear-gradient(to bottom, ${
                  canScrollUp ? "transparent, black 16px" : "black"
                }, ${canScrollDown ? "black calc(100% - 16px), transparent" : "black"})`,
                WebkitMaskImage: `linear-gradient(to bottom, ${
                  canScrollUp ? "transparent, black 16px" : "black"
                }, ${canScrollDown ? "black calc(100% - 16px), transparent" : "black"})`,
              }}
              onScroll={atualizarEstadoScroll}
            >
              {navGroups.map((group, groupIndex) => (
                <React.Fragment key={groupIndex}>
                  {groupIndex > 0 && <Divider className="my-2 bg-white/10" />}
                  {isExpanded && group.label && (
                    <span className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a89f94]/70">
                      {group.label}
                    </span>
                  )}
                  {group.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Tooltip
                        key={item.href}
                        content={item.label}
                        isDisabled={isExpanded}
                        placement="right"
                      >
                        <NextLink
                          className={clsx(
                            "relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-150",
                            isExpanded ? "w-full" : "justify-center",
                            isActive
                              ? "bg-gradient-to-r from-[#d9485b]/25 to-[#e2b35e]/15 text-[#f3ede2] ring-1 ring-[#e2b35e]/35"
                              : "text-[#a89f94] hover:bg-white/6 hover:text-[#f3ede2]",
                          )}
                          href={item.href}
                          onClick={() => setIsExpanded(false)}
                        >
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full bg-[#e2b35e]"
                            />
                          )}
                          <span
                            className={clsx(
                              "shrink-0",
                              isActive ? "text-[#e2b35e]" : "text-current",
                            )}
                          >
                            {item.icon}
                          </span>
                          {isExpanded && (
                            <span className="truncate text-sm font-medium">
                              {item.label}
                            </span>
                          )}
                        </NextLink>
                      </Tooltip>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            {canScrollDown && (
              <button
                aria-label="Rolar para baixo"
                className="absolute inset-x-0 bottom-0 z-10 flex h-5 items-end justify-center text-[#f3ede2]/70 transition-colors hover:text-[#f3ede2]"
                type="button"
                onClick={() => rolarNav(1)}
              >
                <ChevronDown size={20} />
              </button>
            )}
          </div>

          {/* Rodapé: tema rápido + configurações + usuário */}
          <div className="w-full shrink-0 space-y-1.5">
            <Divider className={clsx("w-full bg-white/10", alt.divMy)} />

            {/* Toggle rápido de tema */}
            <Tooltip
              content={
                isDark
                  ? "Mudar para Pergaminho (Claro)"
                  : "Mudar para Obsidiana (Escuro)"
              }
              isDisabled={isExpanded}
              placement="right"
            >
              <button
                aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
                className={clsx(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[#a89f94] transition-colors hover:bg-white/6 hover:text-[#e2b35e]",
                  isExpanded ? "w-full" : "w-full justify-center",
                )}
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
                {isExpanded && (
                  <span className="truncate text-sm font-medium">
                    {isDark ? "Modo Pergaminho" : "Modo Obsidiana"}
                  </span>
                )}
              </button>
            </Tooltip>

            {/* Configurações de acessibilidade */}
            <Tooltip
              content="Acessibilidade & Fonte"
              isDisabled={isExpanded}
              placement="right"
            >
              <div>
                <Dropdown placement="right-end">
                  <DropdownTrigger>
                    <button
                      className={clsx(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[#a89f94] transition-colors hover:bg-white/6 hover:text-[#f3ede2]",
                        isExpanded ? "w-full" : "w-full justify-center",
                      )}
                      type="button"
                    >
                      <Settings2 size={20} />
                      {isExpanded && (
                        <span className="truncate text-sm font-medium">
                          Acessibilidade
                        </span>
                      )}
                    </button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Acessibilidade"
                    closeOnSelect={false}
                    variant="flat"
                  >
                    <DropdownItem
                      key="font-size"
                      endContent={<FontSizeControl />}
                    >
                      Tamanho da fonte
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>
            </Tooltip>

            <Divider className={clsx("w-full bg-white/10", alt.divMy)} />

            <div
              className={clsx(
                "flex min-w-0 items-center",
                isExpanded ? "justify-start px-1" : "justify-center",
              )}
            >
              <Dropdown placement="right-end">
                <DropdownTrigger>
                  <User
                    as="button"
                    avatarProps={{
                      isBordered: true,
                      color: "secondary",
                      size: "sm",
                      src: user?.avatar ?? "",
                    }}
                    classNames={{
                      base: "min-w-0 cursor-pointer transition-transform hover:opacity-90",
                      name: "max-w-[140px] truncate text-left text-xs font-semibold text-[#f3ede2]",
                      description:
                        "max-w-[140px] truncate text-left text-[11px] text-[#a89f94]",
                    }}
                    name={isExpanded ? displayName : ""}
                    {...(isExpanded ? { description: user?.email ?? "" } : {})}
                  />
                </DropdownTrigger>
                <DropdownMenu aria-label="Ações do usuário" variant="flat">
                  <DropdownItem key="profile" isReadOnly className="h-14 gap-1">
                    <p className="text-xs text-text-secondary">
                      Conectado como
                    </p>
                    <p className="font-semibold text-foreground">
                      {displayName}
                    </p>
                  </DropdownItem>
                  <DropdownItem
                    key="logout"
                    color="danger"
                    startContent={<LogOut size={16} />}
                    onPress={async () => {
                      await logout();
                      router.push("/auth/login");
                    }}
                  >
                    Sair da conta
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <Transition as={Fragment} show={!!isNavOpen}>
        <Dialog
          as="div"
          className="relative z-50 lg:hidden"
          onClose={() => setIsNavOpen(false)}
        >
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div
              aria-hidden="true"
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
          </TransitionChild>

          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <DialogPanel
              aria-label="Menu de navegação"
              as="nav"
              className="fixed left-0 top-0 flex h-dvh w-72 flex-col justify-between overflow-y-auto border-r border-[#e2b35e]/20 bg-[#161119] px-5 py-6 text-[#f3ede2] shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <NextLink
                    className="flex items-center gap-2.5"
                    href="/sistema/chat"
                    onClick={() => setIsNavOpen(false)}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2b35e]/30 bg-gradient-to-br from-[#d9485b]/25 to-[#e2b35e]/15 text-[#e2b35e]">
                      <Logo size={26} />
                    </div>
                    <div>
                      <span className="block font-display text-lg font-bold text-[#f3ede2]">
                        {siteConfig.name}
                      </span>
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-[#e2b35e]/75">
                        SRD 5.2.1
                      </span>
                    </div>
                  </NextLink>

                  <button
                    aria-label="Fechar menu de navegação"
                    className="rounded-xl p-1.5 text-[#a89f94] hover:bg-white/8 hover:text-[#f3ede2]"
                    type="button"
                    onClick={() => setIsNavOpen(false)}
                  >
                    <X aria-hidden="true" size={20} />
                  </button>
                </div>

                <Divider className="bg-white/10" />

                <div className="flex flex-col gap-2">
                  {navGroups
                    .flatMap((g) => g.items)
                    .map((item) => {
                      const isActive =
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

                      return (
                        <NextLink
                          key={item.href}
                          className={clsx(
                            "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-gradient-to-r from-[#d9485b]/25 to-[#e2b35e]/15 text-[#f3ede2] ring-1 ring-[#e2b35e]/35"
                              : "text-[#a89f94] hover:bg-white/6 hover:text-[#f3ede2]",
                          )}
                          href={item.href}
                          onClick={() => setIsNavOpen(false)}
                        >
                          <span className={isActive ? "text-[#e2b35e]" : ""}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </NextLink>
                      );
                    })}
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <button
                  className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-[#f3ede2] transition-colors hover:border-[#e2b35e]/35"
                  type="button"
                  onClick={() => setTheme(isDark ? "light" : "dark")}
                >
                  {isDark ? (
                    <Sun className="text-[#e2b35e]" size={18} />
                  ) : (
                    <Moon className="text-[#e2b35e]" size={18} />
                  )}
                  <span>{isDark ? "Modo Pergaminho" : "Modo Obsidiana"}</span>
                </button>

                <Divider className="bg-white/10" />

                <div className="flex items-center justify-between gap-2">
                  <User
                    avatarProps={{
                      isBordered: true,
                      color: "secondary",
                      size: "sm",
                      src: user?.avatar ?? "",
                    }}
                    classNames={{
                      base: "min-w-0",
                      name: "max-w-[140px] truncate text-left text-xs font-semibold text-[#f3ede2]",
                      description:
                        "max-w-[140px] truncate text-left text-[11px] text-[#a89f94]",
                    }}
                    description={user?.email ?? ""}
                    name={displayName}
                  />
                  <button
                    aria-label="Sair da conta"
                    className="rounded-xl p-2 text-[#e54857] hover:bg-[#e54857]/15"
                    type="button"
                    onClick={async () => {
                      await logout();
                      router.push("/auth/login");
                    }}
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  );
}
