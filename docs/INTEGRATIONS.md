# Integrações

## Supabase

1. Crie um projeto em supabase.com.
2. Aplique as migrações de `supabase/migrations/` em ordem.
3. Em **Project Settings → API**, copie a URL e a chave publicável para `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Em **Authentication → URL Configuration**:
   - *Site URL*: a URL pública do app.
   - *Redirect URLs*: `https://SEU-DOMINIO/auth/callback` (e `http://localhost:3000/auth/callback` para desenvolvimento).
5. Em **Authentication → Emails**, configure um SMTP próprio (Resend, SES, Postmark…). O SMTP padrão do Supabase só entrega para membros da equipe do projeto e tem limite baixo — sem SMTP próprio, cadastros públicos não recebem o e-mail de confirmação.

Nenhuma chave de serviço (`service_role`) é usada pelo app.

## Provedores de IA

Defina `AI_PROVIDER` e a chave correspondente apenas no servidor:

| Provedor | `AI_PROVIDER` | Chave | Modelo padrão |
| --- | --- | --- | --- |
| Google Gemini | `gemini` | `GEMINI_API_KEY` | `gemini-3.5-flash-lite` |
| Groq | `groq` | `GROQ_API_KEY` | `openai/gpt-oss-120b` |
| OpenRouter | `openrouter` | `OPENROUTER_API_KEY` | `google/gemini-2.5-flash` |
| Vercel AI Gateway | `gateway` | `AI_GATEWAY_API_KEY` | `google/gemini-2.5-flash` |

Opcional:

- `AI_MODEL` — substitui o modelo padrão.
- `AI_MODEL_CHAT`, `AI_MODEL_DIAGNOSTIC`, `AI_MODEL_COMPARE`, `AI_MODEL_EXTRACT` — modelo por tarefa.
- `AI_FALLBACK_PROVIDER` / `AI_FALLBACK_MODEL` — usados quando o principal responde 429, 5xx, 404 ou expira (45 s).

A extração de documentos e a leitura de imagens exigem um modelo com entrada de imagem.

## Planos e limites

Definidos em `src/lib/constants.ts` (`PLANS`): solicitações de IA por mês, armazenamento e número de equipamentos. O plano fica em `profiles.plan`. Não há cobrança integrada; mudar de plano hoje é uma alteração manual no banco.
