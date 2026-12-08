# 02 — Arquitetura e decisões técnicas

## 1. Status

Proposta inicial, não decisão irreversível. A stack será confirmada após avaliar compatibilidade, limites gratuitos, custos, segurança e prova de viabilidade dos pagamentos.

## 2. Arquitetura candidata

| Camada | Opção inicial | Responsabilidade |
|---|---|---|
| Aplicação web | Next.js + TypeScript | Interface e rotas |
| Estilos | Tailwind CSS | Componentes e identidade |
| Banco | PostgreSQL via Supabase | Usuários, produtos, pedidos e registros |
| Autenticação | Supabase Auth ou alternativa validada | Identidade e sessões |
| Arquivos | Storage privado | Arquivos digitais e imagens |
| Hospedagem | Plano gratuito adequado ou alternativa própria | Aplicação |
| Versionamento | GitHub | Código, revisão e documentação |
| Pagamentos | Ainda não escolhido | Cobrança e confirmação |
| Cotação | Provedor BTC/USD a selecionar | Cotação e horário |

Plano gratuito não significa ilimitado nem necessariamente adequado à operação comercial. Registrar limites, excedentes, região de dados e possibilidade de migração.

## 3. Princípios

- Separar interface, regras de negócio, banco e integrações.
- O navegador nunca decide se um pagamento ocorreu.
- Segredos ficam somente no servidor, em variáveis protegidas.
- Integrações externas devem ter timeout, tratamento de erro, idempotência e logs seguros.
- Valores financeiros devem usar unidades inteiras apropriadas, como satoshis, evitando ponto flutuante.
- Persistir cotação e parâmetros usados em cada pedido.
- Estados de pedido têm transições explícitas.
- Downloads verificam autorização no servidor a cada requisição.
- Mudanças de banco usam migrações versionadas.
- Aplicar menor privilégio.

## 4. Entidades preliminares

- users: identidade e dados básicos.
- seller_profiles: perfil comercial e status.
- seller_payout_destinations: destinos por rede, validação e histórico.
- products: descrição, preço USD, status, categoria e vendedor.
- product_files: metadados, hash e resultado de análise.
- licenses: texto e versão da licença.
- orders: comprador, vendedor, preço, comissão e estado.
- payment_attempts: rede, invoice/endereço, valor esperado, expiração e estado.
- payment_events: eventos externos e validação.
- downloads: concessões e tentativas.
- reports: denúncias.
- support_cases: atendimento.
- audit_events: ações administrativas e eventos relevantes.

O modelo final depende do mecanismo financeiro. Nunca armazenar seed phrases ou chaves privadas.

## 5. Fronteira de confiança

Navegadores, arquivos enviados, metadados de produtos, webhooks e provedores de cotação são fontes não confiáveis. Validar entradas no servidor. Webhooks exigem autenticação conforme o provedor e proteção contra repetição. Conteúdo externo nunca deve ser tratado como HTML ou instrução confiável.

## 6. Questão crítica: pagamento direto e divisão de comissão

Requisito desejado:
- comprador paga uma compra;
- parte do vendedor vai diretamente à carteira dele;
- comissão vai diretamente à carteira Goldanki;
- plataforma não guarda fundos de terceiros;
- experiência contempla Lightning e on-chain.

Este requisito ainda NÃO está tecnicamente validado.

### On-chain
Uma transação Bitcoin pode conter várias saídas, mas construir, assinar e transmitir essa transação exige arquitetura de carteira segura. É necessário lidar com taxas, UTXOs, valores mínimos, confirmações, substituição e falhas. Não presumir que toda carteira de vendedor aceita automaticamente uma transação construída pela plataforma.

### Lightning
Uma invoice normalmente identifica um destinatário e um valor. MPP não equivale, por si só, à divisão comercial entre vendedor e marketplace. Precisamos investigar pagamentos separados coordenados, protocolo de split ou serviço validado. Não presumir que BTCPay fornece split automático entre beneficiários.

### Critérios para escolher solução
1. Descrever o fluxo completo para cada rede.
2. Identificar quem cria invoice/transação.
3. Identificar quem controla cada chave.
4. Comprovar como a comissão é paga.
5. Testar pagamento correto, parcial, excedente, atrasado, duplicado e expirado.
6. Documentar taxas, falhas, privacidade e recuperação.
7. Avaliar o enquadramento jurídico.

Não introduzir custódia nem alterar recebimento direto sem apresentar opções e obter decisão do responsável pelo produto.

## 7. Cotação

USD é referência comercial; BTC é o meio de pagamento inicial; USDT é apenas referência auxiliar. Registrar provedor, preço BTC/USD, horário, validade e arredondamento. Não usar valor fixo ou aleatório em produção. Após expiração, não recalcular silenciosamente o pedido antigo.

## 8. Segurança operacional

Separar desenvolvimento, teste e produção. Usar dados fictícios em desenvolvimento. Manter credenciais fora do Git. Testar restauração de backups. Não registrar tokens, chaves, dados pessoais excessivos ou segredos de pagamento em logs.

## 9. Registro de decisões

Decisões importantes devem registrar contexto, opções, decisão, consequências, riscos, evidências, testes, data e status.

Pendências: provedor de cotação, protocolo de pagamento, split não custodial, confirmações, stack final, comissão, custos e jurisdições.