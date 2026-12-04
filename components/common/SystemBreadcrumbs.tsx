"use client";

import { Breadcrumbs, BreadcrumbItem } from "@heroui/react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface SystemBreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function SystemBreadcrumbs({ items }: SystemBreadcrumbsProps) {
  return (
    <Breadcrumbs className="mb-6" underline="hover" variant="solid">
      <BreadcrumbItem key="sistema-breadcrumb" href="/sistema">
        Página Inicial
      </BreadcrumbItem>
      {items.map((item, index) => (
        <BreadcrumbItem key={item.label || index} href={item.href}>
          {item.label}
        </BreadcrumbItem>
      ))}
    </Breadcrumbs>
  );
}
