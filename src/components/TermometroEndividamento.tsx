import { NivelEndividamento } from '../lib/calc';

type Props = {
  percentual: number;
  nivel: NivelEndividamento;
  titulo?: string;
};

export function TermometroEndividamento({
  percentual,
  nivel,
  titulo = 'Endividamento',
}: Props) {
  const pct = Math.max(0, Math.min(percentual, 100));
  const angulo = -135 + (pct / 100) * 270;

  const cor =
    nivel === 'verde'
      ? '#22c55e'
      : nivel === 'amarelo'
      ? '#eab308'
      : '#ef4444';

  const label =
    nivel === 'verde'
      ? 'Saudável'
      : nivel === 'amarelo'
      ? 'Limítrofe'
      : 'Crítico';

  return (
    <div className="termometro-wrap">
      <div
        className="termometro"
        role="img"
        aria-label={`${titulo}: ${percentual.toFixed(0)}% (${label})`}
      >
        <div
          className="termometro-anel"
          style={{
            background: `conic-gradient(
              from 225deg,
              #22c55e 0deg 81deg,
              #eab308 81deg 135deg,
              #ef4444 135deg 270deg,
              transparent 270deg 360deg
            )`,
          }}
        />
        <div
          className="termometro-ponteiro"
          style={{
            transform: `translate(-50%, -100%) rotate(${angulo}deg)`,
          }}
        />
        <div className="termometro-centro">
          <span className="termometro-pct" style={{ color: cor }}>
            {percentual.toFixed(0)}%
          </span>
          <span className="termometro-label" style={{ color: cor }}>
            {label}
          </span>
        </div>
      </div>
      <div className="termometro-titulo">{titulo}</div>
    </div>
  );
}