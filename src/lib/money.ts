// Trabalhamos sempre em centavos (inteiros). Nada de float.

export function brlToCents(input: string): number {
  if (!input) return 0;
  const clean = input
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const n = parseFloat(clean);
  if (isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function centsToBRL(cents: number): string {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const reais = Math.floor(abs / 100);
  const cent = abs % 100;
  const s = reais.toLocaleString('pt-BR') + ',' + String(cent).padStart(2, '0');
  return (neg ? '-R$ ' : 'R$ ') + s;
}

export function centsToInput(cents: number): string {
  const abs = Math.abs(cents);
  const reais = Math.floor(abs / 100);
  const cent = String(abs % 100).padStart(2, '0');
  return `${cents < 0 ? '-' : ''}${reais},${cent}`;
}