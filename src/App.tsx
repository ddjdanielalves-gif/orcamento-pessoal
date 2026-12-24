import { useEffect, useMemo, useState } from 'react';
import { Estado } from './types';
import { carregar, salvar, estadoVazio, limpar } from './lib/storage';
import { estadoExemplo } from './lib/seed';
import { calcularAno } from './lib/calc';
import { Cadastros } from './components/Cadastros';
import { Resumo } from './components/Resumo';
import { Grafico } from './components/Grafico';
import { TabelaMeses } from './components/TabelaMeses';
import { Backup } from './components/Backup';
import './App.css';

type Aba = 'resumo' | 'cadastros' | 'dados';

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => carregar());
  const [aba, setAba] = useState<Aba>('resumo');

  useEffect(() => {
    salvar(estado);
  }, [estado]);

  const meses = useMemo(() => calcularAno(estado), [estado]);

  function carregarExemplo() {
    if (confirm('Substituir os dados atuais pelo exemplo?')) {
      setEstado(estadoExemplo());
    }
  }

  function apagarTudo() {
    if (confirm('Tem certeza? Todos os dados serão apagados permanentemente.')) {
      limpar();
      setEstado(estadoVazio());
    }
  }

  const temDados =
    estado.recebimentos.length > 0 ||
    estado.custosFixos.length > 0 ||
    estado.dividas.length > 0 ||
    estado.compras.length > 0;

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Orçamento Pessoal</h1>
        <span className="ano-badge">Ano {estado.ano}</span>
      </header>

      <main className="app-main">
        {aba === 'resumo' && (
          <>
            {!temDados && (
              <div className="welcome">
                <h2>Comece aqui</h2>
                <p>Sua aplicação está vazia. Cadastre recebimentos, custos e dívidas, ou carregue dados de exemplo para explorar.</p>
                <button className="btn" onClick={carregarExemplo}>Carregar exemplo</button>
              </div>
            )}
            {temDados && (
              <>
                <Resumo meses={meses} />
                <Grafico meses={meses} />
                <h2 className="section-title">Mês a mês</h2>
                <TabelaMeses meses={meses} />
              </>
            )}
          </>
        )}

        {aba === 'cadastros' && (
          <>
            <Cadastros estado={estado} setEstado={setEstado} />
            {!temDados && (
              <button className="btn full" onClick={carregarExemplo}>Carregar exemplo</button>
            )}
          </>
        )}

        {aba === 'dados' && (
          <>
            <Backup estado={estado} setEstado={setEstado} onApagarTudo={apagarTudo} />
            <button className="btn full" onClick={carregarExemplo}>Carregar exemplo</button>
          </>
        )}
      </main>

      <nav className="app-nav">
        <button className={aba === 'resumo' ? 'active' : ''} onClick={() => setAba('resumo')}>
          📊 Resumo
        </button>
        <button className={aba === 'cadastros' ? 'active' : ''} onClick={() => setAba('cadastros')}>
          ✏️ Cadastros
        </button>
        <button className={aba === 'dados' ? 'active' : ''} onClick={() => setAba('dados')}>
          💾 Dados
        </button>
      </nav>
    </div>
  );
}