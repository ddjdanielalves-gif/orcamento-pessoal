import { Estado } from '../types';
import { mesKey } from './calc';

export function estadoExemplo(): Estado {
  const ano = new Date().getFullYear();
  return {
    saldoInicial: 150000,
    ano,
    recebimentos: [
      { id: 'r1', nome: 'Salário', valor: 350000, dia: 5 },
      { id: 'r2', nome: 'Freelance', valor: 80000, dia: 20 },
    ],
    custosFixos: [
      { id: 'c1', nome: 'Aluguel', valor: 120000, dia: 10 },
      { id: 'c2', nome: 'Internet', valor: 12000, dia: 15 },
      { id: 'c3', nome: 'Energia', valor: 25000, dia: 18 },
      { id: 'c4', nome: 'Mercado', valor: 60000, dia: 25 },
    ],
    dividas: [
      {
        id: 'd1',
        descricao: 'Financiamento carro',
        valorParcela: 45000,
        parcelasRestantes: 12,
        mesPrimeira: mesKey(ano, 1),
        diaVencimento: 8,
      },
      {
        id: 'd2',
        descricao: 'Cartão de crédito',
        valorParcela: 20000,
        parcelasRestantes: 6,
        mesPrimeira: mesKey(ano, 3),
        diaVencimento: 12,
      },
    ],
    compras: [
      {
        id: 'co1',
        item: 'Geladeira',
        valorTotal: 240000,
        mes: mesKey(ano, 2),
        parcelado: true,
        numParcelas: 6,
        diaVencimento: 5,
      },
      {
        id: 'co2',
        item: 'Presente aniversário',
        valorTotal: 15000,
        mes: mesKey(ano, 7),
        parcelado: false,
        numParcelas: 1,
        diaVencimento: 14,
      },
    ],
  };
}