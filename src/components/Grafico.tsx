import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { MesCalculado } from '../lib/calc';

const nomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function Grafico({ meses }: { meses: MesCalculado[] }) {
  const data = meses.map((m, i) => ({
    nome: nomes[i],
    Custos: m.custosFixos / 100,
    Parcelas: m.parcelas / 100,
    Compras: m.compras / 100,
    Saldo: m.saldoFinal / 100,
  }));

  return (
    <div className="grafico">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="nome" fontSize={12} />
          <YAxis fontSize={12} tickFormatter={(v) => `${v}`} />
          <Tooltip
            formatter={(v: any, name: any) =>
              name === 'Saldo' ? [`${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, name] : [`${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, name]
            }
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={0} stroke="#64748b" />
          <Bar dataKey="Custos" fill="#ef4444" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Parcelas" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Compras" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Saldo" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <p className="grafico-legenda">Valores em R$ — custos, parcelas, compras e saldo final de cada mês</p>
    </div>
  );
}