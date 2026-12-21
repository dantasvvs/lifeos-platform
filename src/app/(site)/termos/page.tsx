import type { Metadata } from "next";
import { PublicHero, Prose } from "@/components/site/public-page";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "Condições de uso da plataforma Tecnário.",
  alternates: { canonical: "/termos" },
};

export default function TermosPage() {
  return (
    <>
      <PublicHero label="Legal" title="Termos de uso" intro="Última atualização: 19 de dezembro de 2026." />
      <Prose>
        <h2>1. O serviço</h2>
        <p>O Tecnário é uma plataforma para organizar equipamentos, compras, diagnósticos técnicos, garantias e documentos, com um assistente de inteligência artificial integrado.</p>
        <h2>2. Conta</h2>
        <p>Você é responsável pela veracidade dos dados informados e pela guarda da sua senha. Uma conta é pessoal e não deve ser compartilhada.</p>
        <h2>3. Uso aceitável</h2>
        <ul>
          <li>Não envie conteúdo ilegal, de terceiros sem autorização ou que viole direitos.</li>
          <li>Não tente acessar dados de outros usuários, burlar limites ou prejudicar a infraestrutura.</li>
        </ul>
        <h2>4. Inteligência artificial</h2>
        <p>As respostas da IA são geradas automaticamente e podem conter erros. Elas não substituem assistência técnica profissional. Verifique informações críticas — especialmente preços, compatibilidade e procedimentos que envolvam risco a dados ou equipamentos — antes de agir. Faça backup antes de qualquer procedimento sugerido que possa afetar seus dados.</p>
        <h2>5. Preços e compras</h2>
        <p>O Tecnário não vende produtos. Preços exibidos no SMART BUY são informados pelo usuário, salvo indicação explícita de outra origem.</p>
        <h2>6. Planos</h2>
        <p>O plano Essencial é gratuito e possui limites de uso. Planos pagos, quando lançados, terão condições próprias apresentadas antes da contratação.</p>
        <h2>7. Seus dados</h2>
        <p>O conteúdo que você cadastra continua sendo seu. O tratamento de dados pessoais segue a Política de Privacidade.</p>
        <h2>8. Disponibilidade e responsabilidade</h2>
        <p>Buscamos manter o serviço disponível, mas ele é fornecido “no estado em que se encontra”. Não nos responsabilizamos por decisões tomadas exclusivamente com base nas respostas da IA.</p>
        <h2>9. Encerramento</h2>
        <p>Você pode parar de usar o serviço e apagar seus dados a qualquer momento. Podemos suspender contas que violem estes termos.</p>
        <h2>10. Foro</h2>
        <p>Aplica-se a legislação brasileira.</p>
      </Prose>
    </>
  );
}
