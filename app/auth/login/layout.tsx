import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
  description: "Entre na sua conta para acessar o Research RAG.",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
