import React from "react";
import { BookOpen, MessageSquare } from "lucide-react";

export interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: "Navegação",
    items: [
      {
        href: "/sistema/chat",
        icon: <MessageSquare size={22} />,
        label: "Chat RPG",
      },
      {
        href: "/sistema/dashboard",
        icon: <BookOpen size={22} />,
        label: "Sistemas & Licença",
      },
    ],
  },
];

export const navItems = navGroups.flatMap((g) => g.items);
