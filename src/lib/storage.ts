import { Estado } from '../types';
import { mesKey } from './calc';

const CHAVE = 'orcamento-pessoal-estado';

export function estadoVazio(): Estado {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mesAtual = mesKey(ano, hoje.getMonth() + 1);

  return {
    saldoInicial: 0,
    ano,
    mesInicio: mesAtual,
    recebimentos: [],
    custosFixos: [],
    dividas: [],
    compras: [],
  };
}

export function carregar(): Estado {
  try {
    const raw = localStorage.getItem(CHAVE);
    if (!raw) return estadoVazio();
    const parsed = JSON.parse(raw) as Estado;
    return {
      ...estadoVazio(),
      ...parsed,
      recebimentos: parsed.recebimentos ?? [],
      custosFixos: parsed.custosFixos ?? [],
      dividas: parsed.dividas ?? [],
      compras: parsed.compras ?? [],
    };
  } catch {
    return estadoVazio();
  }
}

export function salvar(estado: Estado): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    // ignora
  }
}

export function limpar(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // ignora
  }
}

export function exportar(estado: Estado): string {
  return JSON.stringify(estado, null, 2);
}

export function importar(json: string): Estado {
  const parsed = JSON.parse(json) as Estado;
  return {
    ...estadoVazio(),
    ...parsed,
    recebimentos: parsed.recebimentos ?? [],
    custosFixos: parsed.custosFixos ?? [],
    dividas: parsed.dividas ?? [],
    compras: parsed.compras ?? [],
  };
}

export function validarImportacao(json: string): {
  ok: boolean;
  estado?: Estado;
  erro?: string;
} {
  try {
    const parsed = JSON.parse(json) as Partial<Estado>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, erro: 'Arquivo inválido.' };
    }
    if (typeof parsed.ano !== 'number') {
      return { ok: false, erro: 'Campo "ano" ausente ou inválido.' };
    }
    if (
      !Array.isArray(parsed.recebimentos) ||
      !Array.isArray(parsed.custosFixos) ||
      !Array.isArray(parsed.dividas) ||
      !Array.isArray(parsed.compras)
    ) {
      return { ok: false, erro: 'Listas de cadastros ausentes ou inválidas.' };
    }
    const estado: Estado = {
      ...estadoVazio(),
      ...parsed,
      saldoInicial: typeof parsed.saldoInicial === 'number' ? parsed.saldoInicial : 0,
      ano: parsed.ano,
      recebimentos: parsed.recebimentos,
      custosFixos: parsed.custosFixos,
      dividas: parsed.dividas,
      compras: parsed.compras,
    };
    return { ok: true, estado };
  } catch {
    return { ok: false, erro: 'Não foi possível ler o JSON.' };
  }
}