"use client";

import React, { useState, useRef, useEffect } from "react";
import { GREEN, DARKTEXT, C, FONTS } from "@/lib/brand";
import { buildFallbackSite, applyImages } from "@/lib/siteBuilder";
import type { SiteForm, SiteImages, Site, Lead, GenerateResult } from "@/lib/types";

// ═══════════════════════════════════════════════════════════════
// BrainMatch — app mobile-first (identidade oficial do guia de marca)
// Sites profissionais gerados por IA + gestão de leads
// Símbolo: geometria extraída do PDF vetorial original
// ═══════════════════════════════════════════════════════════════

// ── Símbolo do cérebro (path exato extraído do PDF) ────────────
function Mark({ size = 30, color = GREEN, glow = false, draw = false }) {
  const h = size * 0.77;
  const outer = "M 81.8 15.4 L 51.9 5.9 L 21.4 12.7 L 6.1 41.3 L 11.6 59.5 L 38.9 72.1 L 58 57.1 L 84.3 52.5 L 94 35.8 Z";
  const fold = "M 54.9 19.1 L 71.1 23.4 L 78.5 35.8";
  const drawStyle: React.CSSProperties | undefined = draw
    ? { strokeDasharray: 320, strokeDashoffset: 320, animation: "bmDraw 1.1s ease forwards" }
    : undefined;
  return (
    <svg width={size} height={h} viewBox="0 0 100 77" fill="none"
      style={glow ? { filter: "drop-shadow(0 0 10px rgba(2,242,150,.55))" } : undefined}>
      <path d={outer} stroke={color} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" style={drawStyle} />
      <path d={fold} stroke={color} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// Lettering "BrainMatch" em versalete (iniciais maiores), Montserrat light
function Wordmark({ size = 19, color = C.text }) {
  const small = size * 0.72;
  return (
    <span style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 300, letterSpacing: "0.1em", color, lineHeight: 1, display: "inline-flex", alignItems: "baseline" }}>
      <span style={{ fontSize: size }}>B</span><span style={{ fontSize: small }}>RAIN</span>
      <span style={{ fontSize: size, marginLeft: size * 0.1 }}>M</span><span style={{ fontSize: small }}>ATCH</span>
    </span>
  );
}

const IconUser = ({ s = 18, c = C.muted }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6" />
  </svg>
);
const IconLock = ({ s = 18, c = C.muted }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);

// ── shared ─────────────────────────────────────────────────────
const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <label style={{ display: "block", marginBottom: 20 }}>
    <span style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.muted, letterSpacing: ".04em", marginBottom: 8 }}>{label}</span>
    {hint && <span style={{ display: "block", fontSize: 12, color: C.faint, marginTop: -4, marginBottom: 8 }}>{hint}</span>}
    {children}
  </label>
);
const lineInput: React.CSSProperties = { width: "100%", background: "transparent", border: "none", borderBottom: `1.5px solid ${C.line}`, color: C.text, fontSize: 16, padding: "8px 2px", outline: "none", borderRadius: 0 };
const boxInput: React.CSSProperties = { width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, color: C.text, fontSize: 15, padding: "12px 14px", outline: "none", resize: "vertical" };

function PrimaryBtn({ children, onClick, disabled, full }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; full?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ width: full ? "100%" : undefined, border: "none", borderRadius: 999, background: disabled ? C.surface2 : GREEN, color: disabled ? C.faint : DARKTEXT, fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 16, padding: "15px 24px", cursor: disabled ? "not-allowed" : "pointer", boxShadow: disabled ? "none" : "0 8px 22px rgba(2,242,150,.28)", transition: "transform .12s ease" }}
      onTouchStart={e => !disabled && (e.currentTarget.style.transform = "scale(.97)")}
      onTouchEnd={e => (e.currentTarget.style.transform = "scale(1)")}>
      {children}
    </button>
  );
}
const secBtn: React.CSSProperties = { background: "transparent", border: `1.5px solid ${C.borderGreen}`, borderRadius: 999, color: C.text, fontFamily: "'Montserrat',sans-serif", fontWeight: 600, fontSize: 15, padding: "13px 0", cursor: "pointer" };
const uploadBtn: React.CSSProperties = { width: "100%", background: "transparent", border: `1.5px dashed ${C.borderGreen}`, borderRadius: 14, color: C.mint, fontSize: 14, fontWeight: 500, padding: "14px", cursor: "pointer" };
const card: React.CSSProperties = { background: C.elevated, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16, marginBottom: 12 };

// ── gerador (via endpoint seguro /api/generate) ────────────────
async function generateWithAI(d: SiteForm, imgs: SiteImages, onStatus: (s: string) => void): Promise<GenerateResult> {
  const steps = ["Entendendo seu negócio…", "Escolhendo o layout…", "Escrevendo os textos…", "Montando o site…"];
  let i = 0;
  const tick = setInterval(() => { i = Math.min(i + 1, steps.length - 1); onStatus(steps[i]); }, 1400);
  onStatus(steps[0]);
  const flags = { hasLogo: !!imgs.logo, shotCount: imgs.shots.length };
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ d, ...flags }),
    });
    const data = await res.json();
    clearInterval(tick);
    return { html: applyImages(data.html, imgs), ai: !!data.ai };
  } catch {
    clearInterval(tick);
    return { html: applyImages(buildFallbackSite(d, flags), imgs), ai: false };
  }
}

// ─── Splash ─────────────────────────────────────────────────────
function Splash() {
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, zIndex: 50 }}>
      <Mark size={92} draw />
      <div style={{ animation: "bmIn .6s ease .5s both" }}><Wordmark size={26} /></div>
    </div>
  );
}

// ─── Login (fiel ao mockup do guia) ─────────────────────────────
function Login({ onEnter }: { onEnter: () => void }) {
  const [u, setU] = useState(""), [p, setP] = useState("");
  return (
    <div className="bm-fade" style={{ minHeight: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "32px 30px 40px" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 36 }}>
        <Mark size={64} /><div style={{ marginTop: 16 }}><Wordmark size={24} /></div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22, borderBottom: `1.5px solid ${C.line}`, paddingBottom: 6 }}>
        <IconUser /><input value={u} onChange={e => setU(e.target.value)} placeholder="Usuário" style={{ ...lineInput, border: "none", padding: "4px 0" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 30, borderBottom: `1.5px solid ${C.line}`, paddingBottom: 6 }}>
        <IconLock /><input value={p} onChange={e => setP(e.target.value)} type="password" placeholder="Senha" style={{ ...lineInput, border: "none", padding: "4px 0" }} />
      </div>
      <PrimaryBtn full onClick={onEnter}>Entrar</PrimaryBtn>
      <div style={{ textAlign: "center", color: C.faint, fontSize: 12, margin: "20px 0 14px" }}>ou continue com</div>
      <button onClick={onEnter} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", background: "#1877F2", color: "#fff", border: "none", borderRadius: 12, padding: "13px", fontWeight: 600, fontSize: 14, cursor: "pointer", marginBottom: 10 }}>
        <b style={{ fontFamily: "Georgia, serif" }}>f</b> Entrar com Facebook
      </button>
      <button onClick={onEnter} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", background: "#DB4437", color: "#fff", border: "none", borderRadius: 12, padding: "13px", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
        <b>G</b> Entrar com Google
      </button>
      <div style={{ textAlign: "center", marginTop: 26, color: C.muted, fontSize: 13 }}>
        Não tem conta? <span onClick={onEnter} style={{ color: C.green, fontWeight: 600, cursor: "pointer" }}>Criar agora</span>
      </div>
    </div>
  );
}

// ─── Criar (overlay) ────────────────────────────────────────────
function CreateFlow({ onClose, onPublished }: { onClose: () => void; onPublished: (d: SiteForm) => void }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<SiteForm>({ business: "", segment: "", headline: "", about: "", services: "", cta: "Fale no WhatsApp", contact: "", phone: "", vibe: "moderno e elegante" });
  const [logo, setLogo] = useState<string | null>(null), [shots, setShots] = useState<string[]>([]);
  const [phase, setPhase] = useState("form"), [status, setStatus] = useState(""), [result, setResult] = useState<GenerateResult | null>(null);
  const [view, setView] = useState("preview"), [copied, setCopied] = useState(false);
  const logoRef = useRef<HTMLInputElement>(null), shotRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof SiteForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });
  const readFile = (file: File, cb: (r: string) => void) => { const r = new FileReader(); r.onload = () => cb(r.result as string); r.readAsDataURL(file); };

  const go = async () => { setPhase("generating"); const out = await generateWithAI(d, { logo, shots }, setStatus); setResult(out); setPhase("result"); };
  const blobUrl = () => URL.createObjectURL(new Blob([result!.html], { type: "text/html" }));
  const download = () => { const a = document.createElement("a"); a.href = blobUrl(); a.download = `${(d.business || "site").toLowerCase().replace(/\s+/g, "-")}.html`; a.click(); };
  const openTab = () => window.open(blobUrl(), "_blank");
  const copy = async () => { try { await navigator.clipboard.writeText(result!.html); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch (e) {} };

  const Bar = ({ title }: { title: string }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 16px 12px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: C.bg, zIndex: 5 }}>
      <button onClick={onClose} aria-label="Fechar" style={{ background: "transparent", border: "none", color: C.text, fontSize: 24, cursor: "pointer", lineHeight: 1, width: 28 }}>×</button>
      <span style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 17 }}>{title}</span>
    </div>
  );

  let inner;
  if (phase === "generating") {
    inner = (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 30 }}>
        <div style={{ position: "relative", width: 130, height: 120, marginBottom: 30 }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 120, height: 110, borderRadius: "50%", background: GREEN, filter: "blur(30px)", animation: "bmAura 2.4s ease-in-out infinite" }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", animation: "bmFloat 2.4s ease-in-out infinite" }}><Mark size={74} glow /></div>
        </div>
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 18, color: C.text, marginBottom: 8 }}>Gerando seu site</div>
        <div style={{ color: C.muted, fontSize: 14, minHeight: 20 }}>{status}</div>
      </div>
    );
  } else if (phase === "result" && result) {
    inner = (
      <div className="bm-fade" style={{ padding: "16px" }}>
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 22, color: C.text }}>Seu site ficou pronto</div>
        <div style={{ fontSize: 13, color: result.ai ? C.green : "#FBBF24", margin: "6px 0 16px" }}>{result.ai ? "✦ Gerado por IA a partir das suas respostas" : "✦ Gerado por modelo local (IA indisponível agora)"}</div>
        <div style={{ display: "flex", gap: 6, background: C.surface, borderRadius: 999, padding: 4, marginBottom: 14 }}>
          {["preview", "code"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ flex: 1, border: "none", borderRadius: 999, padding: "9px 0", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Montserrat',sans-serif", background: view === v ? GREEN : "transparent", color: view === v ? DARKTEXT : C.muted }}>{v === "preview" ? "Visualizar" : "Código"}</button>
          ))}
        </div>
        {view === "preview" ? (
          <div style={{ background: "#000", borderRadius: 28, padding: 8, border: `1px solid ${C.surface2}`, boxShadow: "0 20px 50px rgba(0,0,0,.4)" }}>
            <div style={{ height: 18, display: "flex", justifyContent: "center", alignItems: "center" }}><div style={{ width: 50, height: 5, borderRadius: 3, background: "#333" }} /></div>
            <iframe title="preview" srcDoc={result.html} style={{ width: "100%", height: 440, border: "none", borderRadius: 20, background: "#fff" }} />
          </div>
        ) : (
          <pre style={{ background: C.deep, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, fontSize: 11, lineHeight: 1.5, color: C.muted, overflow: "auto", maxHeight: 440, whiteSpace: "pre-wrap" }}>{result.html}</pre>
        )}
        <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
          <PrimaryBtn full onClick={() => onPublished(d)}>Publicar site</PrimaryBtn>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={openTab} style={{ flex: 1, ...secBtn }}>Abrir em nova aba</button>
            <button onClick={copy} style={{ flex: 1, ...secBtn }}>{copied ? "Copiado ✓" : "Copiar HTML"}</button>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={download} style={{ flex: 1, ...secBtn }}>Baixar HTML</button>
            <button onClick={() => { setPhase("form"); setStep(0); }} style={{ flex: 1, ...secBtn }}>Refazer</button>
          </div>
        </div>
      </div>
    );
  } else {
    const steps = [
      { title: "Sobre o negócio", body: (<>
        <Field label="Nome do negócio"><input style={lineInput} value={d.business} onChange={set("business")} placeholder="Ex.: Studio Aurora" /></Field>
        <Field label="Área de atuação"><input style={lineInput} value={d.segment} onChange={set("segment")} placeholder="Fotografia, Advocacia, Estética…" /></Field>
        <Field label="Frase de destaque" hint="A primeira coisa que o visitante lê"><input style={lineInput} value={d.headline} onChange={set("headline")} placeholder="Momentos que duram para sempre" /></Field>
        <Field label="Sobre o negócio"><textarea style={{ ...boxInput, minHeight: 92 }} value={d.about} onChange={set("about")} placeholder="O que você faz e para quem, em poucas linhas" /></Field>
      </>) },
      { title: "Conteúdo e imagens", body: (<>
        <Field label="Serviços ou diferenciais" hint="Separe por vírgula — viram cards no site"><input style={lineInput} value={d.services} onChange={set("services")} placeholder="Ensaios, Casamentos, Eventos" /></Field>
        <Field label="Estilo visual"><select style={lineInput} value={d.vibe} onChange={set("vibe")}>{["moderno e elegante", "minimalista", "vibrante e jovem", "clássico e sofisticado", "tech e arrojado"].map(o => <option key={o} value={o} style={{ background: C.elevated }}>{o}</option>)}</select></Field>
        <Field label="Logo (opcional)"><button onClick={() => logoRef.current?.click()} style={uploadBtn}>{logo ? "Trocar logo ✓" : "Enviar logo"}</button><input ref={logoRef} type="file" accept="image/*" hidden onChange={e => e.target.files?.[0] && readFile(e.target.files[0], setLogo)} /></Field>
        <Field label="Fotos do trabalho (opcional)" hint="Aparecem no site gerado">
          <button onClick={() => shotRef.current?.click()} style={uploadBtn}>Adicionar fotos {shots.length ? `(${shots.length})` : ""}</button>
          <input ref={shotRef} type="file" accept="image/*" multiple hidden onChange={e => Array.from(e.target.files || []).slice(0, 4).forEach(f => readFile(f, src => setShots(s => [...s, src].slice(0, 4))))} />
          {shots.length > 0 && <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>{shots.map((s, i) => <img key={i} src={s} alt="" style={{ width: 54, height: 54, objectFit: "cover", borderRadius: 10, border: `1px solid ${C.border}` }} />)}</div>}
        </Field>
      </>) },
      { title: "Contato e ação", body: (<>
        <Field label="Chamada para contato"><input style={lineInput} value={d.contact} onChange={set("contact")} placeholder="Peça seu orçamento sem compromisso" /></Field>
        <Field label="Texto do botão (CTA)"><input style={lineInput} value={d.cta} onChange={set("cta")} placeholder="Fale no WhatsApp" /></Field>
        <Field label="WhatsApp" hint="Só números, com DDD"><input style={lineInput} value={d.phone} onChange={set("phone")} placeholder="11999998888" inputMode="numeric" /></Field>
      </>) },
    ];
    const last = step === steps.length - 1;
    inner = (
      <div style={{ padding: "16px" }}>
        <div style={{ fontSize: 14, color: C.muted, marginBottom: 18 }}>Responda algumas perguntas. A IA monta o resto.</div>
        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>{steps.map((_, i) => <div key={i} style={{ flex: 1, height: 4, borderRadius: 3, background: i <= step ? GREEN : C.surface2, transition: "background .3s" }} />)}</div>
        <div className="bm-fade" key={step}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.green, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 16 }}>Etapa {step + 1} de {steps.length} · {steps[step].title}</div>
          {steps[step].body}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          {step > 0 && <button onClick={() => setStep(step - 1)} style={{ ...secBtn, flex: "0 0 auto", paddingLeft: 26, paddingRight: 26 }}>Voltar</button>}
          {!last ? <div style={{ flex: 1 }}><PrimaryBtn full disabled={step === 0 && !d.business} onClick={() => setStep(step + 1)}>Continuar</PrimaryBtn></div>
            : <div style={{ flex: 1 }}><PrimaryBtn full onClick={go}>Gerar site ✦</PrimaryBtn></div>}
        </div>
      </div>
    );
  }

  return (
    <div className="bm-sheet" style={{ position: "absolute", inset: 0, background: C.bg, zIndex: 40, display: "flex", flexDirection: "column" }}>
      <Bar title={phase === "result" ? "Pré-visualização" : "Criar site"} />
      <div style={{ flex: 1, overflowY: "auto" }}>{inner}</div>
    </div>
  );
}

// ─── Telas ──────────────────────────────────────────────────────
const Header = ({ title, sub }: { title: string; sub: string }) => (
  <div style={{ marginBottom: 18 }}>
    <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 23, color: C.text, letterSpacing: "-.01em" }}>{title}</div>
    <div style={{ fontSize: 14, color: C.muted, marginTop: 4 }}>{sub}</div>
  </div>
);
const Stat = ({ n, l }: { n: React.ReactNode; l: string }) => (<div><div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 18, color: C.text }}>{n}</div><div style={{ fontSize: 11, color: C.faint }}>{l}</div></div>);

function HomeScreen({ sites, leads, onCreate }: { sites: Site[]; leads: Lead[]; onCreate: () => void }) {
  const totalViews = sites.reduce((a, s) => a + (s.views || 0), 0);
  const totalLeads = sites.reduce((a, s) => a + (s.leads || 0), 0);
  return (
    <div style={{ padding: "8px 16px 24px" }}>
      <Header title="Início" sub="Bom te ver de volta" />
      <div onClick={onCreate} style={{ ...card, background: GREEN, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(12,39,28,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}><Mark size={26} color={DARKTEXT} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 16, color: DARKTEXT }}>Criar um novo site</div>
          <div style={{ fontSize: 13, color: "rgba(12,39,28,.75)" }}>Pronto em minutos, com IA</div>
        </div>
        <span style={{ color: DARKTEXT, fontSize: 22, fontWeight: 700 }}>+</span>
      </div>
      <div style={{ display: "flex", gap: 10, margin: "4px 0 16px" }}>
        <Mini n={sites.length} l="sites" /><Mini n={totalViews.toLocaleString("pt-BR")} l="visitas" /><Mini n={totalLeads} l="leads" />
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: ".06em", textTransform: "uppercase", margin: "8px 4px 10px" }}>Últimos contatos</div>
      {leads.slice(0, 3).map((l, i) => <LeadRow key={i} l={l} />)}
    </div>
  );
}
const Mini = ({ n, l }: { n: React.ReactNode; l: string }) => (<div style={{ ...card, flex: 1, marginBottom: 0, textAlign: "center", padding: "14px 8px" }}><div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: 20, color: C.green }}>{n}</div><div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{l}</div></div>);
const LeadRow = ({ l }: { l: Lead }) => (
  <div style={{ ...card, display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ width: 40, height: 40, borderRadius: "50%", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: DARKTEXT, flex: "0 0 auto", fontFamily: "'Montserrat',sans-serif" }}>{l.name[0]}</div>
    <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: 15, color: C.text }}>{l.name}</div><div style={{ fontSize: 13, color: C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.msg}</div></div>
    <div style={{ fontSize: 11, color: C.faint, flex: "0 0 auto" }}>{l.when}</div>
  </div>
);

function SitesScreen({ sites, onCreate }: { sites: Site[]; onCreate: () => void }) {
  return (
    <div style={{ padding: "8px 16px 24px" }}>
      <Header title="Meus sites" sub={`${sites.length} ${sites.length === 1 ? "site publicado" : "sites publicados"}`} />
      {sites.length === 0 ? (
        <div style={{ textAlign: "center", padding: "44px 30px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, opacity: .5 }}><Mark size={48} color={C.surface2} /></div>
          <div style={{ fontWeight: 700, fontSize: 16, color: C.text, marginBottom: 6, fontFamily: "'Montserrat',sans-serif" }}>Nenhum site ainda</div>
          <div style={{ fontSize: 14, color: C.muted, marginBottom: 20 }}>Crie seu primeiro site — leva uns minutos.</div>
          <PrimaryBtn onClick={onCreate}>Criar site ✦</PrimaryBtn>
        </div>
      ) : sites.map((s, i) => (
        <div key={i} style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div><div style={{ fontWeight: 700, fontSize: 16, color: C.text, fontFamily: "'Montserrat',sans-serif" }}>{s.name}</div><div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{s.domain}</div></div>
            <span style={{ fontSize: 11, fontWeight: 700, color: DARKTEXT, background: GREEN, padding: "4px 10px", borderRadius: 999 }}>No ar</span>
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 14 }}><Stat n={s.views} l="visitas" /><Stat n={s.leads} l="leads" /><Stat n={s.conv} l="conversão" /></div>
        </div>
      ))}
    </div>
  );
}

function LeadsScreen({ leads }: { leads: Lead[] }) {
  const week = [4, 7, 5, 9, 6, 11, 8]; const max = Math.max(...week);
  return (
    <div style={{ padding: "8px 16px 24px" }}>
      <Header title="Leads" sub="Contatos capturados pelos seus sites" />
      <div style={{ ...card, paddingBottom: 18 }}>
        <div style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>Últimos 7 dias</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 90 }}>
          {week.map((v, i) => (<div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}><div style={{ width: "100%", height: `${(v / max) * 72}px`, borderRadius: 5, background: GREEN, opacity: .45 + (v / max) * .55 }} /><span style={{ fontSize: 10, color: C.faint }}>{["S", "T", "Q", "Q", "S", "S", "D"][i]}</span></div>))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, margin: "4px 0 18px" }}><Mini n={leads.length} l="leads no total" /><Mini n="2,3 min" l="tempo médio" /></div>
      {leads.map((l, i) => <LeadRow key={i} l={l} />)}
    </div>
  );
}

function AccountScreen({ onLogout }: { onLogout: () => void }) {
  return (
    <div style={{ padding: "8px 16px 24px" }}>
      <Header title="Conta" sub="Plano e preferências" />
      <div style={{ ...card, background: GREEN, border: "none" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(12,39,28,.7)", letterSpacing: ".08em" }}>PLANO ATUAL</div>
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 800, fontSize: 26, color: DARKTEXT, marginTop: 4 }}>Profissional</div>
        <div style={{ fontSize: 13, color: "rgba(12,39,28,.85)", marginTop: 6 }}>Sites ilimitados · domínio próprio · leads e métricas</div>
      </div>
      {[["Editar marca e logo", "◭"], ["Domínio personalizado", "⬡"], ["Integrações (WhatsApp, e-mail)", "⟐"], ["Equipe e acessos", "◎"], ["Ajuda e suporte", "?"]].map(([t, ic]) => (
        <div key={t} style={{ ...card, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}><span style={{ fontSize: 17, color: C.green, width: 22, textAlign: "center" }}>{ic}</span><span style={{ flex: 1, fontSize: 15, color: C.text }}>{t}</span><span style={{ color: C.faint }}>›</span></div>
      ))}
      <button onClick={onLogout} style={{ ...secBtn, width: "100%", marginTop: 8 }}>Sair</button>
    </div>
  );
}

// ─── App shell ──────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("splash"); // splash | login | app
  const [tab, setTab] = useState("home");
  const [creating, setCreating] = useState(false);
  const [sites, setSites] = useState<Site[]>([{ name: "Studio Aurora", domain: "studioaurora.brainmatch.site", views: 1240, leads: 38, conv: "3,1%" }]);
  const [leads] = useState<Lead[]>([
    { name: "Marina Costa", msg: "Gostaria de um orçamento para ensaio", when: "2h" },
    { name: "Rafael Lima", msg: "Vocês atendem aos fins de semana?", when: "5h" },
    { name: "Bruna Alves", msg: "Quero agendar uma visita", when: "1d" },
  ]);

  useEffect(() => { if (screen === "splash") { const t = setTimeout(() => setScreen("login"), 1900); return () => clearTimeout(t); } }, [screen]);

  const onPublished = (d: SiteForm) => {
    const name = d.business || "Novo site";
    setSites(s => [{ name, domain: `${name.toLowerCase().replace(/\s+/g, "")}.brainmatch.site`, views: 0, leads: 0, conv: "—" }, ...s]);
    setCreating(false); setTab("sites");
  };
  const openCreate = () => setCreating(true);

  const tabs = [
    { id: "home", label: "Início", icon: "⌂" },
    { id: "sites", label: "Sites", icon: "◍" },
    { id: "leads", label: "Leads", icon: "◎" },
    { id: "account", label: "Conta", icon: "○" },
  ];

  return (
    <div style={{ background: C.deep, minHeight: "100vh", display: "flex", justifyContent: "center" }}>
      <style>{FONTS}</style>
      <div style={{ width: "100%", maxWidth: 440, minHeight: "100vh", background: C.bg, position: "relative", fontFamily: "'Montserrat', system-ui, sans-serif", color: C.text, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {screen === "splash" && <Splash />}
        {screen === "login" && <div style={{ flex: 1, overflowY: "auto" }}><Login onEnter={() => setScreen("app")} /></div>}

        {screen === "app" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 16px 12px", position: "sticky", top: 0, background: `${C.bg}f2`, backdropFilter: "blur(10px)", zIndex: 10, borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Mark size={28} /><Wordmark size={18} /></div>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: DARKTEXT }}>EU</div>
            </div>

            <div style={{ flex: 1, overflowY: "auto", paddingBottom: 88 }}>
              {tab === "home" && <HomeScreen sites={sites} leads={leads} onCreate={openCreate} />}
              {tab === "sites" && <SitesScreen sites={sites} onCreate={openCreate} />}
              {tab === "leads" && <LeadsScreen leads={leads} />}
              {tab === "account" && <AccountScreen onLogout={() => { setScreen("login"); setTab("home"); }} />}
            </div>

            {/* nav com FAB central (padrão do guia) */}
            <div style={{ position: "absolute", bottom: 0, width: "100%", background: `${C.elevated}f7`, backdropFilter: "blur(14px)", borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "8px 6px 14px", zIndex: 20 }}>
              {tabs.slice(0, 2).map(t => <NavBtn key={t.id} t={t} on={tab === t.id} go={() => setTab(t.id)} />)}
              <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
                <button onClick={openCreate} aria-label="Criar site" style={{ width: 56, height: 56, borderRadius: "50%", background: GREEN, border: `4px solid ${C.bg}`, color: DARKTEXT, fontSize: 28, fontWeight: 700, cursor: "pointer", marginTop: -28, boxShadow: "0 8px 20px rgba(2,242,150,.4)", lineHeight: 1 }}>+</button>
              </div>
              {tabs.slice(2).map(t => <NavBtn key={t.id} t={t} on={tab === t.id} go={() => setTab(t.id)} />)}
            </div>

            {creating && <CreateFlow onClose={() => setCreating(false)} onPublished={onPublished} />}
          </>
        )}
      </div>
    </div>
  );
}

const NavBtn = ({ t, on, go }: { t: { id: string; label: string; icon: string }; on: boolean; go: () => void }) => (
  <button onClick={go} style={{ flex: 1, border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer", padding: "6px 0" }}>
    <span style={{ fontSize: 19, color: on ? GREEN : C.faint, lineHeight: 1 }}>{t.icon}</span>
    <span style={{ fontSize: 11, fontWeight: on ? 700 : 500, color: on ? C.text : C.faint }}>{t.label}</span>
  </button>
);
