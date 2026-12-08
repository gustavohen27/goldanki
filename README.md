# Goldanki

Marketplace internacional de produtos digitais com pagamentos em Bitcoin.

**Estado:** planejamento e validação de viabilidade. Este repositório ainda não contém uma aplicação pronta para produção.

## Visão

A Goldanki pretende conectar compradores e vendedores independentes de produtos digitais, começando por e-books, meshes e arquivos digitais semelhantes. Os preços terão referência em USD; o pagamento inicial será em Bitcoin, por Lightning Network ou on-chain. USDT será apenas uma referência auxiliar de estabilidade, não um meio de pagamento inicial.

## Decisões iniciais

| Tema | Decisão |
|---|---|
| Modelo | Marketplace aberto a vendedores |
| Público | Brasil e internacional |
| Produtos iniciais | E-books, meshes e outros produtos digitais |
| Moeda de referência | USD |
| Pagamento inicial | Bitcoin |
| Modalidades desejadas | Lightning e on-chain |
| USDT | Referência; não será aceito inicialmente |
| Comissão | Percentual por venda; percentual ainda não definido |
| Recebimento | Vendedor e Goldanki devem receber diretamente em suas carteiras |
| Momento desejado | Imediato, após confirmação técnica |
| Cadastro | Aberto |
| Verificação | Automática como primeira camada, com moderação adicional |

## Princípios

1. Segurança antes da velocidade.
2. Não custodial por objetivo: a viabilidade ainda precisa ser comprovada, especialmente para Lightning.
3. Transparência de preço, cotação, comissão, licença, entrega e reembolso.
4. Registro auditável de pedidos e eventos.
5. Construção gradual e econômica.
6. Documentação em linguagem acessível a quem está começando em criptomoedas.

## Documentação

- [Visão do produto](docs/01-visao-do-produto.md)
- [Arquitetura e decisões](docs/02-arquitetura-e-decisoes.md)
- [Política de compra, venda e intermediação](docs/03-politica-de-compra-venda-e-intermediacao.md)
- [Fluxo de pagamentos e pedidos](docs/04-fluxo-de-pagamentos-e-pedidos.md)
- [Segurança, privacidade e confiança](docs/05-seguranca-privacidade-e-confianca.md)
- [Riscos e questões em aberto](docs/06-riscos-e-questoes-em-aberto.md)
- [Roadmap do MVP](docs/07-roadmap.md)
- [Glossário para iniciantes](docs/08-glossario.md)

## Aviso

Esta documentação descreve objetivos e requisitos preliminares. Não é aconselhamento jurídico, fiscal ou financeiro, não substitui contratos revisados por profissionais e não afirma que a Goldanki já possui autorização ou capacidade de processar pagamentos reais. A operação comercial dependerá de validação técnica, jurídica, fiscal, de segurança e operacional.

## Segurança do repositório

Nunca publique seed phrases, chaves privadas, arquivos de carteira, senhas, tokens, chaves de API, segredos de webhook ou dados pessoais reais. Use somente credenciais de teste e dados fictícios nos exemplos.