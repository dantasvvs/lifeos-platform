import type { Metadata } from "next";
import { PublicHero, Prose } from "@/components/site/public-page";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Quais dados o LIFEOS coleta, como são usados e quais são os seus direitos.",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <>
      <PublicHero label="Legal" title="Política de privacidade" intro="Última atualização: 19 de dezembro de 2026." />
      <Prose>
        <p>Esta política explica como o LIFEOS trata dados pessoais, em linha com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>
        <h2>1. Dados que coletamos</h2>
        <ul>
          <li><strong>Conta:</strong> nome, e-mail e senha (armazenada apenas como hash pelo provedor de autenticação).</li>
          <li><strong>Conteúdo que você cadastra:</strong> equipamentos, especificações, valores, garantias, documentos enviados, diagnósticos, produtos em análise, conversas com a IA e memórias autorizadas.</li>
          <li><strong>Uso da IA:</strong> registros de consumo (data, tarefa, modelo e quantidade de tokens) para controle de limites.</li>
          <li><strong>Contato:</strong> nome, e-mail e mensagem enviados pelo formulário de contato.</li>
        </ul>
        <h2>2. Como usamos</h2>
        <ul>
          <li>Prestar o serviço: exibir, organizar e analisar o que você cadastra.</li>
          <li>Gerar respostas da IA quando você solicita.</li>
          <li>Enviar e-mails transacionais, como confirmação de conta e recuperação de senha.</li>
          <li>Segurança, prevenção de abuso e cumprimento de obrigações legais.</li>
        </ul>
        <p>Não vendemos dados pessoais e não usamos seu conteúdo para publicidade.</p>
        <h2>3. Compartilhamento com operadores</h2>
        <ul>
          <li><strong>Supabase</strong> — banco de dados, autenticação e armazenamento de arquivos.</li>
          <li><strong>Vercel</strong> — hospedagem da aplicação.</li>
          <li><strong>Provedor de IA configurado</strong> (por exemplo, Google Gemini, Groq ou OpenRouter) — recebe o texto da conversa e os dados consultados pelas ferramentas apenas quando você usa a IA. Você pode restringir as áreas consultáveis em Configurações › IA.</li>
        </ul>
        <h2>4. Retenção</h2>
        <p>Os dados ficam armazenados enquanto sua conta existir. Você pode apagá-los a qualquer momento em Configurações › Privacidade.</p>
        <h2>5. Seus direitos</h2>
        <p>Você pode acessar, corrigir, exportar (JSON) e excluir seus dados diretamente pelo aplicativo, além de revogar autorizações da IA. Para outras solicitações, use a página de contato.</p>
        <h2>6. Segurança</h2>
        <p>Usamos isolamento de dados por usuário no banco (Row Level Security), armazenamento privado de arquivos, links temporários e validação de dados no servidor. Nenhum sistema é infalível; avisaremos sobre incidentes relevantes conforme a lei.</p>
        <h2>7. Alterações</h2>
        <p>Mudanças relevantes nesta política serão comunicadas no aplicativo ou por e-mail.</p>
      </Prose>
    </>
  );
}
