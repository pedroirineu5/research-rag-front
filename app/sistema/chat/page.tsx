import React, { Suspense } from "react";
import { Metadata } from "next";

import { CascaCarregando } from "@/components/common/CascaCarregando";
import { ChatWorkspace } from "@/features/chat";

export const metadata: Metadata = {
  title: "Chat de Regras RPG",
  description:
    "Converse sobre regras e criação de personagens com base no Dungeons & Dragons SRD 5.2.1.",
};

export default function ChatPage() {
  return (
    <Suspense fallback={<CascaCarregando />}>
      <ChatWorkspace />
    </Suspense>
  );
}
