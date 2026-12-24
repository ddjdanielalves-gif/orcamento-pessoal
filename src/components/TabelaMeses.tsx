import { useState } from 'react';
import { MesCalculado } from '../lib/calc';
import { centsToBRL } from '../lib/money';
import { Modal } from './Modal';

const nomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export function TabelaMeses({ meses }: { meses: MesCalculado[] }) {
  const [detalhe, setDetalhe] = useState<MesCalculado | null>(null);

  return (
    <div className="tabela-container">
      <div className="tabela-header">
        <span>Mês</span>
        <span>Saldo final</span>
        <span></span>
      </div>
      {meses.map((m, i) => (
        <button
          key={m.mes}
          className={`tabela-row ${m.saldoFinal < 0 ? 'neg' : ''}`}
          onClick={() => setDetalhe(m)}
        >
          <span className="mes-nome">
            {nomes[i]}
            {m.alertaNegativo && <span className="badge-alert" title="Saldo diário negativo">⚠</span>}
          </span>
          <span className="mes-saldo">{centsToBRL(m.saldoFinal)}</span>
          <span className="mes-seta">›</span>
        </button>
      ))}

      {detalhe && (
        <Modal titulo={`Detalhes — ${detalhe.mes}`} onClose={() => setDetalhe(null)}>
          <div className="detalhe-grid">
            <div className="det-row"><span>Saldo inicial</span><strong>{centsToBRL(detalhe.saldoInicial)}</strong></div>
            <div className="det-row"><span>Recebimentos</span><strong className="pos-text">{centsToBRL(detalhe.recebimentos)}</strong></div>
            <div className="det-row"><span>Custos fixos</span><strong className="neg-text">-{centsToBRL(detalhe.custosFixos)}</strong></div>
            <div className="det-row"><span>Parcelas</span><strong className="neg-text">-{centsToBRL(detalhe.parcelas)}</strong></div>
            <div className="det-row"><span>Compras</span><strong className="neg-text">-{centsToBRL(detalhe.compras)}</strong></div>
            <div className="det-row total"><span>Saldo final</span><strong>{centsToBRL(detalhe.saldoFinal)}</strong></div>
          </div>

          <h4>Movimentação dia a dia</h4>
          <div className="eventos-list">
            {detalhe.eventos.length === 0 && <p className="empty">Sem movimentação.</p>}
            {detalhe.eventos.map((ev, idx) => (
              <div key={idx} className="evento-row">
                <span className="ev-dia">dia {ev.dia}</span>
                <span className="ev-desc">{ev.descricao}</span>
                <span className={ev.valor < 0 ? 'neg-text' : 'pos-text'}>{centsToBRL(ev.valor)}</span>
              </div>
            ))}
          </div>

          <div className="det-row total">
            <span>Menor saldo do mês (dia a dia)</span>
            <strong className={detalhe.menorSaldoDia < 0 ? 'neg-text' : 'pos-text'}>
              {centsToBRL(detalhe.menorSaldoDia)}
            </strong>
          </div>
        </Modal>
      )}
    </div>
  );
}