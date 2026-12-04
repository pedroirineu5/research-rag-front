"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Switch } from "@heroui/react";
import { Sun, Moon, Calendar } from "lucide-react";

export const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);
  const [currentDate, setCurrentDate] = useState("");

  // Garante que o componente só seja renderizado no cliente para evitar hydration mismatch.
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Formata a data uma vez que o componente é montado.
  useEffect(() => {
    const date = new Date();
    const options: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
    };
    // Formata a data para "10 de Setembro, 2025"
    const formattedDate = new Intl.DateTimeFormat("pt-BR", options)
      .format(date)
      .replace(" de ", " de ");

    setCurrentDate(formattedDate);
  }, []);

  if (!isMounted) {
    // Renderiza um placeholder ou nada enquanto o tema está sendo determinado.
    return (
      <div className="flex items-center gap-4 h-[40px]">
        <div className="w-[60px] h-[32px] bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
        <div className="w-[140px] h-[20px] bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
        <div className="w-[36px] h-[36px] bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
      </div>
    );
  }

  const isLightMode = theme === "light";

  return (
    <div className="flex items-center gap-4">
      <Switch
        classNames={{
          wrapper:
            "group-data-[selected=true]:bg-primary group-data-[selected=true]:text-white bg-white text-primary",
          thumb:
            "w-6 h-6 bg-primary text-white group-data-[selected=true]:bg-white group-data-[selected=true]:text-primary",
          startContent: "text-white",
          endContent: "text-primary",
        }}
        color="success"
        endContent={<Moon />}
        isSelected={isLightMode}
        size="lg"
        startContent={<Sun />}
        onValueChange={() => setTheme(isLightMode ? "dark" : "light")}
      />
      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
        {currentDate}
      </span>
      <div className="flex items-center justify-center p-2 bg-primary rounded-full dark:bg-white">
        <Calendar className="w-5 h-5 text-white dark:text-primary" />
      </div>
    </div>
  );
};
