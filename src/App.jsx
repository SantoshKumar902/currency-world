import { useState, useEffect, useRef, useCallback } from "react";
 
// ─── Currency → Countries Data ───────────────────────────────────────────────
const CURRENCY_DATA = {
  USD: { name: "US Dollar", symbol: "$", countries: ["United States","Ecuador","El Salvador","Panama","Zimbabwe","Marshall Islands","Micronesia","Palau","Timor-Leste","British Virgin Islands","Turks and Caicos","Caribbean Netherlands"], color: "#00C896" },
  EUR: { name: "Euro", symbol: "€", countries: ["Germany","France","Italy","Spain","Portugal","Netherlands","Belgium","Austria","Greece","Finland","Ireland","Luxembourg","Malta","Cyprus","Slovakia","Slovenia","Estonia","Latvia","Lithuania","Montenegro","Kosovo","Andorra","Monaco","San Marino","Vatican City"], color: "#4B9FFF" },
  GBP: { name: "British Pound", symbol: "£", countries: ["United Kingdom","Jersey","Guernsey","Isle of Man","South Georgia"], color: "#A78BFA" },
  JPY: { name: "Japanese Yen", symbol: "¥", countries: ["Japan"], color: "#F59E0B" },
  CNY: { name: "Chinese Yuan", symbol: "¥", countries: ["China"], color: "#EF4444" },
  INR: { name: "Indian Rupee", symbol: "₹", countries: ["India","Bhutan"], color: "#FF6B35" },
  AUD: { name: "Australian Dollar", symbol: "A$", countries: ["Australia","Kiribati","Nauru","Tuvalu","Cocos Islands","Christmas Island","Norfolk Island"], color: "#06B6D4" },
  CAD: { name: "Canadian Dollar", symbol: "C$", countries: ["Canada"], color: "#10B981" },
  CHF: { name: "Swiss Franc", symbol: "Fr", countries: ["Switzerland","Liechtenstein"], color: "#F43F5E" },
  RUB: { name: "Russian Ruble", symbol: "₽", countries: ["Russia","Abkhazia","South Ossetia"], color: "#8B5CF6" },
  BRL: { name: "Brazilian Real", symbol: "R$", countries: ["Brazil"], color: "#34D399" },
  KRW: { name: "South Korean Won", symbol: "₩", countries: ["South Korea"], color: "#60A5FA" },
  MXN: { name: "Mexican Peso", symbol: "$", countries: ["Mexico"], color: "#FCD34D" },
  SGD: { name: "Singapore Dollar", symbol: "S$", countries: ["Singapore"], color: "#2DD4BF" },
  AED: { name: "UAE Dirham", symbol: "د.إ", countries: ["United Arab Emirates"], color: "#FB923C" },
  SAR: { name: "Saudi Riyal", symbol: "﷼", countries: ["Saudi Arabia"], color: "#A3E635" },
  ZAR: { name: "South African Rand", symbol: "R", countries: ["South Africa","Namibia","Lesotho","Swaziland"], color: "#F472B6" },
  TRY: { name: "Turkish Lira", symbol: "₺", countries: ["Turkey","Northern Cyprus"], color: "#FB7185" },
  SEK: { name: "Swedish Krona", symbol: "kr", countries: ["Sweden"], color: "#7DD3FC" },
  NOK: { name: "Norwegian Krone", symbol: "kr", countries: ["Norway","Svalbard","Jan Mayen"], color: "#86EFAC" },
  DKK: { name: "Danish Krone", symbol: "kr", countries: ["Denmark","Faroe Islands","Greenland"], color: "#FCA5A5" },
  NZD: { name: "New Zealand Dollar", symbol: "NZ$", countries: ["New Zealand","Cook Islands","Niue","Tokelau","Pitcairn Islands"], color: "#C4B5FD" },
  PKR: { name: "Pakistani Rupee", symbol: "₨", countries: ["Pakistan"], color: "#6EE7B7" },
  BDT: { name: "Bangladeshi Taka", symbol: "৳", countries: ["Bangladesh"], color: "#FDE68A" },
  NGN: { name: "Nigerian Naira", symbol: "₦", countries: ["Nigeria"], color: "#FCA5A5" },
  EGP: { name: "Egyptian Pound", symbol: "£", countries: ["Egypt"], color: "#DDD6FE" },
  IDR: { name: "Indonesian Rupiah", symbol: "Rp", countries: ["Indonesia"], color: "#BAE6FD" },
  MYR: { name: "Malaysian Ringgit", symbol: "RM", countries: ["Malaysia"], color: "#BBF7D0" },
  THB: { name: "Thai Baht", symbol: "฿", countries: ["Thailand"], color: "#FED7AA" },
  VND: { name: "Vietnamese Dong", symbol: "₫", countries: ["Vietnam"], color: "#E9D5FF" },
};
 
const COUNTRIES_TO_CURRENCY = {};
Object.entries(CURRENCY_DATA).forEach(([code, data]) => {
  data.countries.forEach(c => { COUNTRIES_TO_CURRENCY[c] = code; });
});
 
// ─── Simple SVG World Map (Simplified Regions) ────────────────────────────────
const REGION_PATHS = [
  { id: "north-america", name: "North America", label: "N. America", cx: 180, cy: 220, r: 85, currencies: ["USD","CAD","MXN"] },
  { id: "south-america", name: "South America", label: "S. America", cx: 220, cy: 380, r: 70, currencies: ["BRL","ARS","CLP"] },
  { id: "europe", name: "Europe", label: "Europe", cx: 470, cy: 175, r: 60, currencies: ["EUR","GBP","CHF","SEK","NOK","DKK","RUB","TRY"] },
  { id: "africa", name: "Africa", label: "Africa", cx: 480, cy: 330, r: 75, currencies: ["ZAR","NGN","EGP","KES"] },
  { id: "middle-east", name: "Middle East", label: "M. East", cx: 560, cy: 250, r: 45, currencies: ["AED","SAR","ILS","TRY"] },
  { id: "south-asia", name: "South Asia", label: "S. Asia", cx: 630, cy: 270, r: 50, currencies: ["INR","PKR","BDT","LKR"] },
  { id: "east-asia", name: "East Asia", label: "E. Asia", cx: 730, cy: 210, r: 70, currencies: ["CNY","JPY","KRW"] },
  { id: "southeast-asia", name: "Southeast Asia", label: "SE. Asia", cx: 730, cy: 320, r: 50, currencies: ["SGD","MYR","THB","VND","IDR"] },
  { id: "oceania", name: "Oceania", label: "Oceania", cx: 790, cy: 400, r: 55, currencies: ["AUD","NZD"] },
  { id: "central-asia", name: "Central Asia", label: "C. Asia", cx: 610, cy: 195, r: 40, currencies: ["RUB","KZT"] },
];
 
export default function CurrencyWorld() {
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [fromCurr, setFromCurr] = useState("USD");
  const [toCurr, setToCurr] = useState("INR");
  const [amount, setAmount] = useState("1");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Namaste! 🌍 I'm your AI Currency Assistant. Ask me anything — conversions, currency facts, strongest currencies, or which countries use a specific currency!" }
  ]);
  const [input, setInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("converter");
  const chatEndRef = useRef(null);
 
  // Fetch live rates
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch("https://api.exchangerate-api.com/v4/latest/INR");
        const data = await res.json();
        setRates(data.rates || {});
      } catch {
        // Fallback approximate rates (INR base)
        setRates({ USD:0.012, EUR:0.011, GBP:0.0095, JPY:1.78, CNY:0.087, AUD:0.018, CAD:0.016, CHF:0.011, RUB:1.08, BRL:0.062, KRW:16.1, MXN:0.20, SGD:0.016, AED:0.044, SAR:0.045, ZAR:0.22, TRY:0.39, SEK:0.12, NOK:0.13, DKK:0.082, NZD:0.020, PKR:3.32, BDT:1.31, NGN:18.6, EGP:0.59, IDR:192, MYR:0.055, THB:0.42, VND:296, INR:1 });
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, []);
 
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
 
  const convertAmount = useCallback((amt, from, to) => {
    if (!rates[from] || !rates[to]) return "—";
    const inINR = parseFloat(amt) / rates[from];
    return (inINR * rates[to]).toFixed(4);
  }, [rates]);
 
  const getINRValue = (code) => {
    if (!rates[code]) return "—";
    return (1 / rates[code]).toFixed(2);
  };
 
  const get1INRIn = (code) => {
    if (!rates[code]) return "—";
    return rates[code].toFixed(4);
  };
 
  const sendMessage = async () => {
    if (!input.trim() || aiLoading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setAiLoading(true);
 
    const rateContext = Object.entries(CURRENCY_DATA).map(([code, d]) =>
      `${code} (${d.name}): 1 INR = ${rates[code] ? rates[code].toFixed(4) : "N/A"} ${code}, 1 ${code} = ${getINRValue(code)} INR, used in: ${d.countries.join(", ")}`
    ).join("\n");
 
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are CurrencyWorld AI — a smart, friendly currency assistant. Answer in a concise, helpful way. Mix Hindi/English if user uses Hinglish. Here is live currency data (INR base):\n${rateContext}\n\nCurrency-country mappings are also available above. Always provide accurate conversions using this data.`,
          messages: [
            ...messages.filter(m => m.role !== "system").map(m => ({ role: m.role, content: m.content })),
            { role: "user", content: userMsg }
          ]
        })
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "API error. Please try again!" }]);
    } finally {
      setAiLoading(false);
    }
  };
 
  const regionCurrencies = selectedRegion
    ? REGION_PATHS.find(r => r.id === selectedRegion)?.currencies.filter(c => CURRENCY_DATA[c]) || []
    : [];
 
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #050B18 0%, #0A1628 50%, #050B18 100%)",
      fontFamily: "'Syne', 'Space Grotesk', sans-serif",
      color: "#E2E8F0",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0A1628; } ::-webkit-scrollbar-thumb { background: #1E3A5F; border-radius: 2px; }
        .region-bubble { transition: all 0.3s ease; cursor: pointer; }
        .region-bubble:hover { filter: brightness(1.3); }
        .curr-pill { transition: all 0.2s; cursor: pointer; }
        .curr-pill:hover { transform: translateY(-2px); }
        .chat-input { outline: none; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        .shimmer { background: linear-gradient(90deg, #1E3A5F 25%, #2A4F7A 50%, #1E3A5F 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .slide-in { animation: slideIn 0.3s ease; }
        @keyframes slideIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        select option { background: #0A1628; color: #E2E8F0; }
      `}</style>
 
      {/* Header */}
      <header style={{
        padding: "16px 28px",
        borderBottom: "1px solid #1E3A5F",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(5,11,24,0.9)",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #00C896, #4B9FFF)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>🌍</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px", fontFamily: "'Syne', sans-serif" }}>
              Currency<span style={{ color: "#00C896" }}>World</span>
            </div>
            <div style={{ fontSize: 10, color: "#64748B", letterSpacing: "2px", textTransform: "uppercase" }}>Global Currency Intelligence</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: loading ? "#F59E0B" : "#00C896",
            boxShadow: `0 0 8px ${loading ? "#F59E0B" : "#00C896"}`,
          }} className={loading ? "pulse" : ""} />
          <span style={{ fontSize: 11, color: "#64748B", fontFamily: "'JetBrains Mono', monospace" }}>
            {loading ? "FETCHING RATES..." : "LIVE RATES ✓"}
          </span>
        </div>
      </header>
 
      {/* Main Layout */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden", height: "calc(100vh - 65px)" }}>
 
        {/* Left: Map + Currency Grid */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
 
          {/* SVG Map */}
          <div style={{
            background: "linear-gradient(180deg, #060D1E 0%, #0A1628 100%)",
            borderBottom: "1px solid #1E3A5F",
            padding: "16px 20px 12px",
            position: "relative",
          }}>
            <div style={{ fontSize: 11, color: "#64748B", letterSpacing: "2px", marginBottom: 10, textTransform: "uppercase" }}>
              🗺 Interactive World Map — Click a Region
            </div>
            <svg viewBox="0 0 960 470" style={{ width: "100%", height: 240 }}>
              {/* Ocean background */}
              <rect width="960" height="470" fill="#060D1E" rx="12" />
              {/* Grid lines */}
              {[100,200,300,400,500,600,700,800,900].map(x => (
                <line key={x} x1={x} y1="0" x2={x} y2="470" stroke="#0F2240" strokeWidth="0.5" strokeDasharray="3,6" />
              ))}
              {[100,200,300,400].map(y => (
                <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="#0F2240" strokeWidth="0.5" strokeDasharray="3,6" />
              ))}
              {/* Equator */}
              <line x1="0" y1="240" x2="960" y2="240" stroke="#1E3A5F" strokeWidth="1" strokeDasharray="8,8" />
              <text x="10" y="237" fill="#1E3A5F" fontSize="9" fontFamily="JetBrains Mono">EQUATOR</text>
 
              {REGION_PATHS.map(region => {
                const isSelected = selectedRegion === region.id;
                const hasCurrency = region.currencies.some(c => c === selectedCurrency);
                const mainCurr = region.currencies[0];
                const color = CURRENCY_DATA[mainCurr]?.color || "#4B9FFF";
                return (
                  <g key={region.id} className="region-bubble" onClick={() => setSelectedRegion(isSelected ? null : region.id)}>
                    {/* Glow */}
                    <circle cx={region.cx} cy={region.cy} r={region.r + 8}
                      fill={color} opacity={isSelected ? 0.15 : hasCurrency ? 0.08 : 0.04} />
                    {/* Main blob */}
                    <circle cx={region.cx} cy={region.cy} r={region.r}
                      fill={isSelected ? color : hasCurrency ? color : "#1E3A5F"}
                      opacity={isSelected ? 0.45 : hasCurrency ? 0.25 : 0.18}
                      stroke={isSelected ? color : hasCurrency ? color : "#2A4F7A"}
                      strokeWidth={isSelected ? 2 : 1}
                    />
                    {/* Label */}
                    <text x={region.cx} y={region.cy - 4} textAnchor="middle"
                      fill={isSelected ? "#FFF" : "#94A3B8"} fontSize="11"
                      fontWeight={isSelected ? "700" : "500"} fontFamily="Syne">
                      {region.label}
                    </text>
                    {/* Currency badges */}
                    {region.currencies.slice(0, 2).map((c, i) => (
                      <text key={c} x={region.cx + (i === 0 ? -14 : 14)} y={region.cy + 14}
                        textAnchor="middle" fill={CURRENCY_DATA[c]?.color || "#64748B"}
                        fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
                        {c}
                      </text>
                    ))}
                    {/* Selected ring */}
                    {isSelected && (
                      <circle cx={region.cx} cy={region.cy} r={region.r + 4}
                        fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="4,3" opacity={0.8} />
                    )}
                  </g>
                );
              })}
            </svg>
 
            {/* Selected region currencies */}
            {selectedRegion && (
              <div className="slide-in" style={{ marginTop: 10 }}>
                <div style={{ fontSize: 10, color: "#64748B", letterSpacing: "2px", marginBottom: 6, textTransform: "uppercase" }}>
                  {REGION_PATHS.find(r => r.id === selectedRegion)?.name} — Currencies
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {regionCurrencies.map(code => {
                    const d = CURRENCY_DATA[code];
                    return (
                      <div key={code} className="curr-pill"
                        onClick={() => setSelectedCurrency(code)}
                        style={{
                          background: selectedCurrency === code ? d.color : "rgba(30,58,95,0.6)",
                          color: selectedCurrency === code ? "#050B18" : d.color,
                          border: `1px solid ${d.color}40`,
                          borderRadius: 6, padding: "4px 10px",
                          fontSize: 11, fontWeight: 700,
                          fontFamily: "'JetBrains Mono', monospace",
                        }}>
                        {d.symbol} {code}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
 
          {/* Currency Grid */}
          <div style={{ flex: 1, overflowY: "auto", padding: "14px 20px" }}>
            <div style={{ fontSize: 10, color: "#64748B", letterSpacing: "2px", marginBottom: 12, textTransform: "uppercase" }}>
              All Currencies — Click to Select
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))", gap: 8 }}>
              {Object.entries(CURRENCY_DATA).map(([code, d]) => {
                const isActive = selectedCurrency === code;
                const inrVal = getINRValue(code);
                return (
                  <div key={code} className="curr-pill"
                    onClick={() => setSelectedCurrency(code)}
                    style={{
                      background: isActive
                        ? `linear-gradient(135deg, ${d.color}30, ${d.color}15)`
                        : "rgba(14,22,40,0.8)",
                      border: `1px solid ${isActive ? d.color : "#1E3A5F"}`,
                      borderRadius: 10, padding: "10px 12px",
                      cursor: "pointer",
                      boxShadow: isActive ? `0 0 12px ${d.color}30` : "none",
                    }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 700, fontSize: 13,
                        color: isActive ? d.color : "#94A3B8",
                      }}>{code}</span>
                      <span style={{
                        fontSize: 10, color: d.color,
                        background: `${d.color}20`, borderRadius: 4, padding: "1px 5px",
                        fontFamily: "'JetBrains Mono', monospace",
                      }}>{d.symbol}</span>
                    </div>
                    <div style={{ fontSize: 10, color: "#64748B", marginBottom: 5 }}>{d.name}</div>
                    <div style={{
                      fontSize: 11, fontFamily: "'JetBrains Mono', monospace",
                      color: "#E2E8F0",
                    }}>
                      ₹{loading ? <span className="shimmer" style={{display:"inline-block",width:40,height:10,borderRadius:3}} /> : inrVal}
                    </div>
                    <div style={{ fontSize: 9, color: "#475569", marginTop: 2 }}>
                      {d.countries.length} {d.countries.length === 1 ? "country" : "countries"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
 
        {/* Right Panel */}
        <div style={{
          width: 340,
          borderLeft: "1px solid #1E3A5F",
          display: "flex",
          flexDirection: "column",
          background: "rgba(5,11,24,0.7)",
        }}>
          {/* Selected Currency Header */}
          {selectedCurrency && CURRENCY_DATA[selectedCurrency] && (() => {
            const d = CURRENCY_DATA[selectedCurrency];
            return (
              <div style={{
                padding: "16px 18px 12px",
                borderBottom: "1px solid #1E3A5F",
                background: `linear-gradient(135deg, ${d.color}12, transparent)`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: `linear-gradient(135deg, ${d.color}40, ${d.color}20)`,
                    border: `2px solid ${d.color}60`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 18, fontWeight: 800, color: d.color,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>{d.symbol}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: "#F1F5F9" }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: d.color, fontFamily: "'JetBrains Mono', monospace" }}>{selectedCurrency}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div style={{ background: "rgba(14,22,40,0.8)", borderRadius: 8, padding: "8px 10px", border: "1px solid #1E3A5F" }}>
                    <div style={{ fontSize: 9, color: "#64748B", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 3 }}>1 {selectedCurrency}</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#00C896", fontFamily: "'JetBrains Mono', monospace" }}>
                      ₹{loading ? "..." : getINRValue(selectedCurrency)}
                    </div>
                  </div>
                  <div style={{ background: "rgba(14,22,40,0.8)", borderRadius: 8, padding: "8px 10px", border: "1px solid #1E3A5F" }}>
                    <div style={{ fontSize: 9, color: "#64748B", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 3 }}>1 INR</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: d.color, fontFamily: "'JetBrains Mono', monospace" }}>
                      {loading ? "..." : get1INRIn(selectedCurrency)} {selectedCurrency}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {d.countries.slice(0, 5).map(c => (
                    <span key={c} style={{
                      fontSize: 9, background: `${d.color}15`,
                      border: `1px solid ${d.color}30`, borderRadius: 4,
                      padding: "2px 7px", color: "#94A3B8",
                    }}>{c}</span>
                  ))}
                  {d.countries.length > 5 && (
                    <span style={{ fontSize: 9, color: "#64748B" }}>+{d.countries.length - 5} more</span>
                  )}
                </div>
              </div>
            );
          })()}
 
          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #1E3A5F" }}>
            {[["converter","💱 Convert"],["chat","🤖 AI Chat"]].map(([tab, label]) => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                flex: 1, padding: "10px 0", fontSize: 12, fontWeight: 600,
                background: "none", border: "none", cursor: "pointer",
                color: activeTab === tab ? "#00C896" : "#475569",
                borderBottom: activeTab === tab ? "2px solid #00C896" : "2px solid transparent",
                fontFamily: "'Syne', sans-serif",
                transition: "all 0.2s",
              }}>{label}</button>
            ))}
          </div>
 
          {/* Converter Tab */}
          {activeTab === "converter" && (
            <div style={{ padding: 16, flex: 1, overflowY: "auto" }}>
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 10, color: "#64748B", letterSpacing: "1.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Amount</label>
                <input
                  type="number" value={amount}
                  onChange={e => setAmount(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 8,
                    background: "rgba(14,22,40,0.9)", border: "1px solid #1E3A5F",
                    color: "#F1F5F9", fontSize: 16, fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 600, outline: "none",
                  }}
                />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 10, color: "#64748B", letterSpacing: "1.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>From</label>
                <select value={fromCurr} onChange={e => setFromCurr(e.target.value)} style={{
                  width: "100%", padding: "9px 12px", borderRadius: 8,
                  background: "rgba(14,22,40,0.9)", border: "1px solid #1E3A5F",
                  color: "#F1F5F9", fontSize: 13, fontFamily: "'JetBrains Mono', monospace",
                  outline: "none", cursor: "pointer",
                }}>
                  {Object.entries(CURRENCY_DATA).map(([code, d]) => (
                    <option key={code} value={code}>{code} — {d.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ textAlign: "center", margin: "6px 0", color: "#4B9FFF", fontSize: 18 }}>⇅</div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 10, color: "#64748B", letterSpacing: "1.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>To</label>
                <select value={toCurr} onChange={e => setToCurr(e.target.value)} style={{
                  width: "100%", padding: "9px 12px", borderRadius: 8,
                  background: "rgba(14,22,40,0.9)", border: "1px solid #1E3A5F",
                  color: "#F1F5F9", fontSize: 13, fontFamily: "'JetBrains Mono', monospace",
                  outline: "none", cursor: "pointer",
                }}>
                  {Object.entries(CURRENCY_DATA).map(([code, d]) => (
                    <option key={code} value={code}>{code} — {d.name}</option>
                  ))}
                </select>
              </div>
              {/* Result */}
              <div style={{
                background: "linear-gradient(135deg, #00C89615, #4B9FFF10)",
                border: "1px solid #00C89640",
                borderRadius: 12, padding: 16, textAlign: "center",
              }}>
                <div style={{ fontSize: 11, color: "#64748B", marginBottom: 6 }}>
                  {amount} {fromCurr} =
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#00C896", fontFamily: "'JetBrains Mono', monospace" }}>
                  {loading ? "..." : convertAmount(amount, fromCurr, toCurr)}
                </div>
                <div style={{ fontSize: 13, color: "#94A3B8", marginTop: 4 }}>
                  {CURRENCY_DATA[toCurr]?.symbol} {CURRENCY_DATA[toCurr]?.name}
                </div>
              </div>
              {/* Quick conversions */}
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 10, color: "#64748B", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 8 }}>Quick INR Conversions</div>
                {[["USD","🇺🇸"],["EUR","🇪🇺"],["GBP","🇬🇧"],["JPY","🇯🇵"],["AED","🇦🇪"]].map(([code, flag]) => (
                  <div key={code} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "7px 0", borderBottom: "1px solid #0F2240",
                  }}>
                    <span style={{ fontSize: 12, color: "#94A3B8" }}>{flag} 1 {code}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#00C896", fontFamily: "'JetBrains Mono', monospace" }}>
                      = ₹{loading ? "..." : getINRValue(code)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
 
          {/* Chat Tab */}
          {activeTab === "chat" && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
                {messages.map((m, i) => (
                  <div key={i} className="slide-in" style={{
                    display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                  }}>
                    <div style={{
                      maxWidth: "85%",
                      background: m.role === "user"
                        ? "linear-gradient(135deg, #00C89625, #4B9FFF20)"
                        : "rgba(14,22,40,0.9)",
                      border: `1px solid ${m.role === "user" ? "#00C89640" : "#1E3A5F"}`,
                      borderRadius: m.role === "user" ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
                      padding: "9px 12px",
                      fontSize: 12, lineHeight: 1.6,
                      color: m.role === "user" ? "#E2E8F0" : "#CBD5E1",
                    }}>
                      {m.role === "assistant" && (
                        <div style={{ fontSize: 9, color: "#00C896", letterSpacing: "1.5px", marginBottom: 4, textTransform: "uppercase" }}>
                          🤖 CurrencyWorld AI
                        </div>
                      )}
                      {m.content}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ display: "flex", gap: 4, padding: "8px 12px" }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 6, height: 6, borderRadius: "50%", background: "#00C896",
                        animation: `pulse 1s ${i * 0.2}s infinite`,
                      }} />
                    ))}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              {/* Suggestions */}
              <div style={{ padding: "6px 14px", display: "flex", gap: 6, overflowX: "auto", borderTop: "1px solid #1E3A5F" }}>
                {["1 USD to INR","Euro countries","Strongest currency","1000 INR = ? JPY"].map(s => (
                  <button key={s} onClick={() => setInput(s)} style={{
                    whiteSpace: "nowrap", fontSize: 10, padding: "4px 9px",
                    background: "rgba(14,22,40,0.8)", border: "1px solid #1E3A5F",
                    borderRadius: 6, color: "#64748B", cursor: "pointer",
                    fontFamily: "'Syne', sans-serif",
                    transition: "all 0.2s",
                  }}>{s}</button>
                ))}
              </div>
              <div style={{
                padding: "10px 14px", borderTop: "1px solid #1E3A5F",
                display: "flex", gap: 8, background: "rgba(5,11,24,0.9)",
              }}>
                <input
                  className="chat-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                  placeholder="Ask anything about currencies..."
                  style={{
                    flex: 1, padding: "9px 12px", borderRadius: 8,
                    background: "rgba(14,22,40,0.9)", border: "1px solid #1E3A5F",
                    color: "#F1F5F9", fontSize: 12, fontFamily: "'Syne', sans-serif",
                  }}
                />
                <button onClick={sendMessage} disabled={aiLoading} style={{
                  padding: "9px 14px", borderRadius: 8,
                  background: aiLoading ? "#1E3A5F" : "linear-gradient(135deg, #00C896, #4B9FFF)",
                  border: "none", color: aiLoading ? "#475569" : "#050B18",
                  fontWeight: 700, fontSize: 13, cursor: aiLoading ? "not-allowed" : "pointer",
                  fontFamily: "'Syne', sans-serif",
                }}>→</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}