/**
 * Máscaras de entrada reutilizáveis (apenas formatação visual — a validação
 * continua no schema Zod / backend).
 */

/** Mantém só dígitos. */
export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/**
 * Formata CPF ou CNPJ conforme o usuário digita, detectando pelo tamanho:
 * até 11 dígitos → CPF (000.000.000-00); acima → CNPJ (00.000.000/0000-00).
 */
export function mascararCpfCnpj(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 14);

  if (digitos.length <= 11) {
    return digitos
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
  }

  return digitos
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3/$4")
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, "$1.$2.$3/$4-$5");
}

/** Formata CEP conforme o usuário digita (00000-000). */
export function mascararCep(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, "$1-$2");
}
