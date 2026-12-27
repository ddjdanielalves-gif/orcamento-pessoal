export type Recebimento = {
  id: string;
  nome: string;
  valor: number; // centavos
  dia: number;   // 1..31
};

export type CustoFixo = {
  id: string;
  nome: string;
  valor: number; // centavos
  dia: number;   // dia de vencimento
};

export type Divida = {
  id: string;
  descricao: string;
  valorParcela: number;
  parcelasRestantes: number;
  mesPrimeira: string; // "YYYY-MM"
  diaVencimento: number;
};

export type Compra = {
  id: string;
  item: string;
  valorTotal: number;
  mes: string; // "YYYY-MM"
  parcelado: boolean;
  numParcelas: number;
  diaVencimento: number;
};

export type Estado = {
  saldoInicial: number;
  ano: number;
  mesInicio?: string;
  recebimentos: Recebimento[];
  custosFixos: CustoFixo[];
  dividas: Divida[];
  compras: Compra[];
};