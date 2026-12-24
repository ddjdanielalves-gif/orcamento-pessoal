import { MesCalculado } from '../lib/calc';
import { centsToBRL } from '../lib/money';

export function Resumo({ meses }: { meses: MesCalculado[] }) {
  const saldoFinalAno = meses[meses.length - 1]?.saldoFinal ?? 0;
  const menorSaldo = meses.reduce(
    (min, m) => Math.min(min, m.menorSaldoDia),
    Infinity
  );
  const mesesNegativos = meses.filter((m) => m.alertaNegativo);

  return (
    <div className="resumo">
      <div className="stat-grid">
        <div className={`stat ${saldoFinalAno < 0 ? 'neg' : 'pos'}`}>
          <span className="stat-label">Saldo final do ano</span>
          <strong className="stat-value">{centsToBRL(saldoFinalAno)}</strong>
        </div>
        <div className={`stat ${menorSaldo < 0 ? 'neg' : 'pos'}`}>
          <span className="stat-label">Menor saldo dia a dia</span>
          <strong className="stat-value">{centsToBRL(menorSaldo === Infinity ? 0 : menorSaldo)}</strong>
        </div>
      </div>

      {mesesNegativos.length > 0 && (
        <div className="alert-box">
          <strong>⚠️ Atenção: saldo diário negativo em {mesesNegativos.length} mês(es)</strong>
          <ul>
            {mesesNegativos.map((m) => (
              <li key={m.mes}>
                {m.mes}: fica negativo ({centsToBRL(m.menorSaldoDia)}) mas fecha em {centsToBRL(m.saldoFinal)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mesesNegativos.length === 0 && (
        <div className="ok-box">✓ Nenhum saldo diário negativo no ano.</div>
      )}
    </div>
  );
}