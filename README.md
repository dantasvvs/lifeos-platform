# LIFEOS

Plataforma inteligente de gestão tecnológica pessoal e profissional.

**Acesse:** [lifeos-platform-blond.vercel.app](https://lifeos-platform-blond.vercel.app)

O LIFEOS registra os equipamentos e componentes de uma pessoa, guarda notas fiscais e garantias com alertas de vencimento, compara produtos antes da compra, conduz diagnósticos de problemas e oferece um assistente de IA que consulta esses dados — com permissões definidas pelo usuário e confirmação explícita antes de qualquer alteração.

## Módulos

| Módulo | Rota | Estado |
| --- | --- | --- |
| Visão geral | `/dashboard` | Funcional |
| LIFEOS AI | `/dashboard/ai` | Funcional (requer chave de provedor) |
| Tech Center | `/dashboard/dispositivos` | Funcional |
| Smart Buy | `/dashboard/compras` | Funcional (análise por IA opcional) |
| Tech Fix | `/dashboard/diagnosticos` | Funcional (roteiro básico sem IA; passos guiados com IA) |
| Protect | `/dashboard/protect`, `/documentos`, `/garantias` | Funcional |
| Digital Hub, Monitor, Insights | `/dashboard/servicos`, `/monitor`, `/insights` | Em desenvolvimento (páginas informativas, sem funcionalidade simulada) |

## Stack

- **Next.js 16** (App Router, Cache Components, Partial Prefetching, Turbopack) · React 19 · TypeScript
- **Tailwind CSS v4** com tokens próprios (`src/app/globals.css`) · Lucide · Geist
- **Supabase**: Postgres, Auth, Storage privado, Row Level Security
- **Zod** para validação no servidor
- **IA** independente de provedor: Gemini, Groq, OpenRouter ou Vercel AI Gateway (API compatível com OpenAI)
- **Vitest** (unidade) e **Playwright** (ponta a ponta)

## Como rodar localmente

Requisitos: Node.js 22+ e um projeto Supabase.

```bash
npm install
cp .env.example .env.local      # preencha as variáveis
npm run dev                     # http://localhost:3000
```

### Banco de dados

As migrações versionadas ficam em `supabase/migrations/` e devem ser aplicadas em ordem:

```bash
npx supabase link --project-ref <ref>
npx supabase db push
```

Ou cole cada arquivo no SQL Editor do Supabase, na ordem do nome.

### Variáveis de ambiente

| Variável | Onde | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | pública | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | pública | Chave publicável (o acesso é controlado por RLS) |
| `NEXT_PUBLIC_SITE_URL` | pública | URL canônica (sitemap, Open Graph, e-mails) |
| `AI_PROVIDER` | servidor | `gemini`, `groq`, `openrouter` ou `gateway` |
| `GEMINI_API_KEY` / `GROQ_API_KEY` / `OPENROUTER_API_KEY` / `AI_GATEWAY_API_KEY` | servidor | Chave do provedor escolhido |
| `AI_MODEL`, `AI_MODEL_<TAREFA>` | servidor | Modelo (opcional) |
| `AI_FALLBACK_PROVIDER`, `AI_FALLBACK_MODEL` | servidor | Provedor reserva (opcional) |

Chaves de IA nunca usam o prefixo `NEXT_PUBLIC_`. Sem chave configurada, o produto continua funcionando e as telas de IA exibem “configuração pendente” — nenhuma resposta é simulada.

## Scripts

| Comando | Ação |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sem emitir |
| `npm test` | Testes de unidade (Vitest) |
| `npm run test:e2e` | Testes ponta a ponta (Playwright) — veja [docs/TESTING.md](docs/TESTING.md) |

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md) — estrutura, dados, segurança
- [Integrações](docs/INTEGRATIONS.md) — Supabase e provedores de IA
- [Deploy](docs/DEPLOY.md) — Vercel e configuração do Supabase Auth
- [Testes](docs/TESTING.md)

## Limitações conhecidas

- Preços e especificações de produtos são informados pelo usuário; o LIFEOS não consulta lojas.
- Extração automática de dados de documentos funciona com imagens e texto; PDFs são armazenados, mas não lidos pela IA.
- Planos pagos são exibidos, mas não há cobrança integrada.
- Digital Hub, Monitor e Insights ainda não estão implementados.

## Licença

Todos os direitos reservados.
