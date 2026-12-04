import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, CircleHelp, Coins, Plus, TrendingUp, X } from "lucide-react";
import "./investments.css";

const ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", icon: "₿", seed: 342800, amplitude: 0.016, tone: "orange" },
  { id: "eth", symbol: "ETH", name: "Ethereum", icon: "◆", seed: 18450, amplitude: 0.022, tone: "violet" },
  { id: "sol", symbol: "SOL", name: "Solana", icon: "◎", seed: 865, amplitude: 0.031, tone: "green" },
  { id: "usdt", symbol: "USDT", name: "Tether", icon: "₮", seed: 5.72, amplitude: 0.006, tone: "blue" }
];
const brl = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
const qtyFmt = (value, places = 8) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: places }).format(Number(value) || 0);
const roundQty = (value) => Math.round((Number(value) + Number.EPSILON) * 1e8) / 1e8;
const id = () => Math.random().toString(36).slice(2, 9).toUpperCase();
const initialMarket = ASSETS.map((asset, index) => ({ ...asset, price: asset.seed, change: 0, history: Array.from({ length: 22 }, (_, i) => asset.seed * (1 + Math.sin(i * .37 + index) * .004)) }));

function Sparkline({ points, positive }) {
  const min = Math.min(...points), max = Math.max(...points), spread = max - min || 1;
  const coords = points.map((value, i) => `${(i / Math.max(1, points.length - 1)) * 120},${32 - ((value - min) / spread) * 28}`).join(" ");
  return <svg className={`investment-spark ${positive ? "positive" : "negative"}`} viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points={coords}/></svg>;
}

export default function InvestmentsPage({ balance, holdings = {}, setData, notify, profileName = "Davi" }) {
  const [market, setMarket] = useState(initialMarket);
  const [trade, setTrade] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [showAll, setShowAll] = useState(true);

  useEffect(() => {
    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      setMarket((previous) => previous.map((item, index) => {
        const wave = Math.sin(tick * .83 + index * 1.72) * item.amplitude;
        const target = item.seed * (1 + wave);
        const price = Math.max(item.seed * .85, item.price + (target - item.price) * .7);
        const history = [...item.history.slice(-25), price];
        return { ...item, price, change: ((price / item.seed) - 1) * 100, history };
      }));
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const totalInvested = useMemo(() => ASSETS.reduce((sum, asset) => sum + (Number(holdings[asset.id]) || 0) * (market.find((item) => item.id === asset.id)?.price || asset.seed), 0), [holdings, market]);
  const asset = trade ? market.find((item) => item.id === trade.assetId) : null;
  const qty = Number(String(quantity).replace(",", "."));
  const tradeTotal = asset && Number.isFinite(qty) ? qty * asset.price : 0;
  const positions = ASSETS.filter((item) => (Number(holdings[item.id]) || 0) > 0);
  const visibleMarket = market.filter((item) => activeFilter === "Todos" || (activeFilter === "Com saldo" ? (Number(holdings[item.id]) || 0) > 0 : item.symbol === activeFilter));

  const openTrade = (mode, item) => { setTrade({ mode, assetId: item.id }); setQuantity(""); };
  const closeTrade = () => { setTrade(null); setQuantity(""); };
  const submitTrade = (event) => {
    event.preventDefault();
    if (!asset || !Number.isFinite(qty) || qty <= 0) return notify("Informe uma quantidade válida para a simulação.");
    const available = Number(holdings[asset.id]) || 0;
    if (trade.mode === "buy" && tradeTotal > Number(balance || 0)) return notify("Saldo fictício insuficiente para essa compra.");
    if (trade.mode === "sell" && qty > available) return notify("Você não tem essa quantidade no saldo fictício.");
    const quantityRounded = roundQty(qty);
    const total = Math.round(tradeTotal * 100) / 100;
    setData((data) => {
      const current = Number(data.cryptoAssets?.[asset.id]) || 0;
      const nextHolding = roundQty(current + (trade.mode === "sell" ? -quantityRounded : quantityRounded));
      const isSell = trade.mode === "sell";
      const transaction = { id: id(), title: `${isSell ? "Venda" : "Compra"} cripto simulada · ${asset.symbol}`, detail: `${qtyFmt(quantityRounded)} ${asset.symbol} · cotação fictícia ${brl(asset.price)} por unidade`, amount: isSell ? total : -total, date: new Date().toISOString(), type: isSell ? "in" : "out" };
      return { ...data, balance: Math.round((Number(data.balance || 0) + (isSell ? total : -total)) * 100) / 100, cryptoAssets: { ...(data.cryptoAssets || {}), [asset.id]: Math.max(0, nextHolding) }, transactions: [transaction, ...(data.transactions || [])] };
    });
    closeTrade();
    notify(trade.mode === "buy" ? `Compra fictícia de ${asset.symbol} registrada; o saldo local foi atualizado.` : `Venda fictícia de ${asset.symbol} registrada; o valor foi somado ao saldo local.`);
  };

  const addAssetCredit = (event) => {
    event.preventDefault();
    if (!asset || !Number.isFinite(qty) || qty <= 0) return notify("Informe uma quantidade válida para adicionar.");
    const quantityRounded = roundQty(qty);
    setData((data) => ({ ...data, cryptoAssets: { ...(data.cryptoAssets || {}), [asset.id]: roundQty((Number(data.cryptoAssets?.[asset.id]) || 0) + quantityRounded) }, transactions: [{ id: id(), title: `Crédito de ativo fictício · ${asset.symbol}`, detail: `${qtyFmt(quantityRounded)} ${asset.symbol} adicionados manualmente · sem compra externa`, amount: 0, date: new Date().toISOString(), type: "asset" }, ...(data.transactions || [])] }));
    closeTrade();
    notify(`Saldo demonstrativo de ${asset.symbol} atualizado; nenhum ativo foi comprado fora do app.`);
  };

  return <div className="invest-page">
    <section className="mobile-app-hero">
      <div className="mobile-hero-top"><div className="mobile-brand"><img src="/nexus-app-icon.png" alt="Logo circular Nexus Pay"/><span>NEXUS <b>PAY</b></span></div><div className="mobile-top-actions"><span className="local-pill"><i/> DEMONSTRAÇÃO</span><button type="button" className="help-circle" aria-label="Sobre os dados simulados" onClick={() => notify("Preços e operações de investimento são demonstrações locais, sem cotação ao vivo ou conexão com corretora.")}><CircleHelp size={16}/></button></div></div>
      <p className="mobile-hello">Olá, {profileName.split(" ")[0]}</p>
      <div className="mobile-account-balance"><div><span>Saldo em conta</span><b>{brl(balance)}</b></div><span className="balance-chevron">›</span></div>
      <div className="mobile-quick-actions"><button type="button" onClick={() => notify("Transferências do app permanecem apenas no protótipo local.")}><span className="quick-action-icon"><ArrowUpRight size={20}/></span><b>Transferir</b></button><button type="button" onClick={() => notify("Área Pix demonstrativa: nenhum pagamento será enviado.")}><span className="quick-action-icon"><Activity size={20}/></span><b>Pix</b></button><button type="button" onClick={() => document.getElementById("investment-list")?.scrollIntoView({ behavior: "smooth", block: "start" })}><span className="quick-action-icon"><TrendingUp size={20}/></span><b>Investir</b></button><button type="button" onClick={() => { const btc = market[0]; openTrade("add", btc); }}><span className="quick-action-icon"><Plus size={20}/></span><b>Adicionar saldo</b></button></div>
    </section>
    <section className="investment-overview"><div className="investment-heading"><div><span className="investment-eyebrow">CARTEIRA NEXUS · LOCAL</span><h2>Investimentos</h2></div><button className="view-balance" type="button" aria-pressed={showAll} onClick={() => setShowAll((value) => !value)}>{showAll ? "Ocultar valores" : "Mostrar valores"}</button></div><div className="investment-total-card"><div><span>Valor demonstrativo da carteira</span><b>{showAll ? brl(totalInvested) : "R$ ••••••"}</b><small>Não representa investimento ou saldo real</small></div><div className="investment-total-mark"><Coins size={20}/></div></div>
      <div className="investment-note"><Activity size={15}/><span>Cotações ilustrativas oscilam nesta tela; não são preços de mercado em tempo real.</span><span className="live-dot"/></div>
    </section>
    <section className="portfolio-section"><div className="section-heading"><div><span className="investment-eyebrow">SEUS ATIVOS</span><h3>Minha carteira</h3></div><button type="button" className="secondary-pill" onClick={() => openTrade("add", market[0])}><Plus size={14}/> Adicionar saldo</button></div>
      {positions.length ? <div className="portfolio-list">{positions.map((item) => { const quote = market.find((coin) => coin.id === item.id); const units = Number(holdings[item.id]) || 0; return <article className="portfolio-item" key={item.id}><span className={`coin-icon ${item.tone}`}>{item.icon}</span><div className="portfolio-name"><b>{item.name}</b><small>{qtyFmt(units)} {item.symbol}</small></div><div className="portfolio-worth"><b>{showAll ? brl(units * quote.price) : "••••"}</b><small className={quote.change >= 0 ? "up" : "down"}>{quote.change >= 0 ? "+" : ""}{quote.change.toFixed(2).replace(".", ",")}%</small></div><button type="button" className="icon-trade" aria-label={`Vender ${item.name}`} onClick={() => openTrade("sell", item)}><ArrowUpRight size={17}/></button></article>; })}</div> : <div className="portfolio-empty"><span className="empty-coin"><Coins size={21}/></span><b>Sua carteira começa aqui</b><p>Compre ativos com seu saldo demonstrativo ou adicione unidades fictícias.</p><button className="secondary-pill" type="button" onClick={() => openTrade("add", market[0])}><Plus size={14}/> Adicionar ativo demonstrativo</button></div>}
    </section>
    <section className="market-section" id="investment-list"><div className="section-heading"><div><span className="investment-eyebrow">MOVIMENTO DE PREÇOS</span><h3>Mercado simulado</h3></div><span className="market-refresh"><i/> Atualiza nesta tela</span></div><div className="market-filters" role="group" aria-label="Filtrar ativos">{["Todos", "Com saldo", "BTC", "ETH", "SOL", "USDT"].map((filter) => <button type="button" key={filter} className={activeFilter === filter ? "selected" : ""} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div><div className="market-list">{visibleMarket.map((item) => { const units = Number(holdings[item.id]) || 0; const isUp = item.change >= 0; return <article className="market-item" key={item.id}><span className={`coin-icon ${item.tone}`}>{item.icon}</span><div className="market-name"><b>{item.name}</b><small>{item.symbol}{units ? ` · ${qtyFmt(units)} na carteira` : " · ainda sem saldo"}</small></div><Sparkline points={item.history} positive={isUp}/><div className="market-price"><b>{brl(item.price)}</b><small className={isUp ? "up" : "down"}>{isUp ? "+" : ""}{item.change.toFixed(2).replace(".", ",")}%</small></div><div className="market-ops"><button type="button" className="buy-btn" onClick={() => openTrade("buy", item)}>Comprar</button><button type="button" className="sell-btn" disabled={!units} onClick={() => openTrade("sell", item)}>Vender</button></div></article>; })}</div>
      <p className="market-footnote">Valores, oscilações, carteira e operações são fictícios e ficam apenas neste navegador. Não há corretora, cotação externa ou transferência de dinheiro real.</p>
    </section>
    {trade && asset && <div className="investment-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeTrade()}><section className="investment-modal" role="dialog" aria-modal="true" aria-labelledby="trade-title"><div className="investment-modal-head"><div><span className="investment-eyebrow">OPERAÇÃO LOCAL · SEM CORRETORA</span><h3 id="trade-title">{trade.mode === "buy" ? "Comprar" : trade.mode === "sell" ? "Vender" : "Adicionar saldo"} {asset.name}</h3></div><button type="button" className="help-circle" aria-label="Fechar" onClick={closeTrade}><X size={18}/></button></div><div className="trade-asset-summary"><span className={`coin-icon ${asset.tone}`}>{asset.icon}</span><span><b>{asset.symbol}</b><small>Cotação de demonstração</small></span><strong>{brl(asset.price)}</strong></div><form onSubmit={trade.mode === "add" ? addAssetCredit : submitTrade}><label className="trade-label">Ativo<select value={trade.assetId} onChange={(event) => { setTrade((current) => ({ ...current, assetId: event.target.value })); setQuantity(""); }} className="trade-input">{market.map((coin) => <option key={coin.id} value={coin.id}>{coin.name} · {coin.symbol}</option>)}</select></label><label className="trade-label">Quantidade de {asset.symbol}<input autoFocus type="number" min="0.00000001" step="any" inputMode="decimal" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="0,00000000" className="trade-input"/></label>{trade.mode === "sell" && <p className="trade-hint">Disponível nesta carteira: {qtyFmt(holdings[asset.id])} {asset.symbol}</p>}{trade.mode === "buy" && <p className="trade-hint">Valor estimado: <b>{brl(tradeTotal)}</b> · saldo fictício: {brl(balance)}</p>}{trade.mode === "add" && <p className="trade-hint">O ajuste adiciona unidades fictícias à carteira, sem debitar a conta nem adquirir ativos.</p>}<button type="submit" className="trade-submit" disabled={!quantity || qty <= 0 || (trade.mode === "sell" && qty > (Number(holdings[asset.id]) || 0)) || (trade.mode === "buy" && tradeTotal > Number(balance || 0))}>{trade.mode === "buy" ? <ArrowDownRight size={16}/> : trade.mode === "sell" ? <ArrowUpRight size={16}/> : <Plus size={16}/>} {trade.mode === "buy" ? "Confirmar compra fictícia" : trade.mode === "sell" ? "Confirmar venda fictícia" : "Adicionar saldo fictício"}</button><p className="trade-disclaimer">A alteração acontece só no protótipo local. Nenhuma ordem real será enviada.</p></form></section></div>}
  </div>;
}
