# 08 — Glossário para iniciantes

| Termo | Explicação simples |
|---|---|
| Bitcoin (BTC) | Criptoativo que a Goldanki pretende aceitar como pagamento inicial. |
| Satoshi (sat) | Menor unidade do Bitcoin. 1 BTC equivale a 100.000.000 satoshis. |
| Blockchain | Registro compartilhado de transações mantido por uma rede de computadores. |
| On-chain | Pagamento registrado diretamente na blockchain principal do Bitcoin. |
| Lightning Network | Rede que permite pagamentos Bitcoin rápidos, geralmente com taxas menores. |
| Carteira | Aplicação ou dispositivo que permite controlar criptoativos. |
| Endereço | Identificador público usado para receber determinado tipo de pagamento. Não é senha. |
| Chave privada | Segredo que autoriza movimentações. Nunca deve ser compartilhado. |
| Seed phrase | Conjunto de palavras que pode recuperar uma carteira. Nunca deve ser enviado à Goldanki ou colocado no GitHub. |
| Invoice | Instrução de cobrança, geralmente com valor e prazo, usada em Lightning. |
| Cotação | Preço de referência de um ativo em relação a outra moeda, como BTC/USD. |
| USDT | Stablecoin projetada para acompanhar o dólar. Na primeira versão será apenas referência, não pagamento. |
| Stablecoin | Criptoativo projetado para acompanhar uma referência, como dólar. Ainda possui riscos. |
| Comissão | Percentual da venda que remunera a Goldanki. |
| Split de pagamento | Divisão de um pagamento entre dois ou mais destinatários. A viabilidade precisa ser comprovada em cada rede. |
| Não custodial | Modelo em que a plataforma não controla nem guarda fundos dos usuários. |
| Custodial | Modelo em que um serviço controla ou guarda fundos em nome de usuários. |
| Webhook | Aviso automático enviado por um serviço a outro sistema. Deve ser autenticado. |
| Idempotência | Propriedade que impede processar o mesmo evento duas vezes e duplicar uma operação. |
| Confirmação | Evidência de inclusão de uma transação na blockchain; o nível de segurança depende do contexto. |
| Testnet / Signet | Ambientes de teste Bitcoin. Moedas de teste não têm valor monetário na rede principal. |
| UTXO | Saída de transação ainda não gasta, que pode ser usada em outra transação. |
| KYC | Processo de identificação/verificação de clientes, quando aplicável. |
| AML | Controles de prevenção à lavagem de dinheiro. |
| LGPD | Lei brasileira de proteção de dados pessoais. |
| XSS | Vulnerabilidade em que conteúdo malicioso pode executar no navegador de outra pessoa. |
| MVP | Produto Mínimo Viável: primeira versão com funcionalidades essenciais. |

## Regras de segurança

1. Nunca compartilhe seed phrase ou chave privada, inclusive com suporte.
2. Nunca instale carteira ou extensão por link enviado por desconhecido.
3. Antes de enviar Bitcoin, confira rede, endereço, valor e destinatário.
4. Transações confirmadas normalmente não podem ser desfeitas por um administrador.
5. Moedas de testnet/signet não são dinheiro real.
6. Imagem de comprovante não prova que pagamento foi concluído.
7. Ninguém da Goldanki deve pedir seed phrase para liberar compra.

## Como explicar o pagamento ao comprador

- **Bitcoin On-chain:** “Pague pela rede principal do Bitcoin. A confirmação pode levar algum tempo e a taxa de rede varia.”
- **Bitcoin Lightning:** “Pague pela Lightning Network. O pagamento costuma ser rápido. Sua carteira precisa oferecer suporte à Lightning.”

Os textos finais devem refletir o provedor escolhido e ser revisados antes do lançamento.