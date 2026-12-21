import type { Metadata } from "next";
import Link from "next/link";
import { PublicHero } from "@/components/site/public-page";

export const metadata: Metadata = {
  title: "Segurança e privacidade",
  description: "Como o Tecnário protege sua conta, seus documentos e o acesso da IA aos seus dados.",
  alternates: { canonical: "/seguranca" },
};

const ITEMS = [
  ["Autenticação", "Contas protegidas por e-mail e senha com sessão em cookies seguros. A recuperação de senha usa links de uso único enviados ao e-mail cadastrado."],
  ["Isolamento de dados", "Todas as tabelas usam Row Level Security no PostgreSQL. Cada consulta só retorna linhas da própria conta, mesmo que alguém tente acessar a API diretamente. Vínculos entre registros (ex.: documento → equipamento) também são verificados no banco."],
  ["Validação no servidor", "Toda criação ou alteração de dados é validada no servidor antes de chegar ao banco. O navegador nunca é a única barreira."],
  ["Arquivos", "Documentos e imagens ficam em buckets privados, organizados por usuário. Para abrir um arquivo, geramos um link temporário que expira em poucos minutos. Tipos e tamanhos são limitados."],
  ["Inteligência artificial", "A IA não acessa o banco livremente: ela usa ferramentas específicas que respeitam as mesmas regras de acesso da sua conta e as permissões que você definir. Alterações propostas pela IA só acontecem após sua confirmação."],
  ["Provedores externos", "Quando você usa a IA, o conteúdo da conversa e os dados consultados são enviados ao provedor de modelo configurado (por exemplo, Google Gemini, Groq ou OpenRouter) para gerar a resposta. Desative áreas em Configurações › IA se não quiser que sejam enviadas."],
  ["Chaves e segredos", "Chaves de API ficam apenas no servidor, em variáveis de ambiente protegidas. Nenhum segredo é enviado ao navegador."],
  ["Seus direitos", "Você pode exportar todos os seus dados em JSON e apagar o conteúdo da sua conta em Configurações › Privacidade."],
];

export default function SegurancaPage() {
  return (
    <>
      <PublicHero
        label="Segurança"
        title="Proteção pensada desde o banco de dados."
        intro="Um resumo objetivo das medidas técnicas do Tecnário. Os detalhes legais estão na política de privacidade."
      />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <dl className="divide-y divide-line border-y border-line">
          {ITEMS.map(([t, b]) => (
            <div key={t} className="grid gap-2 py-6 md:grid-cols-[240px_1fr]">
              <dt className="font-medium">{t}</dt>
              <dd className="max-w-2xl text-sm leading-relaxed text-fg-muted">{b}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm text-fg-subtle">
          Encontrou uma vulnerabilidade? Fale com a equipe pela página de <Link className="text-fg underline underline-offset-4" href="/contato">contato</Link>, escolhendo o assunto “Segurança”.
        </p>
      </div>
    </>
  );
}
