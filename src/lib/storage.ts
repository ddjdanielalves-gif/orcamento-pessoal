import { Estado } from '../types';

const KEY = 'orcamento-pessoal-v1';

export function estadoVazio(): Estado {
  return {
    saldoInicial: 0,
    ano: new Date().getFullYear(),
    recebimentos: [],
    custosFixos: [],
    dividas: [],
    compras: [],
  };
}

export function carregar(): Estado {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return estadoVazio();
    const parsed = JSON.parse(raw) as Estado;
    // sanitização básica
    return {
      saldoInicial: Number(parsed.saldoInicial) || 0,
      ano: Number(parsed.ano) || new Date().getFullYear(),
      recebimentos: Array.isArray(parsed.recebimentos) ? parsed.recebimentos : [],
      custosFixos: Array.isArray(parsed.custosFixos) ? parsed.custosFixos : [],
      dividas: Array.isArray(parsed.dividas) ? parsed.dividas : [],
      compras: Array.isArray(parsed.compras) ? parsed.compras : [],
    };
  } catch {
    return estadoVazio();
  }
}

export function salvar(e: Estado): void {
  localStorage.setItem(KEY, JSON.stringify(e));
}

export function exportar(e: Estado): string {
  return JSON.stringify(e, null, 2);
}

export function validarImportacao(texto: string): Estado {
  const p = JSON.parse(texto);
  if (typeof p !== 'object' || p === null) throw new Error('JSON inválido');
  const e: Estado = {
    saldoInicial: Number(p.saldoInicial) || 0,
    ano: Number(p.ano) || new Date().getFullYear(),
    recebimentos: Array.isArray(p.recebimentos) ? p.recebimentos : [],
    custosFixos: Array.isArray(p.custosFixos) ? p.custosFixos : [],
    dividas: Array.isArray(p.dividas) ? p.dividas : [],
    compras: Array.isArray(p.compras) ? p.compras : [],
  };
  return e;
}

export function limpar(): void {
  localStorage.removeItem(KEY);
}