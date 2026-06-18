import { NextResponse } from "next/server";
import { buildFallbackSite, buildImageNote } from "@/lib/siteBuilder";
import type { SiteForm } from "@/lib/types";

export const runtime = "nodejs";

// Proxy seguro da geração de sites. A ANTHROPIC_API_KEY vive só no servidor;
// sem ela (ou em caso de erro), respondemos com o gerador local.
export async function POST(req: Request) {
  const { d = {}, hasLogo = false, shotCount = 0 } = await req
    .json()
    .catch(() => ({})) as { d?: Partial<SiteForm>; hasLogo?: boolean; shotCount?: number };

  const fallback = () =>
    NextResponse.json({ html: buildFallbackSite(d, { hasLogo, shotCount }), ai: false });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fallback();

  const imgNote = buildImageNote(hasLogo, shotCount);
  const prompt = `Você é um web designer sênior. Gere UMA landing page profissional, responsiva e completa em UM único arquivo HTML (CSS inline no <head>, sem JS, sem libs externas, sem comentários). Em português. Escolha uma paleta coesa e elegante adequada ao segmento e ao estilo pedido; capriche em hierarquia tipográfica, espaçamento e contraste.

Negócio: ${d.business || "—"}
Segmento: ${d.segment || "—"}
Frase de destaque: ${d.headline || "—"}
Sobre: ${d.about || "—"}
Serviços (cada um vira um card): ${d.services || "—"}
Chamada de contato: ${d.contact || "—"}
Botão principal (CTA): ${d.cta || "Fale conosco"}
WhatsApp: ${d.phone || "—"}
Estilo visual: ${d.vibe || "moderno e elegante"}

${imgNote ? `Use EXATAMENTE estes placeholders nos atributos src das imagens, sem aspas extras: ${imgNote}.` : "Não use tags <img> (não há imagens)."}
Estrutura: cabeçalho com nome + CTA; hero com headline e CTA; seção de serviços em cards; seção de contato com botão de WhatsApp (link https://wa.me/<numero>); rodapé. Fonte Montserrat. Mobile-first. Responda SOMENTE com o HTML, começando em <!doctype html>.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return fallback();
    const data = await res.json();
    const html = (data.content || [])
      .map((b: { text?: string }) => b.text || "")
      .join("")
      .trim()
      .replace(/^```html\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    if (!html.toLowerCase().includes("<!doctype") || !html.toLowerCase().includes("</html>"))
      return fallback();
    return NextResponse.json({ html, ai: true });
  } catch {
    return fallback();
  }
}
