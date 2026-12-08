# 04 — Fluxo de pagamentos e pedidos

## 1. Objetivo

Especificar o acompanhamento de uma compra desde o checkout até a entrega. A implementação depende da escolha e validação do mecanismo de pagamento.

## 2. Estados sugeridos

| Estado | Significado | Libera download? |
|---|---|---|
| draft | Checkout não iniciado | Não |
| awaiting_payment | Instrução válida criada | Não |
| payment_detected | Pagamento observado, ainda não final | Não |
| payment_confirmed | Critério de confirmação atingido | Sim, após demais verificações |
| delivery_available | Download autorizado | Sim |
| completed | Fluxo normal concluído | Conforme licença |
| expired | Instrução venceu | Não |
| underpaid | Valor inferior ao esperado | Não |
| overpaid | Valor superior ao esperado | Não automaticamente |
| late_payment | Pagamento após expiração | Não automaticamente |
| payment_failed | Tentativa falhou | Não |
| refund_requested | Reembolso em análise | Não altera o pagamento original |
| refund_processing | Reembolso autorizado e em envio | Não |
| refunded | Reembolso verificado | Conforme decisão registrada |
| disputed | Caso sob análise | Conforme decisão |
| cancelled | Cancelado antes da conclusão financeira | Não |

Transições devem ser explícitas. Evento repetido não pode gerar entrega ou comissão duplicada.

## 3. Fluxo normal

1. Comprador escolhe produto e licença.
2. Servidor valida oferta, preço e vendedor.
3. Sistema consulta cotação BTC/USD e registra fonte e horário.
4. Calcula valor em satoshis com arredondamento documentado.
5. Calcula comissão conforme configuração vigente.
6. Checkout mostra valores, rede, prazo e instruções.
7. Pedido e tentativa de pagamento são persistidos.
8. Serviço observa transação ou recebe evento autenticado.
9. Servidor valida destinatário, valor, rede, pedido, prazo e identificadores.
10. Aplica política de confirmação da rede.
11. Verifica liquidação das parcelas do vendedor e da Goldanki conforme arquitetura aprovada.
12. Confirma pedido e autoriza entrega.
13. Disponibiliza histórico e comprovante.

O cliente web nunca pode marcar pedido como pago.

## 4. Comissão pendente

Definir percentual, base de cálculo, se é adicionada ao preço ou descontada da parte do vendedor, arredondamento em satoshis, valores mínimos e tratamento de pagamento parcial, excedente e reembolso.

Guardar no pedido cópia imutável da regra e valores usados. Alterar taxa no painel não modifica pedidos antigos.

## 5. Lightning

Uma invoice possui valor, destinatário e expiração. Monitoramento precisa reconhecer pagamento concluído e eventos duplicados. Pagamento expirado, falho ou não liquidado não libera produto. A solução de split entre vendedor e Goldanki ainda precisa ser comprovada. MPP não deve ser tratado como split comercial automático entre beneficiários.

## 6. On-chain

Uma transação pode ser observada antes das confirmações exigidas. Definir número de confirmações por análise de risco e valor. Tratar reorganização da cadeia, substituição, taxa insuficiente, transação não confirmada e endereço incorreto. Múltiplas saídas podem ser uma opção técnica, mas exigem desenho seguro de assinatura e carteira.

## 7. Idempotência

Cada pedido, tentativa e evento externo deve ter identificador único. Reprocessar webhook ou evento não pode criar compra, liberar produto, pagar comissão ou repassar valor duas vezes. Usar restrições únicas e processamento transacional.

## 8. Cotação e expiração

Persistir provedor e cotação. Exibir preço USD, preço BTC, fonte, horário e prazo. Após expiração, não recalcular silenciosamente o pedido antigo. Criar nova tentativa ou encaminhar pagamento tardio para análise.

## 9. Cenários obrigatórios de teste

Pagamento correto, parcial, excedente, duplicado, atrasado, invoice expirada, rede errada, confirmação atrasada, webhook inválido ou repetido, provedor indisponível, carteira incompatível, mudança de destino, comissão inferior ao custo e falha entre pagamento e liberação do download.

## 10. Reembolso

Reembolso é uma nova operação, não reversão do pagamento original. Registrar solicitação, motivo, decisão, responsável, destino confirmado por processo seguro, valor, taxa, identificador da transação e estado. Nunca solicitar chave privada ou seed phrase.

## 11. Comprovante

Incluir identificador do pedido, data/hora, produto, vendedor, licença, valor USD, valor BTC, cotação e fonte, rede, comissão, estado e referência técnica apropriada. Não incluir segredos ou dados pessoais excessivos.