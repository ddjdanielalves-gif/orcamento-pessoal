import { useEffect, useMemo, useState } from 'react';
import { Estado } from './types';
import { carregar, salvar, estadoVazio, limpar } from './lib/storage';
import { calcularAno, descobrirMesInicio } from './lib/calc';
import { Cadastros } from './components/Cadastros';
import { Resumo } from './components/Resumo';
import { Grafico } from './components/Grafico';
import { TabelaMeses } from './components/TabelaMeses';
import { Backup } from './components/Backup';
import { Simulador } from './components/Simulador';
import './App.css';

type Aba = 'resumo' | 'cadastros' | 'dados';

const MESES_CURTOS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => carregar());
  const [aba, setAba] = useState<Aba>('resumo');

  useEffect(() => {
    salvar(estado);
  }, [estado]);

  const meses = useMemo(() => calcularAno(estado), [estado]);

  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtualTexto = `${MESES_CURTOS[hoje.getMonth()]}/${anoAtual}`;
  const inicio = descobrirMesInicio(estado);

  function mudarAno(delta: number) {
    setEstado((prev) => {
      const base = prev.mesInicio ?? inicio;
      const [y, m] = base.split('-').map(Number);
      const novoAno = y + delta;
      return {
        ...prev,
        ano: novoAno,
        mesInicio: `${novoAno}-${String(m).padStart(2, '0')}`,
      };
    });
  }

  function irParaAnoAtual() {
    setEstado((prev) => ({
      ...prev,
      ano: anoAtual,
      mesInicio: `${anoAtual}-${String(hoje.getMonth() + 1).padStart(2, '0')}`,
    }));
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

  const anoExibido = estado.mesInicio
    ? Number(estado.mesInicio.split('-')[0])
    : Number(inicio.split('-')[0]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Orçamento Pessoal</h1>
        <div className="header-right">
          <span className="hoje-badge" title="Mês/ano atual do dispositivo">
            Hoje: {mesAtualTexto}
          </span>
          <div className="ano-seletor">
            <button
              className="ano-btn"
              onClick={() => mudarAno(-1)}
              aria-label="Ano anterior"
            >
              ◀
            </button>
            <span className="ano-badge">Ano {anoExibido}</span>
            <button
              className="ano-btn"
              onClick={() => mudarAno(1)}
              aria-label="Próximo ano"
            >
              ▶
            </button>
          </div>
          {anoExibido !== anoAtual && (
            <button
              className="ano-btn ano-hoje"
              onClick={irParaAnoAtual}
              title="Voltar para o mês/ano atual"
            >
              Hoje
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {aba === 'resumo' && (
          <>
            {!temDados && (
              <div className="welcome">
                <h2>Comece aqui</h2>
                <p>
                  Sua aplicação está vazia. Cadastre recebimentos, custos e
                  dívidas para começar o orçamento.
                </p>
              </div>
            )}
            {temDados && (
              <>
                <Resumo meses={meses} />
                <Grafico meses={meses} />
                <Simulador estado={estado} />
                <h2 className="section-title">Mês a mês</h2>
                <TabelaMeses meses={meses} />
              </>
            )}
          </>
        )}

        {aba === 'cadastros' && (
          <Cadastros estado={estado} setEstado={setEstado} />
        )}

        {aba === 'dados' && (
          <Backup
            estado={estado}
            setEstado={setEstado}
            onApagarTudo={apagarTudo}
          />
        )}
      </main>

      <nav className="app-nav">
        <button
          className={aba === 'resumo' ? 'active' : ''}
          onClick={() => setAba('resumo')}
        >
          📊 Resumo
        </button>
        <button
          className={aba === 'cadastros' ? 'active' : ''}
          onClick={() => setAba('cadastros')}
        >
          ✏️ Cadastros
        </button>
        <button
          className={aba === 'dados' ? 'active' : ''}
          onClick={() => setAba('dados')}
        >
          💾 Dados
        </button>
      </nav>
    </div>
  );
}