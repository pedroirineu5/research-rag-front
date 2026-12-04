"use client";

import { useEffect, useId, useState } from "react";
import { Check, X } from "lucide-react";

interface ThemedSwitchProps {
  isSelected: boolean;
  onValueChange: (isSelected: boolean) => void;
}

export function ThemedSwitch({
  isSelected: initialIsSelected,
  onValueChange,
}: ThemedSwitchProps) {
  const [isSelected, setIsSelected] = useState(initialIsSelected);
  const id = useId();

  useEffect(() => {
    setIsSelected(initialIsSelected);
  }, [initialIsSelected]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSelected(e.target.checked);
    onValueChange(e.target.checked);
  };

  return (
    <label
      className="relative inline-flex cursor-pointer items-center"
      htmlFor={id}
    >
      <input
        checked={isSelected}
        className="sr-only peer"
        id={id}
        type="checkbox"
        onChange={handleChange}
      />
      {/* Track */}
      <div className="relative h-5 w-9 rounded-full bg-gray-600 transition-colors duration-200 peer-checked:bg-emerald-700">
        {/* Thumb */}
        <div
          className={`absolute left-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gray-400 shadow transition-all duration-200 peer-checked:bg-emerald-300 ${
            isSelected
              ? "translate-x-4 bg-primary"
              : "translate-x-0 bg-gray-400"
          }`}
        >
          {isSelected ? (
            <Check className="text-emerald-900" size={10} />
          ) : (
            <X className="text-gray-600" size={10} />
          )}
        </div>
      </div>
    </label>
  );
}
