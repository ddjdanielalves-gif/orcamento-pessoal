import { useMemo, useState } from 'react';
import { Estado } from '../types';
import { calcularAno, simularCompra } from '../lib/calc';
import { centsToBRL } from '../lib/money';
import { TermometroEndividamento } from './TermometroEndividamento';

export function Simulador({ estado }: { estado: Estado }) {
  const hoje = new Date();
  const mesAtual = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;

  const [valor, setValor] = useState('');
  const [parcelas, setParcelas] = useState('1');
  const [mes, setMes] = useState(mesAtual);

  const valorCent = Math.round(Number(valor || 0) * 100);
  const numParcelas = Math.max(1, Number(parcelas || 1));

  const simulado = useMemo(() => {
    if (valorCent <= 0) return null;
    return simularCompra(estado, {
      item: 'Simulação',
      valorTotal: valorCent,
      mes,
      parcelado: numParcelas > 1,
      numParcelas,
      diaVencimento: 5,
    });
  }, [estado, valorCent, numParcelas, mes]);

  const base = useMemo(() => calcularAno(estado), [estado]);

  return (
    <div className="card">
      <div className="card-header"><h3>🧪 Simulador de nova compra</h3></div>
      <div className="field"><span>Valor total (R$)</span><input type="number" step="0.01" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Ex.: 1200,00" /></div>
      <div className="field"><span>Número de parcelas</span><input type="number" min="1" value={parcelas} onChange={(e) => setParcelas(e.target.value)} /></div>
      <div className="field"><span>Mês da 1ª parcela</span><input type="month" value={mes} onChange={(e) => setMes(e.target.value)} /></div>

      {simulado && (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0 16px' }}>
            <TermometroEndividamento
              percentual={simulado[0]?.endividamentoPct ?? 0}
              nivel={simulado[0]?.nivelEndividamento ?? 'verde'}
              titulo="Impacto no próximo mês"
            />
          </div>
          <div className="preview-list">
            {simulado.slice(0, 12).map((m, idx) => {
              const original = base[idx];
              const delta = original ? m.saldoFinal - original.saldoFinal : 0;
              return (
                <div key={m.mes} className={`preview-row ${delta < 0 ? 'neg' : ''}`}>
                  <span>{m.mes}</span>
                  <span>Saldo: {centsToBRL(m.saldoFinal)}</span>
                  <span>{original ? `${delta >= 0 ? '+' : ''}${centsToBRL(delta)}` : 'novo mês'}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}