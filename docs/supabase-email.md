# E-mails de autenticação (Supabase)

O LIFEOS envia os e-mails de conta pelo Supabase Auth, usando um Gmail como servidor SMTP.
Nenhuma senha fica no código: a senha de app do Gmail é colada só no painel do Supabase.

## 1. SMTP (Supabase → Authentication → Emails → SMTP Settings)

| Campo | Valor |
|---|---|
| Enable custom SMTP | ligado |
| Sender email | o Gmail criado para o LIFEOS |
| Sender name | `LIFEOS` |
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

Assunto: `Confirme seu e-mail no LIFEOS`

```html
<h2>Confirme seu e-mail</h2>
<p>Falta só um passo para ativar sua conta no LIFEOS.</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&next=/dashboard">Confirmar meu e-mail</a></p>
<p>Se você não criou uma conta, ignore esta mensagem.</p>
```

### Reset password

Assunto: `Crie uma nova senha no LIFEOS`

```html
<h2>Nova senha</h2>
<p>Recebemos um pedido para trocar a senha da sua conta no LIFEOS.</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha">Criar nova senha</a></p>
<p>O link vale por 1 hora. Se não foi você, ignore esta mensagem: sua senha continua a mesma.</p>
```

### Change email address

Assunto: `Confirme seu novo e-mail no LIFEOS`

```html
<h2>Confirme o novo e-mail</h2>
<p>Clique para trocar o e-mail da sua conta de {{ .Email }} para {{ .NewEmail }}.</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email_change&next=/dashboard/configuracoes">Confirmar novo e-mail</a></p>
```
