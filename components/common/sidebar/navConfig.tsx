import React from "react";
import { HomeIcon } from "lucide-react";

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
    items: [
      {
        href: "/sistema/dashboard",
        icon: <HomeIcon size={24} />,
        label: "Início",
      },
    ],
  },
];

export const navItems = navGroups.flatMap((g) => g.items);
