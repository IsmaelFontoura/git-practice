import type { SiteForm, SiteImages } from "./types";

// ── gerador local (fallback) ───────────────────────────────────
// Emite placeholders {{LOGO}} / {{IMG1}} para que applyImages cuide das
// imagens no cliente — assim o resultado da IA e o fallback têm o mesmo
// formato e nenhum data-url precisa trafegar até o servidor.
export function buildFallbackSite(
  d: Partial<SiteForm>,
  { hasLogo = false, shotCount = 0 }: { hasLogo?: boolean; shotCount?: number } = {}
): string {
  const logo = hasLogo ? "{{LOGO}}" : "";
  const hero = shotCount > 0 ? "{{IMG1}}" : "";
  const services = (d.services || "Qualidade, Confiança, Agilidade").split(",").slice(0, 3);
  return `<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.business || "Meu negócio"}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;700;800&display=swap" rel="stylesheet">
<style>:root{--a:#02F296;--ink:#15272E;--mut:#5d6b6e}*{margin:0;box-sizing:border-box;font-family:'Montserrat',system-ui,sans-serif}body{color:var(--ink);line-height:1.55}.wrap{max-width:920px;margin:0 auto;padding:0 22px}header{display:flex;align-items:center;justify-content:space-between;padding:18px 0}.brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.03em}.brand img{height:34px;border-radius:8px}.hero{padding:64px 0 56px;text-align:center;background:radial-gradient(circle at 50% 0,rgba(2,242,150,.16),transparent 62%)}.hero h1{font-size:clamp(30px,7vw,52px);line-height:1.05;letter-spacing:-.02em;font-weight:800}.hero p{color:var(--mut);font-size:18px;max-width:560px;margin:18px auto 28px}.cta{display:inline-block;background:var(--a);color:var(--ink);text-decoration:none;font-weight:700;padding:14px 28px;border-radius:999px}.shot{width:100%;max-width:720px;border-radius:18px;margin:36px auto 0;display:block;box-shadow:0 20px 50px rgba(0,0,0,.14)}.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));padding:56px 0}.card{border:1px solid #e7eceb;border-radius:16px;padding:24px}.card h3{font-size:18px;margin-bottom:8px}.card p{color:var(--mut);font-size:15px}.band{background:var(--ink);color:#fff;text-align:center;padding:56px 22px;border-radius:24px;margin:24px 0}.band h2{font-size:28px;margin-bottom:14px;font-weight:700}footer{color:var(--mut);font-size:14px;text-align:center;padding:36px 0}</style></head><body>
<div class="wrap"><header><div class="brand">${logo ? `<img src="${logo}" alt="">` : ""}${d.business || "Meu negócio"}</div><a class="cta" style="padding:9px 18px;font-size:14px" href="#c">${d.cta || "Contato"}</a></header></div>
<section class="hero"><div class="wrap"><h1>${d.headline || d.business || "Bem-vindo"}</h1><p>${d.about || "Atendimento profissional, do jeito que você precisa."}</p><a class="cta" href="#c">${d.cta || "Fale conosco"}</a>${hero ? `<img class="shot" src="${hero}" alt="">` : ""}</div></section>
<div class="wrap"><div class="grid">${services.map(s => `<div class="card"><h3>${s.trim()}</h3><p>O que torna o nosso trabalho diferente para você.</p></div>`).join("")}</div>
<div class="band" id="c"><h2>${d.cta || "Vamos conversar?"}</h2><p style="opacity:.82;margin-bottom:18px">${d.contact || "Entre em contato e receba uma proposta."}</p><a class="cta" href="${d.phone ? `https://wa.me/${d.phone.replace(/\D/g, "")}` : "#"}">Chamar no WhatsApp</a></div>
<footer>© ${new Date().getFullYear()} ${d.business || "Meu negócio"} · feito com BrainMatch</footer></div></body></html>`;
}

// Substitui os placeholders pelas imagens reais (data-urls) no cliente.
export function applyImages(html: string, imgs: SiteImages): string {
  let out = html.replaceAll("{{LOGO}}", imgs.logo || "");
  imgs.shots.forEach((src, k) => { out = out.replaceAll(`{{IMG${k + 1}}}`, src || ""); });
  return out.replace(/\{\{IMG\d+\}\}/g, imgs.shots[0] || "");
}

// Monta a nota de placeholders disponíveis para a IA.
export function buildImageNote(hasLogo: boolean, shotCount: number): string {
  return [
    hasLogo ? "{{LOGO}} = logo da marca" : null,
    ...Array.from({ length: shotCount }, (_, k) => `{{IMG${k + 1}}} = foto do negócio`),
  ].filter(Boolean).join("; ");
}
