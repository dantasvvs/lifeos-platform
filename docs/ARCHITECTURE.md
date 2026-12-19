# Arquitetura

## Estrutura

```
src/
  app/
    (site)/            páginas públicas (início, sobre, funcionalidades, segurança, planos, contato, legais)
    (auth)/            login, cadastro, recuperar e redefinir senha + server actions
    auth/              callback de confirmação/recuperação e logout
    dashboard/         área autenticada (um diretório por módulo, cada um com actions.ts)
    api/               rotas: chat de IA, ações pendentes, URLs assinadas, extração, exportação
  components/
    brand/             logotipo
    ui/                botões, formulários, estados (vazio, carregando, feedback)
    site/  app/        componentes do site público e do painel
  lib/
    supabase/          clientes server/browser e renovação de sessão (proxy)
    ai/                provedor, ferramentas, assistente, diagnóstico, limites
    validation.ts      esquemas Zod
    compare.ts         comparação determinística de produtos
  proxy.ts             protege /dashboard e /api, renova a sessão
supabase/migrations/   SQL versionado
tests/                 unit (Vitest) e e2e (Playwright)
```

## Renderização

`cacheComponents` está ativo. As páginas do painel são pré-renderizadas parcialmente: a moldura (barra lateral, cabeçalhos) é estática e os dados do usuário chegam por streaming dentro de `<Suspense>`. Toda leitura de cookies e de dados acontece dentro desses limites. Mutações usam Server Actions com validação Zod no servidor.

## Dados

Tabelas principais: `profiles`, `devices` (com `parent_id` para componentes), `maintenance_logs`, `documents`, `warranties`, `products`, `budgets`, `comparisons`, `diagnostics`, `diagnostic_steps`, `alerts`, `conversations`, `messages`, `memories`, `ai_usage`, `ai_pending_actions`, `activity_logs`, `contact_messages`.

## Segurança

- **RLS em todas as tabelas**: cada linha tem `user_id` e as políticas permitem acesso apenas a `auth.uid() = user_id`.
- **Vínculos entre tabelas** (documento → equipamento, garantia → documento etc.) passam por gatilhos `assert_same_owner`, que impedem apontar para registros de outro usuário.
- **Storage privado**: buckets `documents` e `device-images` só aceitam arquivos na pasta `<user_id>/`; o download usa URLs assinadas de curta duração.
- **Funções** `security definer` têm `search_path` fixo e execução revogada de `anon`/`authenticated` quando não são chamadas pelo cliente.
- **Cabeçalhos**: `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS; `noindex` em `/dashboard`.
- **Plano protegido**: o gatilho `protect_profile_plan` impede que o próprio usuário altere a coluna `plan`; ela só muda por SQL com papel privilegiado. O plano interno `owner` (Dono) não tem limites e não aparece nas páginas públicas. Para atribuir: `update public.profiles set plan = 'owner' where id = (select id from auth.users where email = '<e-mail>');`
- **Redirecionamentos** pós-login passam por `safeNext`, que bloqueia destinos externos.
- **Exportação e exclusão**: o usuário baixa todos os seus dados em JSON e pode apagar tudo (confirmação digitada).

## IA

- `lib/ai/provider.ts` fala com qualquer API compatível com Chat Completions; troca de provedor é só configuração.
- O assistente usa ferramentas (`get_user_devices`, `get_user_warranties`, `compare_products`, `create_alert`, `update_device` …). Leitura respeita as permissões do perfil; escrita cria uma **ação pendente** que só é executada após confirmação do usuário.
- Cada chamada registra provedor, modelo e tokens em `ai_usage`; há limite mensal por plano e limite por minuto.
- Sem provedor configurado, as rotas retornam `503 not_configured` e a interface informa a pendência.
