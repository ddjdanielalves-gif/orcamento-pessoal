import { describe, it, expect } from 'vitest';
import { calcularAno, impactoDivida, mesKey } from './calc';
import { Estado } from '../types';

const base = (): Estado => ({
  saldoInicial: 0,
  ano: 2025,
  recebimentos: [],
  custosFixos: [],
  dividas: [],
  compras: [],
});

describe('Cálculo de saldo', () => {
  it('mês sem eventos mantém saldo', () => {
    const e: Estado = { ...base(), saldoInicial: 100000 };
    const r = calcularAno(e);
    expect(r[0].saldoFinal).toBe(100000);
    expect(r[11].saldoFinal).toBe(100000);
  });

  it('recebimento - custo fixo', () => {
    const e: Estado = {
      ...base(),
      saldoInicial: 50000,
      recebimentos: [{ id: '1', nome: 'Salário', valor: 300000, dia: 5 }],
      custosFixos: [{ id: '2', nome: 'Aluguel', valor: 120000, dia: 10 }],
    };
    const r = calcularAno(e);
    expect(r[0].saldoFinal).toBe(50000 + 300000 - 120000);
    // saldo passa para o mês seguinte
    expect(r[1].saldoInicial).toBe(r[0].saldoFinal);
  });

  it('parcela quitada deixa de ser cobrada', () => {
    const e: Estado = {
      ...base(),
      saldoInicial: 0,
      recebimentos: [{ id: '1', nome: 'Salário', valor: 100000, dia: 1 }],
      dividas: [
        {
          id: 'd1',
          descricao: 'Carro',
          valorParcela: 50000,
          parcelasRestantes: 2,
          mesPrimeira: mesKey(2025, 3),
          diaVencimento: 10,
        },
      ],
    };
    const r = calcularAno(e);
    // Março e Abril têm parcela; Maio em diante não
    expect(r[2].parcelas).toBe(50000); // março
    expect(r[3].parcelas).toBe(50000); // abril
    expect(r[4].parcelas).toBe(0);     // maio
    expect(r[2].saldoFinal).toBe(50000); // 100k - 50k
    expect(r[3].saldoFinal).toBe(100000); // 50k + 100k - 50k
    expect(r[4].saldoFinal).toBe(200000); // soma +100k
  });

  it('dívida que começa em mês futuro não é cobrada antes', () => {
    const e: Estado = {
      ...base(),
      recebimentos: [{ id: '1', nome: 'Salário', valor: 100000, dia: 1 }],
      dividas: [
        {
          id: 'd1',
          descricao: 'Notebook',
          valorParcela: 20000,
          parcelasRestantes: 3,
          mesPrimeira: mesKey(2025, 6),
          diaVencimento: 15,
        },
      ],
    };
    const r = calcularAno(e);
    expect(r[4].parcelas).toBe(0); // maio
    expect(r[5].parcelas).toBe(20000); // junho
    expect(r[7].parcelas).toBe(20000); // agosto
    expect(r[8].parcelas).toBe(0); // setembro
  });

  it('alerta de saldo diário negativo mesmo com mês positivo', () => {
    const e: Estado = {
      ...base(),
      saldoInicial: 0,
      recebimentos: [{ id: '1', nome: 'Salário', valor: 100000, dia: 25 }],
      custosFixos: [{ id: '2', nome: 'Aluguel', valor: 50000, dia: 5 }],
    };
    const r = calcularAno(e);
    // Dia 5: -50.000 (negativo), dia 25: +100.000 (fecha +50.000)
    expect(r[0].alertaNegativo).toBe(true);
    expect(r[0].saldoFinal).toBeGreaterThan(0);
    expect(r[0].menorSaldoDia).toBe(-50000);
  });

  it('compra à vista', () => {
    const e: Estado = {
      ...base(),
      saldoInicial: 100000,
      compras: [
        {
          id: 'c1',
          item: 'TV',
          valorTotal: 80000,
          mes: mesKey(2025, 1),
          parcelado: false,
          numParcelas: 1,
          diaVencimento: 20,
        },
      ],
    };
    const r = calcularAno(e);
    expect(r[0].compras).toBe(80000);
    expect(r[0].saldoFinal).toBe(20000);
    expect(r[1].compras).toBe(0);
  });

  it('compra parcelada divide valor e ajusta centavos', () => {
    const e: Estado = {
      ...base(),
      saldoInicial: 100000,
      compras: [
        {
          id: 'c1',
          item: 'Sofá',
          valorTotal: 100001, // 3 parcelas: 33333 + 33333 + 33334
          mes: mesKey(2025, 1),
          parcelado: true,
          numParcelas: 3,
          diaVencimento: 10,
        },
      ],
    };
    const r = calcularAno(e);
    expect(r[0].compras).toBe(33333);
    expect(r[1].compras).toBe(33333);
    expect(r[2].compras).toBe(33334);
    expect(r[3].compras).toBe(0);
    // soma das parcelas = valor total
    expect(r[0].compras + r[1].compras + r[2].compras).toBe(100001);
  });
});

describe('Impacto de nova dívida', () => {
  it('mostra delta negativo nos meses com parcela', () => {
    const e: Estado = {
      ...base(),
      recebimentos: [{ id: '1', nome: 'Salário', valor: 100000, dia: 1 }],
    };
    const imp = impactoDivida(
      e,
      {
        descricao: 'Teste',
        valorParcela: 10000,
        parcelasRestantes: 3,
        mesPrimeira: mesKey(2025, 2),
        diaVencimento: 5,
      },
      5
    );
    expect(imp[0].delta).toBe(0);   // janeiro
    expect(imp[1].delta).toBe(-10000); // fevereiro
    expect(imp[2].delta).toBe(-10000); // março
    expect(imp[3].delta).toBe(-10000); // abril
    expect(imp[4].delta).toBe(0);   // maio
  });
});