import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, Camera,
  Check, ChevronRight, CircleHelp, Copy, CreditCard, Eye, EyeOff,
  FileDown, History, Home, LogOut, Menu, Plus, QrCode, Settings,
  ShieldCheck, Sparkles, UserRound, Users, Wallet, X
} from "lucide-react";

const initialTransactions = [
  { id: "NX-8F2A91", title: "Saldo de demonstração", detail: "Ajuste inicial", amount: 2450, date: new Date().toISOString(), type: "in", status: "Concluída" },
  { id: "NX-7C1D40", title: "Transferência teste", detail: "Para Marina • ambiente local", amount: -85.5, date: new Date(Date.now() - 86400000).toISOString(), type: "out", status: "Concluída" },
  { id: "NX-5B9E12", title: "Crédito de teste", detail: "Simulação", amount: 120, date: new Date(Date.now() - 172800000).toISOString(), type: "in", status: "Concluída" }
];

const money = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
const makeId = () => "NX-" + Math.random().toString(36).slice(2, 8).toUpperCase();

export default function App() {
  const saved = (() => { try { return JSON.parse(localStorage.getItem("nexuspay-demo") || "{}"); } catch { return {}; } })();
  const [tab, setTab] = useState("home");
  const [balance, setBalance] = useState(saved.balance ?? 2450);
  const [visible, setVisible] = useState(true);
  const [transactions, setTransactions] = useState(saved.transactions ?? initialTransactions);
  const [profile, setProfile] = useState(saved.profile ?? { name: "Davi", username: "@desassocia", photo: "" });
  const [modal, setModal] = useState("");
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [notice, setNotice] = useState("");
  const [admin, setAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [adminAmount, setAdminAmount] = useState("");
  const [editingName, setEditingName] = useState(profile.name);
  const [editingUser, setEditingUser] = useState(profile.username);
  const [inlineEditing, setInlineEditing] = useState("");
  const [inlineValue, setInlineValue] = useState("");
  const inlineInputRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => { try { localStorage.setItem("nexuspay-demo", JSON.stringify({ balance, transactions, profile })); } catch { showNotice("Armazenamento cheio. Tente remover a foto do perfil."); } }, [balance, transactions, profile]);

  const sorted = useMemo(() => [...transactions].sort((a,b) => new Date(b.date)-new Date(a.date)), [transactions]);
  const showNotice = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 2600); };

  function addTransaction(title, detail, value, type) {
    const item = { id: makeId(), title, detail, amount: value, date: new Date().toISOString(), type, status: "Concluída" };
    setTransactions((old) => [item, ...old]);
  }

  function adjustBalance(direction) {
    const value = Number(amount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0 || value > 1000000) return showNotice("Digite um valor válido.");
    const delta = direction === "in" ? value : -value;
    if (balance + delta < 0) return showNotice("Saldo de demonstração insuficiente.");
    setBalance((old) => old + delta);
    addTransaction(direction === "in" ? "Adição de saldo teste" : "Retirada de saldo teste", "Movimentação fictícia", delta, direction);
    setAmount("");
    setModal("");
    showNotice("Movimentação simulada registrada.");
  }

  function transfer() {
    const value = Number(amount.replace(",", "."));
    if (!recipient.trim()) return showNotice("Informe o usuário de teste.");
    if (!Number.isFinite(value) || value <= 0) return showNotice("Digite um valor válido.");
    if (value > balance) return showNotice("Saldo de demonstração insuficiente.");
    setBalance((old) => old - value);
    addTransaction("Transferência de teste", "Para " + recipient.trim(), -value, "out");
    setAmount(""); setRecipient(""); setModal("");
    showNotice("Transferência simulada concluída.");
  }

  function startInlineEdit(field) {
    setInlineValue(profile[field] || "");
    setInlineEditing(field);
    requestAnimationFrame(() => inlineInputRef.current?.focus());
  }

  function saveInlineEdit() {
    if (!inlineEditing) return;
    const field = inlineEditing;
    const value = inlineValue.trim();
    if (value) {
      setProfile((p) => ({
        ...p,
        [field]: field === "username" ? (value.startsWith("@") ? value : "@" + value) : value
      }));
      showNotice("Perfil atualizado.");
    }
    setInlineEditing("");
  }

  function cancelInlineEdit() {
    setInlineEditing("");
    setInlineValue("");
  }

  function saveProfile() {
    setProfile((p) => ({ ...p, name: editingName.trim() || p.name, username: (editingUser.trim().startsWith("@") ? editingUser.trim() : "@" + editingUser.trim()) || p.username }));
    setModal(""); showNotice("Perfil atualizado.");
  }

  function uploadPhoto(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return showNotice("Escolha uma imagem.");
    if (file.size > 3 * 1024 * 1024) return showNotice("A imagem deve ter até 3 MB.");
    const reader = new FileReader();
    reader.onload = () => setProfile((p) => ({ ...p, photo: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  function openAdmin() {
    if (admin) return setModal("admin");
    setModal("admin-login");
  }

  function loginAdmin() {
    if (adminPin !== "1234") return showNotice("PIN de demonstração incorreto.");
    setAdmin(true); setAdminPin(""); setModal("admin"); showNotice("Painel de demonstração aberto.");
  }

  function adminAdjust() {
    const value = Number(adminAmount.replace(",", "."));
    if (!Number.isFinite(value) || value === 0 || Math.abs(value) > 1000000) return showNotice("Informe um valor válido. Use negativo para retirar.");
    if (balance + value < 0) return showNotice("O saldo não pode ficar negativo.");
    setBalance((old) => old + value);
    addTransaction("Ajuste administrativo teste", "Painel de demonstração", value, value >= 0 ? "in" : "out");
    setAdminAmount(""); showNotice("Ajuste fictício aplicado.");
  }

  function exportReceipt(item) {
    const text = [
      "NEXUS PAY — COMPROVANTE DE DEMONSTRAÇÃO",
      "SIMULAÇÃO — SEM VALOR FINANCEIRO",
      "",
      "Transação: " + item.id,
      "Descrição: " + item.title,
      "Detalhes: " + item.detail,
      "Valor: " + money(Math.abs(item.amount)),
      "Tipo: " + (item.amount >= 0 ? "Entrada simulada" : "Saída simulada"),
      "Data: " + new Date(item.date).toLocaleString("pt-BR"),
      "Status: " + item.status,
      "",
      "Este documento é fictício e não comprova pagamento real."
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = item.id + "-simulacao.txt"; a.click();
    URL.revokeObjectURL(url);
  }

  const nav = [
    { id: "home", label: "Início", icon: Home },
    { id: "activity", label: "Atividade", icon: Activity },
    { id: "profile", label: "Perfil", icon: UserRound }
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setTab("home")} aria-label="Nexus Pay início">
          <span className="brand-mark"><span /></span><span>NEXUS<span className="brand-light">PAY</span></span>
        </button>
        <div className="top-actions">
          <span className="demo-pill"><i /> DEMO</span>
          <button className="icon-button" aria-label="Notificações" onClick={() => showNotice("Você está em um ambiente de demonstração.")}><Bell size={19}/></button>
          <button className="avatar" onClick={() => setTab("profile")}>
            {profile.photo ? <img src={profile.photo} alt="Foto do perfil"/> : profile.name.slice(0,1).toUpperCase()}
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="welcome-row">
          <div><p className="eyebrow">SUA CARTEIRA DIGITAL</p><h1>Olá, {inlineEditing === "username" ? <input ref={inlineInputRef} className="inline-name-input greeting-input" value={inlineValue} onChange={(e) => setInlineValue(e.target.value)} onBlur={saveInlineEdit} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") cancelInlineEdit(); }} aria-label="Editar usuário"/> : <button className="inline-name-button" onClick={() => startInlineEdit("username")} title="Toque para editar usuário">{profile.username.startsWith("@") ? profile.username : "@" + profile.username}</button>} <span className="wave">✦</span></h1><p className="muted">Tudo certo por aqui.</p></div>
          <button className="round-button" onClick={openAdmin} aria-label="Painel administrativo"><Settings size={19}/></button>
        </div>

        {tab === "home" && <>
          <section className="balance-card">
            <div className="card-glow" />
            <div className="balance-top"><span><Wallet size={16}/> SALDO DISPONÍVEL</span><button onClick={() => setVisible(!visible)} aria-label="Mostrar ou ocultar saldo">{visible ? <Eye size={18}/> : <EyeOff size={18}/>}</button></div>
            <div className="balance-value">{visible ? money(balance) : "••••••"}</div>
            <div className="balance-bottom"><span><span className="live-dot"/> Conta de demonstração</span><span className="account-tag">Nº 0084 • 0291</span></div>
          </section>

          <section className="quick-actions">
            <button onClick={() => {setModal("add");setAmount("");}}><span className="action-icon green"><Plus/></span><b>Adicionar</b><small>Saldo teste</small></button>
            <button onClick={() => {setModal("transfer");setAmount("");}}><span className="action-icon"><ArrowUpRight/></span><b>Transferir</b><small>Entre usuários</small></button>
            <button onClick={() => {setModal("withdraw");setAmount("");}}><span className="action-icon"><ArrowDownLeft/></span><b>Retirar</b><small>Saldo teste</small></button>
            <button onClick={() => showNotice("QR Code demonstrativo: pagamentos reais não estão habilitados.")}><span className="action-icon"><QrCode/></span><b>Meu QR</b><small>Demonstrativo</small></button>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><p className="eyebrow">VISÃO GERAL</p><h2>Movimentações recentes</h2></div><button className="text-button" onClick={() => setTab("activity")}>Ver todas <ChevronRight size={15}/></button></div>
            <div className="transaction-list">
              {sorted.slice(0,3).map((item) => <Transaction key={item.id} item={item} onReceipt={exportReceipt}/>)}
            </div>
          </section>
          <div className="notice-card"><ShieldCheck size={20}/><div><b>Ambiente protegido de testes</b><p>Os valores e transferências são fictícios e ficam salvos apenas neste dispositivo.</p></div></div>
        </>}

        {tab === "activity" && <section className="section-block page-section"><p className="eyebrow">EXTRATO</p><h2>Seu histórico</h2><p className="muted page-subtitle">Todas as movimentações desta demonstração.</p><div className="transaction-list">{sorted.map((item) => <Transaction key={item.id} item={item} onReceipt={exportReceipt}/>)}</div></section>}

        {tab === "profile" && <section className="section-block page-section"><p className="eyebrow">CONTA</p><h2>Seu perfil</h2><div className="profile-card"><button className="profile-photo" onClick={() => fileRef.current?.click()}>{profile.photo ? <img src={profile.photo} alt="Foto do perfil"/> : profile.name.slice(0,1).toUpperCase()}<span><Camera size={15}/></span></button>{inlineEditing === "name" ? <input ref={inlineInputRef} className="inline-name-input profile-name-input" value={inlineValue} onChange={(e) => setInlineValue(e.target.value)} onBlur={saveInlineEdit} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") cancelInlineEdit(); }} aria-label="Editar nome"/> : <button className="inline-name-button profile-name-button" onClick={() => startInlineEdit("name")} title="Toque para editar nome">{profile.name}</button>}{inlineEditing === "username" ? <input ref={inlineInputRef} className="inline-name-input profile-user-input" value={inlineValue} onChange={(e) => setInlineValue(e.target.value)} onBlur={saveInlineEdit} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") cancelInlineEdit(); }} aria-label="Editar usuário"/> : <button className="muted inline-name-button profile-user-button" onClick={() => startInlineEdit("username")} title="Toque para editar usuário">{profile.username}</button>}<span className="demo-pill profile-demo"><i/> CONTA DE TESTE</span><p className="inline-edit-hint">Toque no nome ou usuário para editar.</p><input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e.target.files?.[0])}/></div><button className="settings-row" onClick={openAdmin}><span><ShieldCheck/> Painel administrativo</span><ChevronRight/></button><button className="settings-row" onClick={() => showNotice("Nexus Pay é um simulador, não uma instituição financeira.")}><span><CircleHelp/> Sobre o Nexus Pay</span><ChevronRight/></button></section>}
      </main>

      <nav className="bottom-nav">{nav.map(({id,label,icon:Icon}) => <button key={id} className={tab===id?"active":""} onClick={() => setTab(id)}><Icon size={20}/><span>{label}</span></button>)}</nav>

      {notice && <div className="toast"><Check size={16}/>{notice}</div>}

      {modal && <div className="modal-backdrop" onClick={() => setModal("")}><section className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><div><p className="eyebrow">NEXUS PAY • DEMO</p><h2>{modal==="add"?"Adicionar saldo":modal==="withdraw"?"Retirar saldo":modal==="transfer"?"Nova transferência":modal==="edit-profile"?"Editar perfil":modal==="admin-login"?"Acesso administrativo":"Painel administrativo"}</h2></div><button className="icon-button" onClick={() => setModal("")}><X/></button></div>
        {(modal==="add" || modal==="withdraw") && <><label>Valor da simulação</label><div className="amount-input"><span>R$</span><input autoFocus inputMode="decimal" placeholder="0,00" value={amount} onChange={(e)=>setAmount(e.target.value)}/></div><p className="helper">Este valor não representa dinheiro real.</p><button className="primary-button" onClick={()=>adjustBalance(modal==="add"?"in":"out")}>Confirmar simulação</button></>}
        {modal==="transfer" && <><label>Usuário de destino</label><input className="field" placeholder="@usuario_teste" value={recipient} onChange={(e)=>setRecipient(e.target.value)}/><label>Valor da simulação</label><div className="amount-input"><span>R$</span><input inputMode="decimal" placeholder="0,00" value={amount} onChange={(e)=>setAmount(e.target.value)}/></div><p className="helper">A transferência é registrada somente neste dispositivo.</p><button className="primary-button" onClick={transfer}>Transferir no modo teste</button></>}
        
        {modal==="admin-login" && <><p className="helper">Acesso de demonstração. PIN inicial: <b>1234</b>. Não use este acesso em produção.</p><label>PIN de teste</label><input className="field" type="password" inputMode="numeric" value={adminPin} onChange={(e)=>setAdminPin(e.target.value)} placeholder="Digite 1234"/><button className="primary-button" onClick={loginAdmin}>Entrar no painel</button></>}
        {modal==="admin" && <><div className="admin-warning"><ShieldCheck size={18}/> Painel local de demonstração. Não há autenticação segura nem servidor.</div><div className="admin-balance"><span>Saldo atual</span><b>{money(balance)}</b></div><label>Ajuste de saldo (use - para retirar)</label><div className="amount-input"><span>R$</span><input inputMode="decimal" placeholder="0,00 ou -0,00" value={adminAmount} onChange={(e)=>setAdminAmount(e.target.value)}/></div><button className="primary-button" onClick={adminAdjust}>Aplicar ajuste fictício</button><button className="secondary-button full" onClick={()=>{setAdmin(false);setModal("");showNotice("Sessão administrativa encerrada.");}}><LogOut size={16}/> Sair do painel</button></>}
        <div className="simulation-stamp">SIMULAÇÃO • SEM VALOR FINANCEIRO</div>
      </section></div>}
      <footer className="app-footer">NEXUS PAY <span>•</span> PROTÓTIPO 0.1.0 <span>•</span> NÃO É UM BANCO</footer>
    </div>
  );
}

function Transaction({ item, onReceipt }) {
  const incoming = item.amount >= 0;
  return <article className="transaction">
    <div className={"transaction-icon "+(incoming?"incoming":"outgoing")}>{incoming?<ArrowDownLeft size={19}/>:<ArrowUpRight size={19}/>}</div>
    <div className="transaction-info"><b>{item.title}</b><span>{item.detail}</span><small>{new Date(item.date).toLocaleDateString("pt-BR")} • {item.id}</small></div>
    <div className="transaction-value"><b className={incoming?"positive":"negative"}>{incoming?"+":"−"}{money(Math.abs(item.amount))}</b><button onClick={()=>onReceipt(item)} title="Exportar comprovante de demonstração"><FileDown size={15}/></button></div>
  </article>;
}