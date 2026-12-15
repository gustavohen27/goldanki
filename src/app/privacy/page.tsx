import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Goldanki",
  description: "How Goldanki handles personal information and essential authentication cookies."
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <div className="legal-container">
        <Link className="legal-back" href="/">← Goldanki</Link>
        <div className="legal-language"><a href="#english">English</a><a href="#portugues">Português</a></div>
        <section id="english" className="legal-section">
          <p className="eyebrow">Legal</p>
          <h1>Privacy Policy</h1>
          <p className="legal-updated">Last updated: December 15, 2026</p>
          <p>This Policy explains how Goldanki, operated by Gustavo Henrique, handles personal information when you use the marketplace. For privacy questions or requests, contact <a href="mailto:goldanki@protonmail.com">goldanki@protonmail.com</a>.</p>
          <h2>1. Information we handle</h2>
          <ul>
            <li><strong>Account information:</strong> email address, authentication identifiers and display name associated with your account.</li>
            <li><strong>Profile information:</strong> username, biography, location, avatar and banner images you choose to add.</li>
            <li><strong>Listing information:</strong> titles, descriptions, category, price, currency, condition, location, accepted payment methods and listing photographs.</li>
            <li><strong>Contact information:</strong> email, WhatsApp and Telegram details you provide. These are private by default unless you choose to display them publicly.</li>
            <li><strong>Bitcoin information:</strong> a wallet address you save for private use, and separately any address you choose to display publicly on your profile or a listing. Never provide a private key or recovery phrase.</li>
            <li><strong>Marketplace activity:</strong> saved listings, reports you submit and information needed to moderate listings.</li>
            <li><strong>Session and technical information:</strong> authentication session data and essential cookies used to keep you signed in and maintain account security.</li>
          </ul>
          <h2>2. Why we use this information</h2>
          <p>We use information to create and secure accounts, authenticate users, display profiles and listings, enable seller contact where the seller has opted in, save favorites, generate listing-related Bitcoin payment QR codes from seller-provided information, receive and review reports, enforce platform rules, maintain and troubleshoot the service, and respond to requests.</p>
          <h2>3. What is public</h2>
          <p>Marketplace listings and the profile details you choose to publish can be viewed by visitors. Contact details are public only when you enable the relevant public-contact option. A Bitcoin address may be displayed on your public profile or on a particular listing only when you choose the corresponding option. Information included in a listing or public profile should be treated as public.</p>
          <h2>4. Service providers and infrastructure</h2>
          <p>Goldanki uses Supabase for authentication, database and file storage. Information is processed through this provider to operate the platform. The exact location and retention periods applicable to provider infrastructure depend on the configured service and provider terms; this Policy does not claim a specific data-center location or a fixed deletion period. We do not currently identify an analytics or advertising provider in this Policy.</p>
          <h2>5. Cookies</h2>
          <p>Goldanki uses essential authentication/session cookies managed through Supabase and the website framework to keep users signed in and refresh sessions securely. These cookies are necessary for account functionality. This version of the Policy does not describe optional advertising, analytics or cross-site tracking cookies.</p>
          <h2>6. Sharing</h2>
          <p>We make public only the profile, listing and contact information you choose to publish. We use Supabase as a technical service provider to operate authentication, database and storage. We may also disclose information when required by law, to respond to valid legal requests, protect rights and safety, investigate abuse or enforce our Terms. We do not sell personal information.</p>
          <h2>7. Security and retention</h2>
          <p>We use access controls and platform security measures, including account-level permissions, to protect information. No online service can guarantee absolute security. We retain information while needed to provide the service, maintain account and marketplace records, address reports and disputes, meet legal obligations and protect the platform. Specific deletion periods may depend on the type of information and applicable requirements.</p>
          <h2>8. Your choices and rights</h2>
          <p>You can manage profile details, listings, favorites and public-contact choices through the available account features. Depending on applicable law, you may request confirmation of processing, access, correction, anonymization, blocking, deletion, portability, information about sharing, or review of decisions made solely by automated processing. To submit a privacy request, email <a href="mailto:goldanki@protonmail.com">goldanki@protonmail.com</a>. We may need to verify your identity before responding.</p>
          <h2>9. Children</h2>
          <p>Goldanki is a general marketplace and is not designed to collect personal information from children. If you believe a child has provided personal information inappropriately, contact us so we can assess the request.</p>
          <h2>10. Changes</h2>
          <p>We may update this Policy as the platform changes. The latest version and its update date will be published on this page. Material changes may also be communicated through the platform where appropriate.</p>
          <p className="legal-operator">Goldanki — operated by Gustavo Henrique.</p>
        </section>
        <section id="portugues" className="legal-section legal-pt">
          <p className="eyebrow">Legal</p>
          <h1>Política de Privacidade</h1>
          <p className="legal-updated">Última atualização: 15 de dezembro de 2026</p>
          <p>Esta Política explica como a Goldanki, operada por Gustavo Henrique, trata informações pessoais quando você utiliza o marketplace. Para dúvidas ou solicitações sobre privacidade, escreva para <a href="mailto:goldanki@protonmail.com">goldanki@protonmail.com</a>.</p>
          <h2>1. Informações tratadas</h2>
          <ul>
            <li><strong>Dados da conta:</strong> endereço de e-mail, identificadores de autenticação e nome de exibição associado à conta.</li>
            <li><strong>Dados do perfil:</strong> nome de usuário, biografia, localização, avatar e imagem de capa que você decidir adicionar.</li>
            <li><strong>Dados dos anúncios:</strong> títulos, descrições, categoria, preço, moeda, condição, localização, meios de pagamento aceitos e fotografias.</li>
            <li><strong>Dados de contato:</strong> e-mail, WhatsApp e Telegram fornecidos por você. São privados por padrão, salvo quando você escolhe exibi-los publicamente.</li>
            <li><strong>Dados Bitcoin:</strong> endereço de carteira salvo para uso privado e, separadamente, qualquer endereço que você decida exibir publicamente no perfil ou em um anúncio. Nunca forneça chave privada ou frase de recuperação.</li>
            <li><strong>Atividade no marketplace:</strong> anúncios salvos, denúncias enviadas e informações necessárias à moderação.</li>
            <li><strong>Dados de sessão e técnicos:</strong> dados de sessão de autenticação e cookies essenciais utilizados para manter seu acesso e proteger a conta.</li>
          </ul>
          <h2>2. Finalidades de uso</h2>
          <p>Utilizamos as informações para criar e proteger contas, autenticar usuários, exibir perfis e anúncios, permitir contato com vendedores quando autorizado, salvar favoritos, gerar QR codes Bitcoin relacionados a anúncios com base em informações fornecidas pelo vendedor, receber e analisar denúncias, aplicar regras da plataforma, manter e corrigir o serviço e responder a solicitações.</p>
          <h2>3. O que é público</h2>
          <p>Anúncios e informações de perfil que você decidir publicar podem ser visualizados por visitantes. Dados de contato só ficam públicos quando você ativa a opção correspondente. Um endereço Bitcoin só poderá aparecer no perfil público ou em um anúncio quando você escolher a opção específica. Considere públicas as informações incluídas em anúncios e perfis públicos.</p>
          <h2>4. Fornecedores e infraestrutura</h2>
          <p>A Goldanki utiliza o Supabase para autenticação, banco de dados e armazenamento de arquivos. As informações são processadas por esse fornecedor para viabilizar a plataforma. A localização exata e os períodos de retenção da infraestrutura dependem da configuração do serviço e dos termos do fornecedor; esta Política não afirma uma localização específica de data center nem um prazo fixo de exclusão. Esta versão da Política não identifica fornecedores de análise de comportamento ou publicidade.</p>
          <h2>5. Cookies</h2>
          <p>A Goldanki utiliza cookies essenciais de autenticação e sessão, gerenciados pelo Supabase e pela estrutura do site, para manter o usuário conectado e atualizar sessões com segurança. Esses cookies são necessários ao funcionamento da conta. Esta versão da Política não descreve cookies opcionais de publicidade, análise ou rastreamento entre sites.</p>
          <h2>6. Compartilhamento</h2>
          <p>Tornamos públicos apenas os dados de perfil, anúncios e contato que você escolhe publicar. Utilizamos o Supabase como fornecedor técnico para autenticação, banco de dados e armazenamento. Também poderemos divulgar informações quando exigido por lei, em resposta a solicitações legais válidas, para proteger direitos e segurança, investigar abusos ou aplicar nossos Termos. Não vendemos informações pessoais.</p>
          <h2>7. Segurança e retenção</h2>
          <p>Utilizamos controles de acesso e medidas de segurança da plataforma, incluindo permissões por conta, para proteger informações. Nenhum serviço online pode garantir segurança absoluta. Mantemos informações enquanto forem necessárias para fornecer o serviço, conservar registros de contas e anúncios, tratar denúncias e disputas, cumprir obrigações legais e proteger a plataforma. Prazos específicos de exclusão podem variar conforme o tipo de informação e as exigências aplicáveis.</p>
          <h2>8. Suas escolhas e direitos</h2>
          <p>Você pode gerenciar dados do perfil, anúncios, favoritos e opções de contato público pelos recursos disponíveis na conta. Conforme a legislação aplicável, você pode solicitar confirmação do tratamento, acesso, correção, anonimização, bloqueio, exclusão, portabilidade, informações sobre compartilhamento ou revisão de decisões tomadas unicamente por tratamento automatizado. Para exercer direitos ou fazer uma solicitação de privacidade, escreva para <a href="mailto:goldanki@protonmail.com">goldanki@protonmail.com</a>. Poderemos precisar confirmar sua identidade antes de responder.</p>
          <h2>9. Crianças e adolescentes</h2>
          <p>A Goldanki é um marketplace geral e não foi projetada para coletar dados pessoais de crianças. Se você acredita que uma criança forneceu dados pessoais indevidamente, entre em contato para que possamos avaliar a solicitação.</p>
          <h2>10. Alterações</h2>
          <p>Esta Política poderá ser atualizada conforme a plataforma evoluir. A versão mais recente e a data de atualização serão publicadas nesta página. Alterações relevantes também poderão ser comunicadas pela plataforma quando apropriado.</p>
          <p className="legal-operator">Goldanki — operada por Gustavo Henrique.</p>
        </section>
        <p className="legal-review-note">These are initial platform documents and should receive legal review before public launch. / Estes são documentos iniciais e devem passar por revisão jurídica antes do lançamento público.</p>
      </div>
    </main>
  );
}
