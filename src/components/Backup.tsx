import { useRef } from 'react';
import { Estado } from '../types';
import { exportar, validarImportacao } from '../lib/storage';

export function Backup({
  estado,
  setEstado,
  onApagarTudo,
}: {
  estado: Estado;
  setEstado: (e: Estado) => void;
  onApagarTudo: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function baixar() {
    const json = exportar(estado);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orcamento-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const resultado = validarImportacao(String(reader.result));
        if (!resultado.ok || !resultado.estado) {
          alert(resultado.erro ?? 'Arquivo inválido.');
          return;
        }
        if (confirm('Substituir os dados atuais pelo backup importado?')) {
          setEstado(resultado.estado);
        }
      } catch (err) {
        alert('Arquivo inválido: ' + (err as Error).message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3>Backup dos dados</h3>
      </div>
      <p className="sub">
        Os dados ficam salvos apenas no seu navegador (localStorage).
      </p>
      <div className="backup-actions">
        <button className="btn" onClick={baixar}>⬇ Exportar JSON</button>
        <button className="btn" onClick={() => fileRef.current?.click()}>
          ⬆ Importar JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={importar}
        />
      </div>
      <button className="btn danger full" onClick={onApagarTudo}>
        🗑 Apagar tudo
      </button>
    </div>
  );
}