# Relatório de auditoria técnica — EcoConecta

**Data da inspeção:** 2 de dezembro de 2026  
**Repositório inspecionado:** `Crebejcon/EcoConecta`  
**Branch de preparação:** `commercial-readiness`  
**Projeto Supabase:** referência `ienmjergjkcytnvpfkkj`  
**Escopo:** inspeção estática do frontend, estrutura do banco, políticas RLS, funções e alertas do Supabase.

## 1. Resumo executivo

O EcoConecta já possui um fluxo básico coerente: autenticação, consulta de pontos de coleta, registro de eletrônicos, histórico, notificações e administração. A aplicação é um frontend estático em HTML/CSS/JavaScript integrado diretamente ao Supabase.

O projeto Supabase respondeu com estado `ACTIVE_HEALTHY`. Foram identificadas oportunidades e riscos de segurança que precisam ser tratados antes de uma comercialização como solução pronta para operação institucional.

**Classificação atual: protótipo funcional em preparação comercial — ainda não certificado como pronto para produção.**

## 2. Componentes encontrados

- `index.html`: página pública, autenticação, área do usuário, painel administrativo e formulários.
- `styles.css`: layout responsivo e identidade visual.
- `app.js`: cliente Supabase, autenticação, consultas, inserções e atualizações.
- Banco público: `profiles`, `collection_points`, `electronics`, `notifications`.
- Todas as quatro tabelas consultadas estão com RLS habilitado.
- Nenhuma Edge Function foi encontrada.
- A consulta atual do histórico retornou três migrações versionadas aplicadas em 2 de dezembro de 2026.

## 3. Alertas confirmados no Supabase

### 3.1 Funções SECURITY DEFINER expostas — corrigido na branch de preparação e no banco

O linter identificou três funções executáveis por `anon`, `authenticated` e `PUBLIC`:
- `public.handle_new_user()`
- `public.is_admin()`
- `public.notify_electronics_status()`

As definições inspecionadas usam `SET search_path TO ''` e referências qualificadas, o que é uma boa proteção contra manipulação de search_path. Ainda assim, a exposição precisa ser ajustada com cuidado.

- `handle_new_user` e `notify_electronics_status` são funções de trigger. Avaliar e restringir execução direta via API, preservando a execução pelo mecanismo de triggers.
- `is_admin` é chamada pelas políticas RLS. Não revogar sua execução indiscriminadamente: isso pode quebrar leituras e operações administrativas. O desenho ideal deve separar políticas públicas de políticas autenticadas e manter a checagem administrativa protegida contra recursão de RLS.

**Correção aplicada:** as três funções foram movidas para o schema `private`, que não deve ser exposto pela API; execução direta foi revogada para `anon` e `PUBLIC`. A função `private.is_admin()` permanece executável apenas por `authenticated`, pois as políticas RLS dependem dela. As políticas foram separadas por papel e a consulta administrativa simulada para o usuário administrador retornou `true`. O teste de leitura anônima de pontos ativos também executou sem erro. O linter deixou de reportar as funções; permanece apenas o alerta de proteção contra senhas vazadas.

### 3.2 Proteção contra senhas vazadas desativada — pendente de configuração no painel

O Supabase reportou que a proteção de senhas comprometidas está desativada. Habilitar a proteção em Authentication → Settings → Password / Password Security (a nomenclatura pode variar no painel), ativando leaked password protection. Revisar política de senha e testar cadastro/login. A integração de ferramentas disponível nesta sessão não oferece alteração dessa configuração de Auth; ela permanece como uma ação no Dashboard.

### 3.3 Políticas permissivas duplicadas — corrigido

A tabela `collection_points` tem políticas permissivas sobrepostas para leitura. As políticas foram divididas por papel: usuários anônimos consultam somente pontos ativos; usuários autenticados consultam pontos ativos ou, se administradores, os demais pontos. Inserção, alteração e exclusão de pontos foram limitadas a administradores autenticados. O alerta de políticas duplicadas desapareceu no linter. O comportamento deve continuar sendo testado no navegador.

Objetivos preservados:
- leitura pública apenas dos pontos ativos;
- acesso administrativo necessário para gerenciar pontos;
- proteção de inserção, alteração e exclusão para usuários comuns.

### 3.4 Índices ausentes em chaves estrangeiras — corrigido

Não foram encontrados índices para:
- `electronics.user_id`
- `notifications.user_id`

Criados os índices `electronics_user_id_idx` e `notifications_user_id_idx`.

## 4. Revisão de RLS e autorização

As quatro tabelas consultadas têm RLS habilitado. Foram encontradas políticas de leitura e escrita próprias por usuário e políticas administrativas.

Pontos positivos:
- inserção de eletrônicos vinculada a `auth.uid()`;
- leitura de registros próprios ou por administrador;
- leitura de notificações próprias;
- atualização do perfil limitada ao próprio usuário e com `role = 'user'` no `WITH CHECK`, impedindo autoelevação simples para admin;
- checagem de administração centralizada em `is_admin()`.

Pontos a revisar:
- várias políticas usam o papel `public` em vez de limitar explicitamente a `authenticated` quando apropriado;
- a função `is_admin()` precisa continuar executável nos contextos em que as políticas a invocam;
- verificar políticas de DELETE e privilégios SQL efetivos, além das políticas listadas;
- testar tentativas de acesso cruzado entre duas contas distintas.

## 5. Revisão estática do frontend

### Pontos positivos
- Saída de dados de texto é escapada antes de ser inserida em HTML na maioria dos componentes dinâmicos.
- Consultas do histórico e notificações filtram pelo ID do usuário.
- O frontend não contém uma chave `service_role` no arquivo `app.js` inspecionado.
- A chave presente no frontend tem formato de chave publicável, apropriado para cliente web quando RLS está corretamente configurado.
- Uso de `rel="noopener"` em links externos com `target="_blank"`.

### Melhorias necessárias
- Fixar uma versão específica do SDK Supabase no CDN em vez de usar o alias flutuante `@2`; avaliar integridade/subresource integrity ou empacotamento.
- Tratar erros de rede e de autenticação com mensagens amigáveis e sem expor detalhes internos.
- Confirmar que o schema `private` não está incluído na lista de schemas expostos pela API do projeto Supabase.
- O fluxo de recuperação e redefinição de senha foi implementado na branch de preparação; ainda precisa de teste real de e-mail e configuração da URL de redirecionamento permitida no Supabase.
- Implementar exclusão de conta e solicitação de exclusão de dados, com procedimento seguro no backend.
- Adicionar estados de carregamento, prevenção de envio duplicado e validação de formulários.
- Considerar proteção contra abuso, rate limiting e monitoramento.
- Incluir testes automatizados de fluxos essenciais.


## 5.1 Correções já aplicadas na branch de preparação e no Supabase

- Os links de localização agora passam por validação de protocolo e somente são renderizados quando usam `http:` ou `https:`; isso reduz o risco de links com esquemas executáveis.
- A opção de estado do eletrônico foi normalizada para “Funcionando”, removendo o espaço inicial.
- As funções privilegiadas foram movidas para o schema `private` e os privilégios de execução foram restringidos.
- Políticas RLS foram explicitadas para `anon` e `authenticated`; administradores autenticados mantêm acesso administrativo.
- Foram criados índices nas colunas `user_id` de eletrônicos e notificações.
- Foi implementada a interface de recuperação e redefinição de senha no frontend.

Essas alterações estão somente na branch `commercial-readiness` e na PR de documentação/correções. Não foram publicadas na branch principal nem no site de produção. Ainda precisam passar por testes de navegador e homologação antes de merge.

## 6. Conteúdo e dados operacionais

Na consulta realizada:
- `profiles`: 1 linha;
- `collection_points`: 0 linhas;
- `electronics`: 0 linhas;
- `notifications`: 0 linhas.

Assim, a listagem pública de pontos de coleta ficará vazia até que locais reais sejam cadastrados. Antes de vender a solução como serviço operacional, validar cada ponto, endereço, materiais aceitos, horários, contato e autorização do operador.

## 7. Testes realizados e limitações

**Realizados**
- Leitura dos arquivos `index.html`, `app.js` e `styles.css`.
- Consulta do estado do projeto Supabase.
- Listagem de tabelas, colunas, chaves estrangeiras e estado de RLS.
- Inspeção das políticas RLS, definições de funções, triggers e índices.
- Consulta dos alertas de segurança, desempenho e saúde do Supabase.
- Verificação dos privilégios das três funções no schema `private`: nenhuma é executável por `anon` ou `PUBLIC`; somente `private.is_admin()` é executável por `authenticated`.
- Simulação da checagem de administrador para o usuário administrativo cadastrado: retornou `true`.
- Consulta como papel `anon` à tabela de pontos de coleta: executou sem erro e retornou somente linhas visíveis pela política pública.
- Nova consulta do linter: os alertas de funções SECURITY DEFINER e políticas duplicadas foram eliminados; permanece a proteção de senha vazada.
- Busca por ocorrência de `service_role` no índice de código do repositório; nenhum resultado foi retornado. Isso não equivale a uma varredura completa de histórico, arquivos binários ou segredos.
- Criação da branch de documentação `commercial-readiness`, sem alterar a branch principal.

**Não realizados / precisam de acesso e ambiente de teste**
- Teste real de cadastro, confirmação de e-mail, login, logout e recuperação de senha.
- Teste de criação de registro, alteração de status e disparo de notificação.
- Testes com duas contas comuns e uma conta administradora.
- Testes de RLS por API, tentativa de acesso indevido e testes de carga.
- Teste automatizado de navegador e verificação independente do deploy Vercel.
- Revisão jurídica de LGPD, termos, contrato e titularidade de dados.

Não se declara que esses testes passaram.

## 8. Plano de correção recomendado

1. Criar ambiente de homologação separado.
2. Versionar o schema atual e as políticas em migrações.
3. Concluído: ajustar privilégios de funções trigger e políticas RLS; conferir o reteste.
4. Ativar proteção de senhas vazadas e configurar URLs de autenticação.
5. Concluído: adicionar índices necessários.
6. Corrigir validação de URLs e detalhes de UX do frontend.
7. Executar testes funcionais e de autorização.
8. Validar política de privacidade, termos, retenção e exclusão de dados.
9. Somente então promover a versão homologada para produção.

## 9. Conclusão

O EcoConecta possui uma base de produto demonstrável, mas a auditoria encontrou pendências concretas de segurança, configuração e operação. As correções de banco descritas foram aplicadas e verificadas parcialmente. A versão ainda não deve ser anunciada como pronta para operação institucional: falta ativar a proteção de senhas vazadas no Dashboard, testar o fluxo de recuperação por e-mail, validar cadastro/login e realizar testes funcionais completos no navegador e com contas de papéis distintos.


## 10. Reteste complementar — 2 de dezembro de 2026

Foram executados testes transacionais diretamente no PostgreSQL, com dados temporários e rollback/limpeza ao final:

- **Cadastro de perfil:** inserção temporária em `auth.users` acionou `on_auth_user_created` e criou o perfil correspondente.
- **Registro de eletrônico:** o fluxo de inserção na tabela `electronics` funcionou para usuário autenticado simulado.
- **Notificação automática:** a alteração temporária de status gerou a notificação correspondente.
- **Isolamento entre usuários:** duas contas de teste visualizaram somente um registro cada; o administrador visualizou os dois registros.
- **Privilégios do schema privado:** `anon` não possui USAGE no schema `private`; `authenticated` possui o acesso necessário às políticas.
- **Índices:** os dois índices esperados estão presentes.
- **Limpeza:** as contas e registros temporários foram removidos; a verificação final não encontrou perfis ou eletrônicos de teste remanescentes.

O teste de fluxo de banco não substitui cadastro real por e-mail, confirmação, login de navegador, redefinição de senha, testes visuais/responsivos, teste de carga ou homologação independente.

O Security Advisor continua apontando somente o alerta `auth_leaked_password_protection` (proteção contra senhas vazadas desativada). O projeto não oferece, nesta sessão, uma operação de ferramenta para alterar essa configuração do Auth.

O schema `private` está protegido por privilégios de schema no banco, mas a lista de schemas expostos na configuração da Data API deve ser confirmada no Dashboard. Não foi possível validar a implantação web em navegador nesta rodada; a branch `commercial-readiness` continua separada da `main` e não foi publicada na Vercel.

**Status atualizado:** banco e fluxos transacionais essenciais testados com sucesso; preparação comercial avançada, mas ainda não certificada como pronta para produção ou transferência integral.


- **Proteção contra autoelevação:** tentativa de usuário comum alterar o próprio papel para `admin` foi rejeitada pela política RLS (`WITH CHECK`), com erro de violação de política. O usuário de teste foi removido após a verificação.


## 11. Correção adicional de privilégio mínimo

Uma segunda inspeção dos grants SQL revelou privilégios de tabela excessivos para `anon` e `authenticated` (a RLS já bloqueava várias operações, mas a camada de privilégios também precisava ser reduzida). A migração `202612020004_enforce_least_privilege_table_grants` revogou grants amplos e concedeu apenas operações necessárias por tabela/coluna. Também restringiu a criação de eletrônicos para que usuários não possam escolher o status inicial: novos registros entram como `Recebido`.

A verificação confirmou que:
- anon não possui SELECT em perfis nem INSERT em eletrônicos;
- authenticated não pode inserir perfis, alterar papel, definir status no INSERT ou editar conteúdo de notificações;
- authenticated só pode atualizar a coluna status de eletrônicos (a política RLS continua exigindo administrador);
- o fluxo usuário → registro → atualização pelo admin → notificação automática passou no teste transacional.

O frontend também passou a acrescentar `noreferrer` aos links externos abertos em nova aba.
