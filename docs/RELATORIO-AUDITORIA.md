# Relatório de auditoria técnica — EcoConecta

**Revisão documental:** 3 de dezembro de 2026  
**Repositório:** https://github.com/Crebejcon/EcoConecta  
**Branch de referência:** `main`  
**Último commit verificado nesta revisão:** `0c480bafc8b72ef444e94f602bc8aea9094e5812` — correção da tela de recuperação de senha e do fluxo de confirmação.  
**Projeto Supabase:** `ienmjergjkcytnvpfkkj`

## 1. Resumo executivo

O EcoConecta é uma aplicação web estática em HTML, CSS e JavaScript, integrada ao Supabase. A versão principal contém autenticação por e-mail/senha, consulta de pontos ativos, registro de eletrônicos, histórico individual, notificações e painel administrativo para atualização de status e cadastro de pontos.

**Classificação:** MVP demonstrável, com endurecimento de banco e verificações automatizadas documentadas. Não está homologado integralmente para operação institucional nem certificado como seguro ou juridicamente conforme.

## 2. Estado do código e publicação

A branch `main` é a referência de entrega. A preparação comercial e as correções de segurança foram incorporadas à principal; a documentação antiga que dizia que a branch `commercial-readiness` permanecia isolada estava desatualizada e foi substituída nesta revisão.

- Commit de integração principal documentado: `8685fc49d17cb12294d90522628b79424830b0c2`.
- Commit mais recente consultado nesta revisão: `0c480bafc8b72ef444e94f602bc8aea9094e5812`.
- Status combinado do commit mais recente consultado: Vercel `success`, com destino de deploy disponível no GitHub.
- As migrações versionadas consultadas no Supabase são:
  - `20261202192125_tighten_rls_function_grants_and_user_indexes`
  - `20261202192155_move_security_definer_functions_to_private_schema`
  - `20261202192212_separate_public_and_admin_collection_point_reads`
  - `20261202205240_enforce_least_privilege_table_grants`

A indicação Vercel success comprova o status reportado pela integração para o commit consultado; não equivale a teste funcional completo no navegador.

## 3. Arquitetura e funcionalidades existentes

- Frontend estático: `index.html`, `styles.css`, `app.js`.
- Supabase Auth e PostgreSQL.
- Tabelas de negócio: `profiles`, `collection_points`, `electronics`, `notifications`.
- Migrações SQL versionadas e políticas RLS.
- Hospedagem web com integração Vercel.

Funcionalidades presentes no código:
1. cadastro e login por e-mail e senha;
2. consulta e pesquisa de pontos ativos;
3. registro de eletrônicos;
4. histórico do próprio usuário;
5. notificações de atualização;
6. painel administrativo para atualizar status e cadastrar pontos;
7. recuperação/redefinição de senha implementada no frontend, ainda pendente de homologação ponta a ponta por e-mail real.

## 4. Segurança e banco de dados

As quatro tabelas de negócio foram verificadas com RLS habilitado. As migrações registram:
- movimentação de funções privilegiadas para schema `private` e restrição de execução;
- separação das políticas de leitura pública e administrativa de pontos;
- índices em `electronics.user_id` e `notifications.user_id`;
- redução de grants ao princípio do menor privilégio;
- restrições para impedir autoelevação de papel e escolha indevida do status inicial.

Os testes transacionais documentados cobriram criação automática de perfil, inserção de eletrônico, notificação após mudança de status, isolamento entre usuários, acesso administrativo e bloqueio de autoelevação. Os dados de teste foram revertidos/limpos.

**Limitações de segurança ainda abertas:**
- Security Advisor reportou `auth_leaked_password_protection`: proteção contra senhas vazadas desativada/indisponível no plano consultado.
- Confirmar no Dashboard que `private` não está na lista de Exposed schemas da Data API.
- Confirmar Site URL e Redirect URLs no Auth.
- Não foi realizada nesta revisão uma varredura independente completa de todos os históricos, artefatos binários e segredos do repositório.
- A chave publicável do Supabase no frontend não é uma chave administrativa; a segurança depende de RLS e grants corretos. Nunca incluir `service_role` no frontend ou em pacote público.

## 5. Dados operacionais

Na última inspeção documentada, `collection_points` estava vazia. Não anunciar cobertura geográfica, locais reais homologados ou operadores parceiros até validar e cadastrar cada ponto com autorização, endereço, materiais aceitos, horário e contato.

Os dados fictícios da página `demo/index.html` são exclusivamente demonstrativos, não são inseridos no Supabase e não representam parceiros reais.

## 6. Testes e evidências

**Verificações técnicas documentadas como aprovadas:**
- RLS habilitada nas quatro tabelas;
- fluxos transacionais de banco para perfil, registro e notificação;
- isolamento de registros entre dois usuários simulados;
- acesso administrativo simulado;
- bloqueio de autoelevação;
- grants mínimos e índices;
- limpeza dos dados temporários;
- workflow GitHub Actions Quality checks registrado como sucesso em execução anterior;
- status Vercel `success` no commit `0c480bafc8b72ef444e94f602bc8aea9094e5812`.

**Não declarar como concluídos:**
- cadastro/confirmacão/login/logout e recuperação de senha ponta a ponta com caixa real;
- teste de navegador em Android, iOS e desktop;
- testes de carga, abuso e pentest independente;
- restauração de backup;
- revisão jurídica de LGPD, titularidade, licenças e contrato;
- validação operacional dos pontos de coleta.

## 7. Pendências para homologação do comprador

1. Confirmar Auth Site URL e Redirect URLs.
2. Confirmar que o schema `private` não está exposto na Data API.
3. Executar fluxos reais de e-mail em ambiente controlado.
4. Realizar testes manuais em celulares e computadores.
5. Cadastrar pontos reais após validação com operadores.
6. Definir backup, restauração, monitoramento, suporte e continuidade.
7. Revisar titularidade, licenças, LGPD, termos e contrato.

## 8. Conclusão

A versão principal está atualizada com as correções documentadas e o commit consultado apresenta status Vercel success. O produto é adequado para demonstração comercial como MVP e para avaliação técnica por potenciais compradores. Não deve ser apresentado como plataforma integralmente homologada, certificada, com pontos reais ativos ou pronta para operação crítica sem concluir as pendências acima.
