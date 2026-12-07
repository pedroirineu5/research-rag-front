"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SistemaPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/sistema/chat");
  }, [router]);

  return null;
}
