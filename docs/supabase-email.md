# E-mails de autenticação (Supabase)

O Tecnário envia os e-mails de conta pelo Supabase Auth, usando um Gmail como servidor SMTP.
Nenhuma senha fica no código: a senha de app do Gmail é colada só no painel do Supabase.

## 1. SMTP (Supabase → Authentication → Emails → SMTP Settings)

| Campo | Valor |
|---|---|
| Enable custom SMTP | ligado |
| Sender email | o Gmail criado para o Tecnário |
| Sender name | `Tecnário` |
| Host | `smtp.gmail.com` |
| Port | `465` |
| Username | o mesmo Gmail |
| Password | a senha de app de 16 letras do Google |
| Minimum interval | `60` segundos |

Depois, em **Authentication → Rate Limits**, ajuste "emails sent per hour" para 30.

## 2. Confirmação obrigatória

**Authentication → Sign In / Providers → Email → Confirm email: ligado.**
Só ligue depois que um e-mail de teste chegar, senão novos cadastros ficam presos.

## 3. Modelos (Authentication → Emails → Templates)

Os links usam `token_hash`, que funciona mesmo se o e-mail for aberto em outro aparelho.
A rota `/auth/callback` do app já trata esse formato.

### Confirm signup

Assunto: `Confirme seu e-mail no Tecnário`

```html
<h2>Confirme seu e-mail</h2>
<p>Falta só um passo para ativar sua conta no Tecnário.</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&next=/dashboard">Confirmar meu e-mail</a></p>
<p>Se você não criou uma conta, ignore esta mensagem.</p>
<p style="color:#888;font-size:12px">Tecnário, desenvolvido pelo estúdio LIFEOS Tec.</p>
```

### Reset password

Assunto: `Crie uma nova senha no Tecnário`

```html
<h2>Nova senha</h2>
<p>Recebemos um pedido para trocar a senha da sua conta no Tecnário.</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha">Criar nova senha</a></p>
<p>O link vale por 1 hora. Se não foi você, ignore esta mensagem: sua senha continua a mesma.</p>
<p style="color:#888;font-size:12px">Tecnário, desenvolvido pelo estúdio LIFEOS Tec.</p>
```

### Change email address

Assunto: `Confirme seu novo e-mail no Tecnário`

```html
<h2>Confirme o novo e-mail</h2>
<p>Clique para trocar o e-mail da sua conta de {{ .Email }} para {{ .NewEmail }}.</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email_change&next=/dashboard/configuracoes">Confirmar novo e-mail</a></p>
<p style="color:#888;font-size:12px">Tecnário, desenvolvido pelo estúdio LIFEOS Tec.</p>
```

## 4. Entrar com o Google

O botão "Continuar com o Google" aparece sozinho no login e no cadastro assim que o
provedor Google é ligado no Supabase (o app consulta `/auth/v1/settings`, com cache de minutos).

1. Google Cloud Console → APIs e serviços → Tela de consentimento OAuth: tipo Externo,
   nome do app `Tecnário`, e-mail de suporte, domínio autorizado `supabase.co`. Publique o app.
2. Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web.
   - Origens JavaScript autorizadas: `https://tecnario.vercel.app`
   - URIs de redirecionamento autorizados: `https://ivbazcneakykfymatxtu.supabase.co/auth/v1/callback`
3. Supabase → Authentication → Sign In / Providers → Google: ligar, colar Client ID e
   Client Secret (o segredo só no painel, nunca no código).
