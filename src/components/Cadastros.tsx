import { useState } from 'react';
import { Estado, Recebimento, CustoFixo, Divida, Compra } from '../types';
import { brlToCents, centsToInput, centsToBRL } from '../lib/money';
import { Modal } from './Modal';
import { impactoDivida, mesKey } from '../lib/calc';

const uid = () => Math.random().toString(36).slice(2, 10);

function CampoNum({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Campo({ label, value, onChange, type = 'text', placeholder }: any) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

// ---------- Recebimentos ----------
function SecaoRecebimentos({
  estado,
  setEstado,
}: {
  estado: Estado;
  setEstado: (e: Estado) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState<Recebimento | null>(null);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [dia, setDia] = useState('5');

  function abrirNovo() {
    setEditando(null);
    setNome('');
    setValor('');
    setDia('5');
    setAberto(true);
  }
  function abrirEdicao(r: Recebimento) {
    setEditando(r);
    setNome(r.nome);
    setValor(centsToInput(r.valor));
    setDia(String(r.dia));
    setAberto(true);
  }
  function salvar() {
    const v = brlToCents(valor);
    const d = Math.min(31, Math.max(1, parseInt(dia) || 1));
    if (!nome.trim() || v <= 0) return;
    if (editando) {
      setEstado({
        ...estado,
        recebimentos: estado.recebimentos.map((x) =>
          x.id === editando.id ? { ...x, nome, valor: v, dia: d } : x
        ),
      });
    } else {
      setEstado({
        ...estado,
        recebimentos: [...estado.recebimentos, { id: uid(), nome, valor: v, dia: d }],
      });
    }
    setAberto(false);
  }
  function excluir(id: string) {
    if (!confirm('Excluir este recebimento?')) return;
    setEstado({ ...estado, recebimentos: estado.recebimentos.filter((x) => x.id !== id) });
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3>Recebimentos</h3>
        <button className="btn" onClick={abrirNovo}>+ Novo</button>
      </div>
      {estado.recebimentos.length === 0 && <p className="empty">Nenhum recebimento cadastrado.</p>}
      <ul className="list">
        {estado.recebimentos.map((r) => (
          <li key={r.id}>
            <div>
              <strong>{r.nome}</strong>
              <span className="sub">{centsToBRL(r.valor)} · dia {r.dia}</span>
            </div>
            <div className="actions">
              <button className="btn-icon" onClick={() => abrirEdicao(r)}>✎</button>
              <button className="btn-icon danger" onClick={() => excluir(r.id)}>🗑</button>
            </div>
          </li>
        ))}
      </ul>

      {aberto && (
        <Modal titulo={editando ? 'Editar recebimento' : 'Novo recebimento'} onClose={() => setAberto(false)}>
          <Campo label="Nome" value={nome} onChange={setNome} placeholder="Ex: Salário" />
          <CampoNum label="Valor (R$)" value={valor} onChange={setValor} />
          <Campo label="Dia do mês" type="number" value={dia} onChange={setDia} />
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setAberto(false)}>Cancelar</button>
            <button className="btn" onClick={salvar}>Salvar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------- Custos fixos ----------
function SecaoCustos({
  estado,
  setEstado,
}: {
  estado: Estado;
  setEstado: (e: Estado) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState<CustoFixo | null>(null);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [dia, setDia] = useState('10');

  function abrirNovo() {
    setEditando(null);
    setNome('');
    setValor('');
    setDia('10');
    setAberto(true);
  }
  function abrirEdicao(c: CustoFixo) {
    setEditando(c);
    setNome(c.nome);
    setValor(centsToInput(c.valor));
    setDia(String(c.dia));
    setAberto(true);
  }
  function salvar() {
    const v = brlToCents(valor);
    const d = Math.min(31, Math.max(1, parseInt(dia) || 1));
    if (!nome.trim() || v <= 0) return;
    if (editando) {
      setEstado({
        ...estado,
        custosFixos: estado.custosFixos.map((x) =>
          x.id === editando.id ? { ...x, nome, valor: v, dia: d } : x
        ),
      });
    } else {
      setEstado({
        ...estado,
        custosFixos: [...estado.custosFixos, { id: uid(), nome, valor: v, dia: d }],
      });
    }
    setAberto(false);
  }
  function excluir(id: string) {
    if (!confirm('Excluir este custo?')) return;
    setEstado({ ...estado, custosFixos: estado.custosFixos.filter((x) => x.id !== id) });
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3>Custos fixos</h3>
        <button className="btn" onClick={abrirNovo}>+ Novo</button>
      </div>
      {estado.custosFixos.length === 0 && <p className="empty">Nenhum custo cadastrado.</p>}
      <ul className="list">
        {estado.custosFixos.map((c) => (
          <li key={c.id}>
            <div>
              <strong>{c.nome}</strong>
              <span className="sub">{centsToBRL(c.valor)} · vence dia {c.dia}</span>
            </div>
            <div className="actions">
              <button className="btn-icon" onClick={() => abrirEdicao(c)}>✎</button>
              <button className="btn-icon danger" onClick={() => excluir(c.id)}>🗑</button>
            </div>
          </li>
        ))}
      </ul>

      {aberto && (
        <Modal titulo={editando ? 'Editar custo' : 'Novo custo fixo'} onClose={() => setAberto(false)}>
          <Campo label="Nome" value={nome} onChange={setNome} placeholder="Ex: Aluguel" />
          <CampoNum label="Valor (R$)" value={valor} onChange={setValor} />
          <Campo label="Dia de vencimento" type="number" value={dia} onChange={setDia} />
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setAberto(false)}>Cancelar</button>
            <button className="btn" onClick={salvar}>Salvar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------- Dívidas ----------
function SecaoDividas({
  estado,
  setEstado,
}: {
  estado: Estado;
  setEstado: (e: Estado) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState<Divida | null>(null);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [parcelas, setParcelas] = useState('12');
  const [mesPrimeira, setMesPrimeira] = useState(mesKey(estado.ano, new Date().getMonth() + 1));
  const [dia, setDia] = useState('10');
  const [preview, setPreview] = useState<ReturnType<typeof impactoDivida> | null>(null);

  function abrirNovo() {
    setEditando(null);
    setDescricao('');
    setValor('');
    setParcelas('12');
    setMesPrimeira(mesKey(estado.ano, new Date().getMonth() + 1));
    setDia('10');
    setPreview(null);
    setAberto(true);
  }
  function abrirEdicao(d: Divida) {
    setEditando(d);
    setDescricao(d.descricao);
    setValor(centsToInput(d.valorParcela));
    setParcelas(String(d.parcelasRestantes));
    setMesPrimeira(d.mesPrimeira);
    setDia(String(d.diaVencimento));
    setPreview(null);
    setAberto(true);
  }

  function calcularPreview() {
    const v = brlToCents(valor);
    const p = parseInt(parcelas) || 0;
    if (!descricao.trim() || v <= 0 || p <= 0) return;
    const imp = impactoDivida(estado, {
      descricao,
      valorParcela: v,
      parcelasRestantes: p,
      mesPrimeira,
      diaVencimento: Math.min(31, Math.max(1, parseInt(dia) || 1)),
    });
    setPreview(imp);
  }

  function salvar() {
    const v = brlToCents(valor);
    const p = parseInt(parcelas) || 0;
    const d = Math.min(31, Math.max(1, parseInt(dia) || 1));
    if (!descricao.trim() || v <= 0 || p <= 0) return;
    if (editando) {
      setEstado({
        ...estado,
        dividas: estado.dividas.map((x) =>
          x.id === editando.id
            ? { ...x, descricao, valorParcela: v, parcelasRestantes: p, mesPrimeira, diaVencimento: d }
            : x
        ),
      });
    } else {
      setEstado({
        ...estado,
        dividas: [
          ...estado.dividas,
          { id: uid(), descricao, valorParcela: v, parcelasRestantes: p, mesPrimeira, diaVencimento: d },
        ],
      });
    }
    setAberto(false);
  }
  function excluir(id: string) {
    if (!confirm('Excluir esta dívida?')) return;
    setEstado({ ...estado, dividas: estado.dividas.filter((x) => x.id !== id) });
  }

  const nomeMes = (key: string) => {
    const [y, m] = key.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3>Dívidas e parcelas</h3>
        <button className="btn" onClick={abrirNovo}>+ Nova</button>
      </div>
      {estado.dividas.length === 0 && <p className="empty">Nenhuma dívida cadastrada.</p>}
      <ul className="list">
        {estado.dividas.map((d) => (
          <li key={d.id}>
            <div>
              <strong>{d.descricao}</strong>
              <span className="sub">
                {centsToBRL(d.valorParcela)} · {d.parcelasRestantes}x · início {d.mesPrimeira} · dia {d.diaVencimento}
              </span>
            </div>
            <div className="actions">
              <button className="btn-icon" onClick={() => abrirEdicao(d)}>✎</button>
              <button className="btn-icon danger" onClick={() => excluir(d.id)}>🗑</button>
            </div>
          </li>
        ))}
      </ul>

      {aberto && (
        <Modal titulo={editando ? 'Editar dívida' : 'Nova dívida'} onClose={() => setAberto(false)}>
          <Campo label="Descrição" value={descricao} onChange={setDescricao} placeholder="Ex: Financiamento" />
          <CampoNum label="Valor da parcela (R$)" value={valor} onChange={setValor} />
          <Campo label="Parcelas restantes" type="number" value={parcelas} onChange={setParcelas} />
          <label className="field">
            <span>Mês da primeira parcela</span>
            <input type="month" value={mesPrimeira} onChange={(e) => setMesPrimeira(e.target.value)} />
          </label>
          <Campo label="Dia de vencimento" type="number" value={dia} onChange={setDia} />

          {!editando && (
            <div className="preview-box">
              <button className="btn ghost" onClick={calcularPreview}>Ver impacto nos próximos meses</button>
              {preview && (
                <div className="preview-list">
                  {preview.map((p) => (
                    <div key={p.mes} className={`preview-row ${p.delta < 0 ? 'neg' : ''}`}>
                      <span>{nomeMes(p.mes)}</span>
                      <span>{centsToBRL(p.saldoAntes)} → {centsToBRL(p.saldoDepois)}</span>
                      <span className={p.delta < 0 ? 'neg-text' : 'pos-text'}>
                        {p.delta === 0 ? '—' : centsToBRL(p.delta)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setAberto(false)}>Cancelar</button>
            <button className="btn" onClick={salvar}>Salvar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------- Compras ----------
function SecaoCompras({
  estado,
  setEstado,
}: {
  estado: Estado;
  setEstado: (e: Estado) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState<Compra | null>(null);
  const [item, setItem] = useState('');
  const [valor, setValor] = useState('');
  const [mes, setMes] = useState(mesKey(estado.ano, new Date().getMonth() + 1));
  const [parcelado, setParcelado] = useState(false);
  const [numParcelas, setNumParcelas] = useState('2');
  const [dia, setDia] = useState('15');

  function abrirNovo() {
    setEditando(null);
    setItem('');
    setValor('');
    setMes(mesKey(estado.ano, new Date().getMonth() + 1));
    setParcelado(false);
    setNumParcelas('2');
    setDia('15');
    setAberto(true);
  }
  function abrirEdicao(c: Compra) {
    setEditando(c);
    setItem(c.item);
    setValor(centsToInput(c.valorTotal));
    setMes(c.mes);
    setParcelado(c.parcelado);
    setNumParcelas(String(c.numParcelas));
    setDia(String(c.diaVencimento));
    setAberto(true);
  }
  function salvar() {
    const v = brlToCents(valor);
    const np = parcelado ? Math.max(1, parseInt(numParcelas) || 1) : 1;
    const d = Math.min(31, Math.max(1, parseInt(dia) || 1));
    if (!item.trim() || v <= 0) return;
    const dados = {
      item,
      valorTotal: v,
      mes,
      parcelado,
      numParcelas: np,
      diaVencimento: d,
    };
    if (editando) {
      setEstado({
        ...estado,
        compras: estado.compras.map((x) => (x.id === editando.id ? { ...x, ...dados } : x)),
      });
    } else {
      setEstado({
        ...estado,
        compras: [...estado.compras, { id: uid(), ...dados }],
      });
    }
    setAberto(false);
  }
  function excluir(id: string) {
    if (!confirm('Excluir esta compra?')) return;
    setEstado({ ...estado, compras: estado.compras.filter((x) => x.id !== id) });
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3>Compras planejadas</h3>
        <button className="btn" onClick={abrirNovo}>+ Nova</button>
      </div>
      {estado.compras.length === 0 && <p className="empty">Nenhuma compra cadastrada.</p>}
      <ul className="list">
        {estado.compras.map((c) => (
          <li key={c.id}>
            <div>
              <strong>{c.item}</strong>
              <span className="sub">
                {centsToBRL(c.valorTotal)}
                {c.parcelado ? ` · ${c.numParcelas}x · início ${c.mes}` : ` · à vista em ${c.mes}`}
              </span>
            </div>
            <div className="actions">
              <button className="btn-icon" onClick={() => abrirEdicao(c)}>✎</button>
              <button className="btn-icon danger" onClick={() => excluir(c.id)}>🗑</button>
            </div>
          </li>
        ))}
      </ul>

      {aberto && (
        <Modal titulo={editando ? 'Editar compra' : 'Nova compra'} onClose={() => setAberto(false)}>
          <Campo label="Item" value={item} onChange={setItem} placeholder="Ex: TV" />
          <CampoNum label="Valor total (R$)" value={valor} onChange={setValor} />
          <label className="field">
            <span>Mês</span>
            <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={parcelado} onChange={(e) => setParcelado(e.target.checked)} />
            <span>Parcelada</span>
          </label>
          {parcelado && (
            <Campo label="Número de parcelas" type="number" value={numParcelas} onChange={setNumParcelas} />
          )}
          <Campo label="Dia do vencimento" type="number" value={dia} onChange={setDia} />
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setAberto(false)}>Cancelar</button>
            <button className="btn" onClick={salvar}>Salvar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------- Tela principal de cadastros ----------
export function Cadastros({
  estado,
  setEstado,
}: {
  estado: Estado;
  setEstado: (e: Estado) => void;
}) {
  const [saldoIni, setSaldoIni] = useState(centsToInput(estado.saldoInicial));
  const [ano, setAno] = useState(String(estado.ano));

  function aplicarGlobais() {
    const v = brlToCents(saldoIni);
    const a = parseInt(ano) || new Date().getFullYear();
    setEstado({ ...estado, saldoInicial: v, ano: a });
  }

  return (
    <div className="cadastros">
      <div className="card">
        <div className="card-header">
          <h3>Configurações gerais</h3>
        </div>
        <CampoNum label="Saldo inicial (R$)" value={saldoIni} onChange={setSaldoIni} />
        <Campo label="Ano da simulação" type="number" value={ano} onChange={setAno} />
        <button className="btn" onClick={aplicarGlobais}>Aplicar</button>
      </div>

      <SecaoRecebimentos estado={estado} setEstado={setEstado} />
      <SecaoCustos estado={estado} setEstado={setEstado} />
      <SecaoDividas estado={estado} setEstado={setEstado} />
      <SecaoCompras estado={estado} setEstado={setEstado} />
    </div>
  );
}