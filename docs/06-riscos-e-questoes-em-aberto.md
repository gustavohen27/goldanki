# 06 — Riscos e questões em aberto

## 1. Classificação

- **Decidido:** requisito informado pelo responsável.
- **Proposta:** caminho recomendado, ainda sujeito a validação.
- **Pendente:** decisão ou prova necessária.
- **Bloqueador de produção:** não aceitar pagamentos reais até resolver.

## 2. Riscos prioritários

| Risco | Nível inicial | Resposta necessária |
|---|---|---|
| Split Lightning direto entre vendedor e Goldanki | Crítico | Provar mecanismo não custodial |
| Pagamento on-chain para múltiplos beneficiários | Alto | Projetar assinatura, taxas e compatibilidade |
| Enquadramento jurídico da intermediação cripto | Crítico | Revisão jurídica nas jurisdições |
| Reembolso de pagamento irreversível | Alto | Política e processo |
| Vendedor malicioso ou produto ilícito | Alto | Moderação e denúncias |
| Malware em arquivo | Alto | Quarentena e análise |
| Roubo de conta ou mudança de carteira | Alto | Proteção reforçada |
| Cotação incorreta/indisponível | Médio/alto | Fonte confiável e expiração |
| Fraude de webhook/pagamento | Crítico | Autenticação e idempotência |
| Custos de plano gratuito | Médio | Monitorar limites e preparar migração |
| Operação internacional e dados | Alto | Avaliação legal e de privacidade |

## 3. Questões financeiras

1. Qual percentual da comissão?
2. A comissão será adicionada ao preço ou descontada da parte do vendedor?
3. Quem paga taxas de rede e provedor?
4. Como tratar vendas de valor muito baixo?
5. Qual janela de cotação?
6. Qual critério de confirmação on-chain?
7. Qual mecanismo Lightning?
8. Como pagar comissão sem custódia?
9. Como tratar pagamentos parciais, excedentes, atrasados e duplicados?
10. Como comprovar controle do destino de recebimento?

## 4. Questões comerciais

1. A Goldanki será responsável pela venda perante o comprador ou o vendedor será o fornecedor? Exige revisão jurídica.
2. Quais categorias serão proibidas?
3. Quais idiomas estarão disponíveis?
4. Compra exigirá conta?
5. Quais informações mínimas serão exigidas de vendedores?
6. Como funcionarão suporte e contestação?
7. Haverá licença padrão?
8. Como funcionarão atualizações e suporte dos produtos?

## 5. Revisões legais e territoriais

Avaliar atividade empresarial e tributação, consumidor e comércio eletrônico, proteção de dados e transferências internacionais, regulação de ativos virtuais, sanções, direitos autorais, registros e documentos fiscais e tratamento de vendedores e compradores em diferentes países.

Disponibilidade técnica de um provedor não significa que seu uso seja permitido ou adequado em todas as jurisdições.

## 6. Avaliação de fornecedores

Para cada candidato, verificar países atendidos, Lightning e on-chain, split, controle das chaves, taxas, limites, política comercial, KYC/AML, webhooks, segurança, disponibilidade, suporte, limites gratuitos e possibilidade de migração.

## 7. Critério de go/no-go

Não aceitar dinheiro real se o recebimento direto não estiver comprovado, comissão não for auditável, pagamento não puder ser verificado, não houver tratamento de exceções e reembolsos, arquivos puderem ser acessados sem autorização, não houver suporte ou questões jurídicas essenciais não tiverem avaliação.

## 8. Controle de mudanças

Mudança em custódia, comissão, rede, jurisdição ou papel da plataforma exige atualizar este documento, a arquitetura e o fluxo de pedidos.