"use client";

import { useEffect, useState } from "react";

interface EditableNumberInputProps {
  initialValue: number;
  onCommit: (value: number) => void;
  min?: number;
  max?: number;
}

export function EditableNumberInput({
  initialValue,
  onCommit,
  min,
  max,
}: EditableNumberInputProps) {
  const [localValue, setLocalValue] = useState(String(initialValue ?? ""));

  useEffect(() => {
    setLocalValue(String(initialValue ?? ""));
  }, [initialValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;

    if (newValue === "") {
      setLocalValue("");
      onCommit(0);

      return;
    }
    let numVal = Number(newValue);

    if (max !== undefined && numVal > max) numVal = max;
    if (min !== undefined && numVal < min) numVal = min;
    setLocalValue(String(numVal));
    if (!isNaN(numVal)) onCommit(numVal);
  };

  return (
    <input
      className="w-24 rounded-lg border border-default-200 bg-card px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      max={max}
      min={min}
      type="number"
      value={localValue}
      onChange={handleChange}
      onClick={(e) => e.stopPropagation()}
      onFocus={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    />
  );
}
