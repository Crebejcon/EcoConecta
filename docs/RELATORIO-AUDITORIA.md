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
- A listagem de migrações retornou vazia; isso indica ausência de histórico de migrações registrado pela ferramenta, não prova ausência de alterações manuais anteriores.

## 3. Alertas confirmados no Supabase

### 3.1 Funções SECURITY DEFINER expostas — prioridade alta

O linter identificou três funções executáveis por `anon`, `authenticated` e `PUBLIC`:
- `public.handle_new_user()`
- `public.is_admin()`
- `public.notify_electronics_status()`

As definições inspecionadas usam `SET search_path TO ''` e referências qualificadas, o que é uma boa proteção contra manipulação de search_path. Ainda assim, a exposição precisa ser ajustada com cuidado.

- `handle_new_user` e `notify_electronics_status` são funções de trigger. Avaliar e restringir execução direta via API, preservando a execução pelo mecanismo de triggers.
- `is_admin` é chamada pelas políticas RLS. Não revogar sua execução indiscriminadamente: isso pode quebrar leituras e operações administrativas. O desenho ideal deve separar políticas públicas de políticas autenticadas e manter a checagem administrativa protegida contra recursão de RLS.

**Ação:** pendente de correção controlada e reteste. Nenhuma permissão foi alterada durante esta auditoria.

### 3.2 Proteção contra senhas vazadas desativada — prioridade alta

O Supabase reportou que a proteção de senhas comprometidas está desativada. Habilitar a proteção no painel de autenticação, revisar política de senha e testar cadastro/login.

### 3.3 Políticas permissivas duplicadas — prioridade média

A tabela `collection_points` tem políticas permissivas sobrepostas para leitura. Consolidar políticas sem bloquear:
- leitura pública apenas dos pontos ativos;
- acesso administrativo necessário para gerenciar pontos;
- proteção de inserção, alteração e exclusão para usuários comuns.

### 3.4 Índices ausentes em chaves estrangeiras — prioridade média/baixa

Não foram encontrados índices para:
- `electronics.user_id`
- `notifications.user_id`

Criar índices após validar o plano de consulta e aplicar a alteração por migração versionada.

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
- Implementar fluxo de recuperação de senha e confirmação/reenvio de e-mail.
- Implementar exclusão de conta e solicitação de exclusão de dados, com procedimento seguro no backend.
- Adicionar estados de carregamento, prevenção de envio duplicado e validação de formulários.
- Fixar uma versão específica do SDK Supabase no CDN em vez de usar o alias flutuante `@2`; avaliar integridade/subresource integrity ou empacotamento.
- Considerar proteção contra abuso, rate limiting e monitoramento.
- Incluir testes automatizados de fluxos essenciais.


## 5.1 Correções já aplicadas na branch de preparação

- Os links de localização agora passam por validação de protocolo e somente são renderizados quando usam `http:` ou `https:`; isso reduz o risco de links com esquemas executáveis.
- A opção de estado do eletrônico foi normalizada para “Funcionando”, removendo o espaço inicial.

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
3. Ajustar privilégios de funções trigger e políticas RLS com testes.
4. Ativar proteção de senhas vazadas e configurar URLs de autenticação.
5. Adicionar índices necessários.
6. Corrigir validação de URLs e detalhes de UX do frontend.
7. Executar testes funcionais e de autorização.
8. Validar política de privacidade, termos, retenção e exclusão de dados.
9. Somente então promover a versão homologada para produção.

## 9. Conclusão

O EcoConecta possui uma base de produto demonstrável, mas a auditoria encontrou pendências concretas de segurança, configuração e operação. A versão atual pode ser apresentada como demonstração/protótipo em evolução, desde que suas limitações sejam informadas. A venda como solução institucional pronta deve aguardar a conclusão do plano de correção e dos testes de aceitação.
