"use client";

import { Input, InputProps } from "./Input";

import { Checkbox } from "@/components/atoms/checkbox";

export interface InputComCheckboxProps extends Omit<InputProps, "conteudoFim"> {
  checkboxLabel: string;
  checked: boolean;
  onCheckboxChange: (checked: boolean) => void;
}

export const InputComCheckbox = ({
  checked,
  onCheckboxChange,
  checkboxLabel,
  disabled,
  ...props
}: InputComCheckboxProps) => {
  return (
    <Input
      {...props}
      conteudoFim={
        <Checkbox
          checked={checked}
          label={checkboxLabel}
          onChange={onCheckboxChange}
        />
      }
      disabled={disabled || !checked}
      value={!checked ? "0" : props.value}
    />
  );
};
