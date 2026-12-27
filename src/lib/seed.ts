import { Estado } from '../types';
import { mesKey } from './calc';

export function estadoExemplo(): Estado {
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