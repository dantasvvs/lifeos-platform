# Deploy na Vercel

Produção: https://lifeos-platform-blond.vercel.app — o projeto `lifeos-platform` está conectado a este repositório: cada push em `main` publica em produção e cada pull request ganha uma URL de preview.

## Configuração do zero

1. Importe o repositório na Vercel (framework detectado: Next.js; nenhuma configuração extra).
2. Em **Settings → Environment Variables**, defina para Production e Preview:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` — a URL de produção, ex.: `https://lifeos-platform.vercel.app`
   - `AI_PROVIDER` e a chave do provedor (opcional; sem elas a IA mostra “configuração pendente”)
3. Faça o deploy.
4. No Supabase, adicione a URL de produção em **Authentication → URL Configuration** (Site URL e `…/auth/callback` em Redirect URLs).
5. Verifique: página inicial, `/robots.txt`, `/sitemap.xml`, cadastro com confirmação por e-mail, login e `/dashboard`.

As rotas de IA declaram `maxDuration = 60`. Uploads vão direto do navegador para o Supabase Storage, sem passar pelo limite de corpo das funções.
