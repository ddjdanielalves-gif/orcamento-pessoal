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
  Cell,
} from 'recharts';
import { MesCalculado, NivelEndividamento } from '../lib/calc';
import { TermometroEndividamento } from './TermometroEndividamento';

const nomes = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

function rotuloMes(mesKeyStr: string): string {
  const [ano, mes] = mesKeyStr.split('-').map(Number);
  return `${nomes[mes - 1]}/${String(ano).slice(2)}`;
}

function formatarBRL(v: number): string {
  return v.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function TooltipMes({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,.1)',
        fontSize: 12,
      }}
    >
      <strong>{d.nome}</strong>
      <div style={{ color: '#0ea5e9' }}>
        Entradas: {formatarBRL(d.Entradas)}
      </div>
      <div style={{ color: '#ef4444' }}>
        Custos: {formatarBRL(d.Custos)}
      </div>
      <div style={{ color: '#f59e0b' }}>
        Parcelas: {formatarBRL(d.Parcelas)}
      </div>
      <div style={{ color: '#8b5cf6' }}>
        Compras: {formatarBRL(d.Compras)}
      </div>
      <div
        style={{
          color: d.Saldo < 0 ? '#111827' : '#10b981',
          fontWeight: 700,
        }}
      >
        Saldo: {formatarBRL(d.Saldo)}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: 6,
        }}
      >
        <div
          style={{
            transform: 'scale(0.6)',
            transformOrigin: 'center top',
            height: 115,
          }}
        >
          <TermometroEndividamento
            percentual={d.endividamentoPct}
            nivel={d.nivelEndividamento as NivelEndividamento}
            titulo="Endividamento do mês"
          />
        </div>
      </div>
    </div>
  );
}

export function Grafico({ meses }: { meses: MesCalculado[] }) {
  const data = meses.map((m) => ({
    nome: rotuloMes(m.mes),
    Entradas: m.recebimentos / 100,
    Custos: m.custosFixos / 100,
    Parcelas: m.parcelas / 100,
    Compras: m.compras / 100,
    Saldo: m.saldoFinal / 100,
    endividamentoPct: m.endividamentoPct,
    nivelEndividamento: m.nivelEndividamento,
  }));

  return (
    <div className="grafico">
      <ResponsiveContainer width="100%" height={340}>
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="nome"
            fontSize={11}
            interval={0}
            angle={-25}
            textAnchor="end"
            height={50}
          />
          <YAxis fontSize={12} />
          <Tooltip content={<TooltipMes />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={0} stroke="#64748b" />

          <Bar dataKey="Entradas" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Custos" fill="#ef4444" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Parcelas" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Compras" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Saldo" radius={[4, 4, 0, 0]}>
            {data.map((d, idx) => (
              <Cell key={idx} fill={d.Saldo < 0 ? '#111827' : '#10b981'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="grafico-legenda">
        Valores em R$ — entradas, custos, parcelas, compras e saldo final (preto
        = saldo negativo)
      </p>
    </div>
  );
}