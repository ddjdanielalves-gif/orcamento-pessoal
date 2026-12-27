import { useState } from 'react';
import { MesCalculado } from '../lib/calc';
import { centsToBRL } from '../lib/money';
import { Modal } from './Modal';
import { TermometroEndividamento } from './TermometroEndividamento';

const nomes = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function nomeMes(mesKeyStr: string): string {
  const [ano, mes] = mesKeyStr.split('-').map(Number);
  return `${nomes[mes - 1]}/${ano}`;
}

export function TabelaMeses({ meses }: { meses: MesCalculado[] }) {
  const [detalhe, setDetalhe] = useState<MesCalculado | null>(null);

  return (
    <div className="tabela-container">
      <div className="tabela-header">
        <span>Mês</span>
        <span>Saldo final</span>
        <span></span>
      </div>

      {meses.map((m) => (
        <button
          key={m.mes}
          className={`tabela-row ${m.saldoFinal < 0 ? 'neg' : ''}`}
          onClick={() => setDetalhe(m)}
        >
          <span className="mes-nome">
            {nomeMes(m.mes)}
            {m.alertaNegativo && (
              <span className="badge-alert" title="Saldo diário negativo">
                ⚠
              </span>
            )}
          </span>
          <span className="mes-saldo">{centsToBRL(m.saldoFinal)}</span>
          <span className="mes-seta">›</span>
        </button>
      ))}

      {detalhe && (
        <Modal
          titulo={`Detalhes — ${detalhe.mes}`}
          onClose={() => setDetalhe(null)}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              margin: '8px 0 16px',
            }}
          >
            <TermometroEndividamento
              percentual={detalhe.endividamentoPct}
              nivel={detalhe.nivelEndividamento}
              titulo="Endividamento do mês"
            />
          </div>

          <div className="detalhe-grid">
            <div className="det-row">
              <span>Saldo inicial</span>
              <strong>{centsToBRL(detalhe.saldoInicial)}</strong>
            </div>
            <div className="det-row">
              <span>Recebimentos</span>
              <strong className="pos-text">
                {centsToBRL(detalhe.recebimentos)}
              </strong>
            </div>
            <div className="det-row">
              <span>Custos fixos</span>
              <strong className="neg-text">
                -{centsToBRL(detalhe.custosFixos)}
              </strong>
            </div>
            <div className="det-row">
              <span>Parcelas</span>
              <strong className="neg-text">
                -{centsToBRL(detalhe.parcelas)}
              </strong>
            </div>
            <div className="det-row">
              <span>Compras</span>
              <strong className="neg-text">
                -{centsToBRL(detalhe.compras)}
              </strong>
            </div>
            <div className="det-row total">
              <span>Saldo final</span>
              <strong>{centsToBRL(detalhe.saldoFinal)}</strong>
            </div>
          </div>

          {detalhe.alertaNegativo && (
            <div className="alert-box" style={{ marginTop: 12 }}>
              <strong>⚠️ Saldo diário negativo neste mês</strong>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                O caixa fica negativo em algum momento do mês (mínimo:{' '}
                {centsToBRL(detalhe.menorSaldoDia)}). Considere injetar recurso
                ou frear novas parcelas.
              </div>
            </div>
          )}

          <h4>Movimentação dia a dia</h4>
          <div className="eventos-list">
            {detalhe.eventos.length === 0 && (
              <p className="empty">Sem movimentação.</p>
            )}
            {detalhe.eventos.map((ev, idx) => (
              <div key={idx} className="evento-row">
                <span className="ev-dia">dia {ev.dia}</span>
                <span className="ev-desc">{ev.descricao}</span>
                <span className={ev.valor < 0 ? 'neg-text' : 'pos-text'}>
                  {centsToBRL(ev.valor)}
                </span>
              </div>
            ))}
          </div>

          <div className="det-row total">
            <span>Menor saldo do mês (dia a dia)</span>
            <strong
              className={detalhe.menorSaldoDia < 0 ? 'neg-text' : 'pos-text'}
            >
              {centsToBRL(detalhe.menorSaldoDia)}
            </strong>
          </div>
        </Modal>
      )}
    </div>
  );
}