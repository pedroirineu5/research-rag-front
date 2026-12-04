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
  Switch,
} from "@heroui/react";
import {
  ChevronDown,
  ChevronUp,
  KeyRound,
  Menu,
  LogOut,
  Settings2,
  Sun,
  Moon,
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
  const { theme, setTheme } = useTheme();

  const [isExpanded, setIsExpanded] = useState(false);
  const alturaViewport = useViewportHeight();
  const navRef = useRef<HTMLElement>(null);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const displayName =
    user?.name ||
    `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() ||
    user?.email ||
    "Usuário";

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
    normal: { outerPad: "py-6", gap: "gap-4", navPad: "py-4", divMy: "my-4" },
    media: { outerPad: "py-4", gap: "gap-3", navPad: "py-2", divMy: "my-2" },
    pequena: { outerPad: "py-2", gap: "gap-2", navPad: "py-1", divMy: "my-1" },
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
      {/* Desktop sidebar */}
      <nav
        ref={navRef}
        className="fixed left-0 top-0 z-50 hidden h-screen flex-row items-center rounded-br-2xl rounded-tr-2xl shadow-[3px_0px_6px_-2px_rgba(0,_0,_0,_0.35)] lg:flex"
        style={{
          background:
            "linear-gradient(to bottom, var(--primary), var(--blue-800))",
        }}
      >
        <div
          className={clsx(
            "z-50 flex h-full flex-col transition-all duration-300",
            isExpanded ? "w-60 items-start px-4" : "w-20 items-center px-4",
            alt.outerPad,
            alt.gap,
          )}
        >
          {/* Header fixo: logo + toggle */}
          <div
            className={clsx(
              "flex shrink-0 gap-2",
              isExpanded
                ? "w-full flex-row items-center"
                : "flex-col items-center",
            )}
          >
            <div className={isExpanded ? "min-w-0 flex-1" : ""}>
              <NextLink
                className="flex items-center gap-2 text-white"
                href="/sistema/dashboard"
                onClick={() => setIsExpanded(false)}
              >
                <Logo className="shrink-0 text-white" size={32} />
                {isExpanded && (
                  <span className="truncate font-bold text-white">
                    {siteConfig.name}
                  </span>
                )}
              </NextLink>
            </div>

            <Tooltip
              content={isExpanded ? "Fechar Menu" : "Abrir Menu"}
              placement="right"
            >
              <button
                aria-expanded={isExpanded}
                aria-label={
                  isExpanded
                    ? "Fechar menu de navegação"
                    : "Abrir menu de navegação"
                }
                className="shrink-0 rounded-lg p-2 text-white hover:bg-white/10"
                type="button"
                onClick={toggleMenu}
              >
                {isExpanded ? (
                  <X aria-hidden="true" size={28} />
                ) : (
                  <Menu aria-hidden="true" size={28} />
                )}
              </button>
            </Tooltip>
          </div>

          {/* Nav items */}
          <div className="relative min-h-0 w-full flex-1">
            {canScrollUp && (
              <button
                aria-label="Rolar para cima"
                className="absolute inset-x-0 top-0 z-10 flex h-5 items-start justify-center text-white/80 transition-colors hover:text-white"
                type="button"
                onClick={() => rolarNav(-1)}
              >
                <ChevronUp size={24} />
              </button>
            )}

            <div
              ref={navScrollRef}
              className={clsx(
                "flex h-full flex-col gap-1 overflow-y-auto",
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
                  {groupIndex > 0 && (
                    <Divider className="my-2 bg-[#cfcfcf38]" />
                  )}
                  {isExpanded && group.label && (
                    <span className="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-white/50">
                      {group.label}
                    </span>
                  )}
                  {group.items.map((item) => (
                    <Tooltip
                      key={item.href}
                      content={item.label}
                      isDisabled={isExpanded}
                      placement="right"
                    >
                      <NextLink
                        className={clsx(
                          "flex items-center gap-3 rounded-lg p-2 transition-colors duration-150",
                          isExpanded ? "w-full" : "justify-center",
                          pathname === item.href
                            ? "bg-white text-primary shadow-sm"
                            : "text-white hover:bg-white/10",
                        )}
                        href={item.href}
                        onClick={() => setIsExpanded(false)}
                      >
                        {item.icon}
                        {isExpanded && (
                          <span className="text-sm font-medium">
                            {item.label}
                          </span>
                        )}
                      </NextLink>
                    </Tooltip>
                  ))}
                </React.Fragment>
              ))}
            </div>

            {canScrollDown && (
              <button
                aria-label="Rolar para baixo"
                className="absolute inset-x-0 bottom-0 z-10 flex h-5 items-end justify-center text-white/80 transition-colors hover:text-white"
                type="button"
                onClick={() => rolarNav(1)}
              >
                <ChevronDown size={24} />
              </button>
            )}
          </div>

          {/* Rodapé: configurações + usuário */}
          <div className="w-full shrink-0">
            <Divider className={clsx("w-full bg-[#cfcfcf38]", alt.divMy)} />
            <Tooltip
              content="Configurações"
              isDisabled={isExpanded}
              placement="right"
            >
              <div>
                <Dropdown placement="right-end">
                  <DropdownTrigger>
                    <div className="flex cursor-pointer items-center gap-3 rounded-lg p-2 text-white hover:bg-white/10">
                      <Settings2 />
                      {isExpanded && (
                        <span className="text-sm font-medium">
                          Configurações
                        </span>
                      )}
                    </div>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Configurações"
                    closeOnSelect={false}
                    variant="flat"
                  >
                    <DropdownItem
                      key="theme"
                      endContent={
                        <Switch
                          classNames={{
                            wrapper:
                              "group-data-[selected=true]:bg-primary bg-white",
                            thumb:
                              "bg-primary text-white group-data-[selected=true]:bg-white group-data-[selected=true]:text-primary",
                            startContent: "text-white",
                            endContent: "text-primary",
                          }}
                          endContent={<Moon className="h-3 w-3" />}
                          isSelected={theme === "light"}
                          size="sm"
                          startContent={<Sun className="h-3 w-3" />}
                          onClick={(e) => e.stopPropagation()}
                          onValueChange={(v) => setTheme(v ? "light" : "dark")}
                        />
                      }
                    >
                      Tema claro
                    </DropdownItem>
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
            <Divider className={clsx("w-full bg-[#cfcfcf38]", alt.divMy)} />
            <div className="flex min-w-0 items-center gap-4">
              <Dropdown placement="bottom-start">
                <DropdownTrigger>
                  <User
                    as="button"
                    avatarProps={{
                      isBordered: true,
                      src: user?.avatar ?? "",
                    }}
                    classNames={{
                      base: "min-w-0 transition-transform",
                      name: "max-w-[140px] truncate text-left",
                      description: "max-w-[140px] truncate text-left",
                    }}
                    name={isExpanded ? displayName : ""}
                    {...(isExpanded ? { description: user?.email ?? "" } : {})}
                  />
                </DropdownTrigger>
                <DropdownMenu aria-label="User Actions" variant="flat">
                  <DropdownItem key="profile" className="h-14 gap-2">
                    <p className="font-bold">Conectado como</p>
                    <p className="font-bold">{displayName}</p>
                  </DropdownItem>
                  <DropdownItem
                    key="mudar-senha"
                    startContent={<KeyRound size={18} />}
                    onPress={() => router.push("/auth/mudar-senha")}
                  >
                    Alterar senha
                  </DropdownItem>
                  <DropdownItem
                    key="logout"
                    color="danger"
                    startContent={<LogOut size={18} />}
                    onPress={async () => {
                      await logout();
                      router.push("/auth/login");
                    }}
                  >
                    Sair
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
            <div aria-hidden="true" className="fixed inset-0 bg-black/40" />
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
              className="fixed left-0 top-0 flex h-screen w-64 flex-col overflow-y-auto bg-linear-to-b from-primary/80 to-primary px-4 py-6"
            >
              <button
                aria-label="Fechar menu de navegação"
                className="mb-4 self-end rounded-lg p-1 text-white hover:bg-white/10"
                type="button"
                onClick={() => setIsNavOpen(false)}
              >
                <X aria-hidden="true" size={24} />
              </button>

              <div className="flex flex-col gap-6">
                <div className="mb-4 flex w-full items-center justify-center gap-2 text-white">
                  <NextLink
                    className="flex items-center gap-2"
                    href="/sistema/dashboard"
                    onClick={() => setIsNavOpen(false)}
                  >
                    <Logo size={36} />
                    <span className="text-lg font-bold">{siteConfig.name}</span>
                  </NextLink>
                </div>

                <div className="flex flex-col gap-4">
                  {navGroups
                    .flatMap((g) => g.items)
                    .map((item) => (
                      <NextLink
                        key={item.href}
                        className={clsx(
                          "flex items-center gap-3 rounded p-2 text-lg font-medium text-white hover:bg-white/10",
                          pathname === item.href && "bg-white/20",
                        )}
                        href={item.href}
                        onClick={() => setIsNavOpen(false)}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </NextLink>
                    ))}
                </div>

                <Divider className="bg-white" />

                <div className="flex min-w-0 items-center gap-4">
                  <Dropdown placement="bottom-start">
                    <DropdownTrigger>
                      <User
                        as="button"
                        avatarProps={{
                          isBordered: true,
                          src: user?.avatar ?? "",
                        }}
                        classNames={{
                          base: "min-w-0 transition-transform",
                          name: "max-w-[140px] truncate text-left text-white",
                          description:
                            "max-w-[140px] truncate text-left text-white/80",
                        }}
                        description={user?.email ?? ""}
                        name={displayName}
                      />
                    </DropdownTrigger>
                    <DropdownMenu aria-label="User Actions" variant="flat">
                      <DropdownItem key="profile" className="h-14 gap-2">
                        <p className="font-bold">Conectado como</p>
                        <p className="font-bold">{displayName}</p>
                      </DropdownItem>
                      <DropdownItem
                        key="mudar-senha"
                        startContent={<KeyRound size={18} />}
                        onPress={() => {
                          setIsNavOpen(false);
                          router.push("/auth/mudar-senha");
                        }}
                      >
                        Alterar senha
                      </DropdownItem>
                      <DropdownItem
                        key="logout"
                        color="danger"
                        startContent={<LogOut size={18} />}
                        onPress={async () => {
                          await logout();
                          router.push("/auth/login");
                        }}
                      >
                        Sair
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  );
}
