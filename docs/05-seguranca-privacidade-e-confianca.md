# 05 — Segurança, privacidade e confiança

## 1. Objetivo

A Goldanki lidará com contas, pagamentos, arquivos e dados pessoais. Segurança é requisito desde o início.

## 2. Contas

- Usar autenticação gerenciada ou implementação revisada.
- Confirmar e-mail quando apropriado.
- Proteger sessões, recuperação de senha e alterações críticas.
- Aplicar limitação de tentativas.
- Exigir autenticação reforçada para ações administrativas e sensíveis.
- Nunca confiar em campos do navegador para determinar permissões.

## 3. Autorização

- Aplicar menor privilégio.
- Comprador acessa somente seus pedidos e downloads autorizados.
- Vendedor gerencia somente seus produtos e informações.
- Ações administrativas têm permissões separadas e auditadas.
- Verificar autorização no servidor em toda operação.
- Testar acesso entre contas e elevação indevida de privilégios.

## 4. Upload e armazenamento

Arquivos podem conter malware, scripts ou conteúdo ilícito. Exigir armazenamento privado, lista de formatos permitidos, validação real do conteúdo, limites de tamanho e quantidade, nomes gerados pelo servidor, análise antimalware quando viável, limites de descompressão, rejeição de arquivos corrompidos, hash de integridade, quarentena e links temporários.

Não confiar apenas na extensão ou no Content-Type enviado pelo navegador.

## 5. XSS e conteúdo

Descrições, nomes e metadados são entradas não confiáveis. Escapar conteúdo por padrão, sanitizar HTML permitido, evitar inserir texto de usuário diretamente no HTML e validar URLs. Considerar política de segurança de conteúdo.

## 6. Segurança financeira

- Nunca solicitar ou armazenar chave privada ou seed phrase.
- Não expor credenciais no frontend.
- Validar pagamentos no servidor.
- Autenticar webhooks e proteger contra repetição.
- Usar idempotência.
- Não aceitar captura de tela como prova técnica.
- Não liberar download antes da confirmação.
- Manter trilha de auditoria.
- Separar teste e produção.
- Testar com moedas sem valor real antes de pagamentos reais.

## 7. Destinos de recebimento

Validar formato, rede e compatibilidade. Registrar alterações e exigir confirmação do vendedor. A prova de controle depende do tipo de carteira e rede; um endereço informado não prova, por si só, propriedade. Definir método seguro sem solicitar segredos.

## 8. Privacidade

Aplicar minimização de dados. Antes do lançamento, definir controlador e operadores, finalidades e bases legais, categorias de dados, retenção e descarte, direitos dos titulares, compartilhamento com provedores, transferências internacionais e resposta a incidentes.

Não publicar dados pessoais reais em issues, commits, screenshots ou documentação pública.

## 9. Logs

Registrar eventos importantes de produto, pedido, pagamento, download, denúncia, suspensão e administração. Logs devem ter horário confiável, ator e recurso, acesso restrito e retenção definida. Não registrar segredos nem dados excessivos.

## 10. Administração e moderação

Proteger painel administrativo com autenticação reforçada. Separar suporte, moderação e funções financeiras. Registrar motivo e autor de ações. Oferecer denúncias e procedimento para malware, fraude, direitos autorais e conteúdo proibido. Decisões automatizadas de alto impacto devem permitir revisão adequada.

## 11. Continuidade

Preparar procedimentos para vazamento de credenciais, acesso indevido a arquivos, conta comprometida, webhook fraudulento, falha de cotação, indisponibilidade de pagamento, erro de comissão e perda de dados. Testar restauração de backups.

## 12. Critérios antes de produção

Revisar regras de acesso, testes de autorização, upload/download privado, dependências, segredos, webhooks, idempotência, logs, privacidade, resposta a incidentes e fluxos financeiros.