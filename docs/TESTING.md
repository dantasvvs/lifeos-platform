# Testes

## Unidade (Vitest)

```bash
npm test
```

Cobre utilitários de datas e garantias, leitura de especificações, comparação de produtos, proteção contra redirecionamento aberto, leitura de JSON vindo da IA e esquemas de validação.

## Ponta a ponta (Playwright)

Requer duas contas de teste confirmadas no Supabase. Crie `.env.test.local` (ignorado pelo Git):

```
E2E_BASE_URL=http://localhost:3000
E2E_USER_A_EMAIL=...
E2E_USER_A_PASSWORD=...
E2E_USER_B_EMAIL=...
E2E_USER_B_PASSWORD=...
```

```bash
npx playwright install chromium
npm run test:e2e
```

Sem `E2E_BASE_URL`, o Playwright inicia `npm run dev` sozinho.

Cenários:

- Todas as páginas públicas respondem 200, têm título e não geram erros de console.
- `robots.txt`, `sitemap.xml` e imagem Open Graph; rota inexistente retorna 404.
- Rotas protegidas redirecionam para o login; a API de chat responde 401 sem sessão; o painel envia `X-Robots-Tag: noindex`.
- Usuário A cria um equipamento, recarrega e o encontra; usuário B não o vê na lista nem consegue abri-lo pela URL; A exclui o equipamento.
- Logout encerra a sessão.
- Sem provedor de IA, o chat informa configuração pendente (`503 not_configured`) em vez de responder.
- Em viewport de celular, páginas públicas não têm rolagem horizontal e o menu abre.
