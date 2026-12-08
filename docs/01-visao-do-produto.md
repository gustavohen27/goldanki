# 01 — Visão do produto

## 1. Resumo

A Goldanki será um marketplace internacional para descoberta, compra e venda de produtos digitais. Vendedores poderão criar contas, publicar produtos e cadastrar destinos de recebimento compatíveis. Compradores poderão pesquisar produtos, consultar preços em USD e pagar em Bitcoin.

A plataforma pretende intermediar a experiência comercial: catálogo, checkout, registro do pedido, confirmação do pagamento, entrega digital, suporte, denúncias e aplicação de regras. O desenho financeiro desejado evita que a Goldanki mantenha fundos de vendedores ou compradores sob sua custódia.

## 2. Participantes

### Comprador
Pessoa que consulta a oferta, aceita a licença e paga pelo produto. Deve receber resumo do pedido, instruções claras e acesso ao download somente após confirmação verificável.

### Vendedor
Pessoa ou empresa que cria conta, aceita as regras, cadastra produtos, informa destinos de recebimento e acompanha vendas. Cadastro aberto não significa aprovação automática de todos os produtos nem ausência de controles antifraude.

### Goldanki
Operadora da plataforma, responsável por catálogo, regras, infraestrutura, cálculo de comissão, suporte, moderação, segurança e registros operacionais. O papel jurídico exato da empresa depende do funcionamento real e de revisão profissional.

## 3. Escopo pretendido do MVP

- Cadastro e autenticação de compradores e vendedores.
- Perfil e painel básico do vendedor.
- Cadastro, edição, publicação e retirada de produtos.
- Categorias, busca e filtros.
- Página de produto com descrição, preço USD, vendedor e licença.
- Cotação BTC/USD com fonte, horário e prazo de validade.
- Checkout Bitcoin, condicionado à aprovação da arquitetura financeira.
- Registro de pedidos e eventos de pagamento.
- Entrega digital protegida após confirmação.
- Histórico de compras e vendas.
- Comissão percentual configurável e apresentada antes da compra.
- Administração, denúncias, suspensão e suporte.

## 4. Fora do primeiro lançamento

- Aceitar USDT ou outras criptomoedas como pagamento.
- Conversão automática BTC/USDT.
- Custódia de saldo de clientes.
- Escrow custodial.
- Marketplace de produtos físicos.
- Aplicativo móvel nativo.
- Afiliados, assinaturas e publicidade avançada.

## 5. Experiência do usuário

- Exibir preço principal em USD e equivalente estimado em BTC.
- Mostrar cotação utilizada, fonte, horário e validade.
- Informar valor BTC, rede, comissão, prazo e custos conhecidos antes do pagamento.
- Explicar Lightning e on-chain em linguagem simples.
- Diferenciar pagamento detectado, pagamento confirmado e pedido concluído.
- Nunca marcar pedido como pago por clique, captura de tela ou declaração do comprador.
- Informar formato, tamanho, licença, requisitos e conteúdo do arquivo antes da compra.

## 6. Modelo comercial pendente

A Goldanki cobrará comissão percentual. Ainda é necessário definir percentual, base de cálculo e quem suporta economicamente a comissão: comprador, vendedor ou preço final. O checkout não pode esconder taxas nem aplicar regra implícita.

## 7. Critérios de sucesso

- Vendedor consegue criar conta, cadastrar destino de recebimento e publicar produto permitido.
- Comprador entende oferta, licença, preço e fluxo de pagamento.
- Sistema identifica pagamento correto para o pedido.
- Entrega ocorre somente após os critérios de confirmação definidos.
- Histórico permite reconstruir o que ocorreu.
- Comissão é calculada de forma reproduzível.
- Arquivos e dados não ficam publicamente acessíveis.
- Existe processo de suporte, denúncia, suspensão e resposta a incidentes.

## 8. Bloqueadores antes de pagamentos reais

1. Provar pagamento direto ao vendedor e à Goldanki.
2. Definir comportamento de Lightning e on-chain, incluindo falhas e pagamentos parciais.
3. Definir confirmação, expiração e reembolso.
4. Avaliar obrigações legais e fiscais nos países de operação.
5. Criar controles contra conteúdo ilícito, fraude, malware e violação de direitos autorais.
6. Proteger arquivos, contas e destinos de recebimento.