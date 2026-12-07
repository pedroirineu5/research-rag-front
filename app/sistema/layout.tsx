import { Metadata } from "next";

import SystemLayoutClient from "./SystemLayoutClient";

export const metadata: Metadata = {
  title: "Assistente RPG",
  description: "Consulte regras e crie personagens com base no D&D SRD 5.2.1",
};

export default function SystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SystemLayoutClient>{children}</SystemLayoutClient>;
}
