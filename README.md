# BrainMatch

App mobile-first (PWA) para **gerar sites profissionais com IA** + **dashboard** de métricas e **CRM** de leads. Next.js (App Router) + Supabase.

## Stack

- **Next.js 15** (App Router, React 19) — PWA instalável (manifest + service worker).
- **Geração de sites via IA** num endpoint server-side seguro (`/api/generate`) — a chave da Anthropic nunca chega ao navegador; sem chave, cai num gerador local (fallback).
- **Supabase** — auth, persistência de sites/leads e CRM (fase 2, já preparado em `lib/supabase`).

## Publicar (link público)

Como é Next.js, o deploy natural é a **Vercel** — ela builda direto do repositório no GitHub:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FIsmaelFontoura%2Fgit-practice)

1. Importe o repositório `IsmaelFontoura/git-practice` na Vercel (framework detectado automaticamente: Next.js).
2. **Importante:** o código está na branch `claude/ai-website-builder-crm-c1q87n`. Defina-a como *Production Branch* nas configurações do projeto na Vercel, **ou** faça merge dela na branch padrão antes do deploy.
3. (Opcional) Em *Environment Variables*, adicione `ANTHROPIC_API_KEY` para ligar a geração por IA real. Sem ela, o site sobe e usa o gerador local.

O app sobe sem nenhuma variável de ambiente — leva ~1 min e gera uma URL pública `https://<projeto>.vercel.app`.

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha o que tiver (tudo é opcional para subir)
npm run dev                  # http://localhost:3000
```

Sem `ANTHROPIC_API_KEY`, a geração usa o modelo local automaticamente — o app sobe e navega normalmente.

## Estrutura

```
app/
  layout.tsx          # shell, metadata PWA, registro do service worker
  page.tsx            # renderiza o app BrainMatch
  manifest.ts         # manifest PWA (Next metadata route)
  api/generate/route.ts  # proxy seguro da geração (Anthropic ou fallback)
components/
  BrainMatch.tsx      # UI completa (splash, login, home, sites, leads, conta, criar)
lib/
  brand.ts            # paleta, fontes e tokens da marca
  siteBuilder.ts      # gerador local + aplicação de imagens (cliente e servidor)
  types.ts            # modelos compartilhados
  supabase/client.ts  # cliente Supabase (fase 2)
public/
  icon.svg, sw.js     # ícone e service worker
```

## Variáveis de ambiente

| Variável | Onde | Para quê |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | servidor | gerar sites com IA (sem ela, usa fallback) |
| `ANTHROPIC_MODEL` | servidor | modelo usado (default `claude-sonnet-4-6`) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | cliente | auth e dados (fase 2) |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor | operações privilegiadas (fase 2) |

## Roadmap

- **Fase 1 (atual):** scaffold PWA + protótipo portado, geração de IA já segura no servidor. Dados de sites/leads ainda mock.
- **Fase 2:** Supabase (auth real + login social, persistência de sites e leads). Hospedagem dos sites gerados com subdomínio e captura de leads de volta para o CRM.
- **Fase 3:** CRM com pipeline por estágios, anotações e follow-up; dashboard com funil de conversão; edição do site por conversa ("chat-to-edit"); templates por segmento.
