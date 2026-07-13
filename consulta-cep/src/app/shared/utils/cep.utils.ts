export function normalizeCep(value: string): string {
  return value.replace(/\D/g, '');
}

export function isCepValid(value: string): boolean {
  return normalizeCep(value).length === 8;
}
