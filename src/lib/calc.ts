import { Estado, Divida, Compra } from '../types';

export type EventoDia = {
  dia: number;
  descricao: string;
  valor: number;
  tipo: 'recebimento' | 'custo' | 'divida' | 'compra';
};

export type NivelEndividamento = 'verde' | 'amarelo' | 'vermelho';

export type MesCalculado = {
  mes: string;
  saldoInicial: number;
  recebimentos: number;
  custosFixos: number;
  parcelas: number;
  compras: number;
  saldoFinal: number;
  eventos: EventoDia[];
  menorSaldoDia: number;
  alertaNegativo: boolean;
  endividamentoPct: number;
  nivelEndividamento: NivelEndividamento;
};

export function mesKey(ano: number, mes1a12: number): string {
  return `${ano}-${String(mes1a12).padStart(2, '0')}`;
}

export function mesesDoAno(ano: number): string[] {
  return Array.from({ length: 12 }, (_, i) => mesKey(ano, i + 1));
}

export function diffMeses(a: string, b: string): number {
  const [ya, ma] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  return (yb - ya) * 12 + (mb - ma);
}

export function somarMeses(base: string, delta: number): string {
  const [y, m] = base.split('-').map(Number);
  const total = y * 12 + (m - 1) + delta;
  const yy = Math.floor(total / 12);
  const mm = (total % 12) + 1;
  return mesKey(yy, mm);
}

/**
 * Descobre o mês de início considerando também compras e dívidas,
 * para não cortar parcelas cadastradas em meses anteriores.
 */
export function descobrirMesInicio(estado: Estado): string {
  const candidatos: string[] = [];

  if (estado.mesInicio) candidatos.push(estado.mesInicio);
  for (const d of estado.dividas) candidatos.push(d.mesPrimeira);
  for (const c of estado.compras) candidatos.push(c.mes);

  if (estado.recebimentos.length > 0 || estado.custosFixos.length > 0) {
    const hoje = new Date();
    candidatos.push(mesKey(hoje.getFullYear(), hoje.getMonth() + 1));
  }

  if (candidatos.length > 0) {
    candidatos.sort();
    return candidatos[0];
  }

  const hoje = new Date();
  return mesKey(hoje.getFullYear(), hoje.getMonth() + 1);
}

function dividaCaiNoMes(d: Divida, mes: string): boolean {
  const idx = diffMeses(d.mesPrimeira, mes);
  return idx >= 0 && idx < d.parcelasRestantes;
}

function compraEventosPorMes(c: Compra, mes: string): number {
  if (!c.parcelado) {
    return c.mes === mes ? -c.valorTotal : 0;
  }
  const idx = diffMeses(c.mes, mes);
  if (idx < 0 || idx >= c.numParcelas) return 0;
  const base = Math.floor(c.valorTotal / c.numParcelas);
  const resto = c.valorTotal - base * c.numParcelas;
  return -(base + (idx === c.numParcelas - 1 ? resto : 0));
}

export function calcularAno(estado: Estado): MesCalculado[] {
  const inicio = descobrirMesInicio(estado);
  const meses = Array.from({ length: 12 }, (_, i) => somarMeses(inicio, i));
  const resultado: MesCalculado[] = [];
  let saldoCorrente = estado.saldoInicial;

  for (const mes of meses) {
    const eventos: EventoDia[] = [];

    let totalRec = 0;
    for (const r of estado.recebimentos) {
      eventos.push({ dia: r.dia, descricao: r.nome, valor: r.valor, tipo: 'recebimento' });
      totalRec += r.valor;
    }

    let totalCustos = 0;
    for (const c of estado.custosFixos) {
      eventos.push({ dia: c.dia, descricao: c.nome, valor: -c.valor, tipo: 'custo' });
      totalCustos += c.valor;
    }

    let totalParcelas = 0;
    for (const d of estado.dividas) {
      if (dividaCaiNoMes(d, mes)) {
        eventos.push({
          dia: d.diaVencimento,
          descricao: `${d.descricao} (parcela)`,
          valor: -d.valorParcela,
          tipo: 'divida',
        });
        totalParcelas += d.valorParcela;
      }
    }

    let totalCompras = 0;
    for (const c of estado.compras) {
      const v = compraEventosPorMes(c, mes);
      if (v !== 0) {
        eventos.push({
          dia: c.diaVencimento,
          descricao: c.parcelado ? `${c.item} (parcela)` : c.item,
          valor: v,
          tipo: 'compra',
        });
        totalCompras += -v;
      }
    }

    const ordenados = [...eventos].sort((a, b) => {
      if (a.dia !== b.dia) return a.dia - b.dia;
      return b.valor - a.valor;
    });

    const dias = [...new Set(ordenados.map((e) => e.dia))].sort((a, b) => a - b);
    let saldoDia = saldoCorrente;
    let menor = Infinity;

    for (const dia of dias) {
      for (const ev of ordenados.filter((e) => e.dia === dia)) {
        saldoDia += ev.valor;
      }
      if (saldoDia < menor) menor = saldoDia;
    }
    if (dias.length === 0) menor = saldoCorrente;

    const saldoFinal =
      saldoCorrente + totalRec - totalCustos - totalParcelas - totalCompras;

    const comprometido = totalParcelas + totalCompras;
    const endividamentoPct =
      totalRec > 0 ? (comprometido / totalRec) * 100 : 0;

    const nivelEndividamento: NivelEndividamento =
      endividamentoPct <= 30 ? 'verde' :
      endividamentoPct <= 50 ? 'amarelo' : 'vermelho';

    resultado.push({
      mes,
      saldoInicial: saldoCorrente,
      recebimentos: totalRec,
      custosFixos: totalCustos,
      parcelas: totalParcelas,
      compras: totalCompras,
      saldoFinal,
      eventos: ordenados,
      menorSaldoDia: menor,
      alertaNegativo: menor < 0,
      endividamentoPct,
      nivelEndividamento,
    });

    saldoCorrente = saldoFinal;
  }

  return resultado;
}

export function simularCompra(estado: Estado, compra: Omit<Compra, 'id'>): MesCalculado[] {
  const estadoSimulado: Estado = {
    ...estado,
    compras: [...estado.compras, { ...compra, id: '__sim__' }],
  };
  return calcularAno(estadoSimulado);
}

export function impactoDivida(
  estado: Estado,
  novaDivida: Omit<Divida, 'id'>,
  qtdMeses = 12
): { mes: string; saldoAntes: number; saldoDepois: number; delta: number }[] {
  const comDivida: Estado = {
    ...estado,
    dividas: [...estado.dividas, { ...novaDivida, id: '__preview__' }],
  };
  const antes = calcularAno(estado);
  const depois = calcularAno(comDivida);

  const inicio = novaDivida.mesPrimeira;
  const mapaAntes = new Map(antes.map((m) => [m.mes, m.saldoFinal]));
  const mapaDepois = new Map(depois.map((m) => [m.mes, m.saldoFinal]));

  const [y, m] = inicio.split('-').map(Number);
  const lista: { mes: string; saldoAntes: number; saldoDepois: number; delta: number }[] = [];

  for (let i = 0; i < qtdMeses; i++) {
    const totalM = y * 12 + (m - 1) + i;
    const yy = Math.floor(totalM / 12);
    const mm = (totalM % 12) + 1;
    const key = mesKey(yy, mm);
    const a = mapaAntes.get(key);
    const d = mapaDepois.get(key);
    if (a === undefined && d === undefined) continue;
    lista.push({
      mes: key,
      saldoAntes: a ?? 0,
      saldoDepois: d ?? 0,
      delta: (d ?? 0) - (a ?? 0),
    });
  }
  return lista;
}