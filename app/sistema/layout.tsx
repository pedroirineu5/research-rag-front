import { Metadata } from "next";

import SystemLayoutClient from "./SystemLayoutClient";

export const metadata: Metadata = {
  title: "Página Inicial",
  description: "Sistema de gestão",
};

export default function SystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SystemLayoutClient>{children}</SystemLayoutClient>;
}
