import { Estado, Divida, Compra } from '../types';

export type EventoDia = {
  dia: number;
  descricao: string;
  valor: number; // centavos (positivo = entrada, negativo = saída)
  tipo: 'recebimento' | 'custo' | 'divida' | 'compra';
};

export type MesCalculado = {
  mes: string; // "YYYY-MM"
  saldoInicial: number;
  recebimentos: number;
  custosFixos: number;
  parcelas: number;
  compras: number;
  saldoFinal: number;
  eventos: EventoDia[];
  menorSaldoDia: number; // menor saldo acumulado dia a dia
  alertaNegativo: boolean;
};

export function mesKey(ano: number, mes1a12: number): string {
  return `${ano}-${String(mes1a12).padStart(2, '0')}`;
}

export function mesesDoAno(ano: number): string[] {
  return Array.from({ length: 12 }, (_, i) => mesKey(ano, i + 1));
}

function diffMeses(a: string, b: string): number {
  const [ya, ma] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  return (yb - ya) * 12 + (mb - ma);
}

// Retorna quantas parcelas da dívida caem no mês informado (0 ou 1)
function dividaCaiNoMes(d: Divida, mes: string): boolean {
  const idx = diffMeses(d.mesPrimeira, mes);
  return idx >= 0 && idx < d.parcelasRestantes;
}

// Expande compras em eventos por mês
function compraEventosPorMes(c: Compra, mes: string): number {
  if (!c.parcelado) {
    return c.mes === mes ? -c.valorTotal : 0;
  }
  const idx = diffMeses(c.mes, mes);
  if (idx < 0 || idx >= c.numParcelas) return 0;
  // Divide em centavos com ajuste na última parcela
  const base = Math.floor(c.valorTotal / c.numParcelas);
  const resto = c.valorTotal - base * c.numParcelas;
  return -(base + (idx === c.numParcelas - 1 ? resto : 0));
}

export function calcularAno(estado: Estado): MesCalculado[] {
  const meses = mesesDoAno(estado.ano);
  const resultado: MesCalculado[] = [];
  let saldoCorrente = estado.saldoInicial;

  for (const mes of meses) {
    const eventos: EventoDia[] = [];

    let totalRec = 0;
    for (const r of estado.recebimentos) {
      eventos.push({
        dia: r.dia,
        descricao: r.nome,
        valor: r.valor,
        tipo: 'recebimento',
      });
      totalRec += r.valor;
    }

    let totalCustos = 0;
    for (const c of estado.custosFixos) {
      eventos.push({
        dia: c.dia,
        descricao: c.nome,
        valor: -c.valor,
        tipo: 'custo',
      });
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

    // Ordena eventos por dia (empate: entradas antes de saídas para minimizar saldo negativo artificial)
    const ordenados = [...eventos].sort((a, b) => {
      if (a.dia !== b.dia) return a.dia - b.dia;
      return b.valor - a.valor;
    });

    // Saldo dia a dia
    let saldoDia = saldoCorrente;
    let menor = saldoDia;
    for (const ev of ordenados) {
      saldoDia += ev.valor;
      if (saldoDia < menor) menor = saldoDia;
    }

    const saldoFinal =
      saldoCorrente + totalRec - totalCustos - totalParcelas - totalCompras;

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
    });

    saldoCorrente = saldoFinal;
  }

  return resultado;
}

// Impacto de uma nova dívida nos próximos meses (para preview antes de salvar)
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
    const totalM = (y * 12 + (m - 1)) + i;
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