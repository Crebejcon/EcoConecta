# Procedimento de backup e restauração — EcoConecta

**Estado:** procedimento documentado; backup completo e restauração ainda não executados/testados nesta revisão.

## Situação atual
O projeto Supabase consultado está no plano Free. A documentação oficial informa que o plano Free não inclui backups automáticos diários e recomenda exportações regulares com a CLI e cópias externas: https://supabase.com/docs/guides/platform/backups

## Escopo a proteger
- Estrutura do banco e migrações SQL versionadas.
- Dados operacionais, apenas conforme necessidade e base legal.
- Configurações de Auth, URLs, provedores de e-mail e políticas.
- Configurações de hospedagem, domínio e variáveis de ambiente.
- Arquivos do Storage, caso utilizados.

Um dump lógico do banco não substitui a cópia de arquivos do Storage, configurações de Auth, chaves, funções externas ou demais configurações. A documentação da CLI informa que schemas gerenciados como auth e storage são excluídos do dump padrão.

## Rotina recomendada ao comprador
1. Criar ambiente e contas sob titularidade do comprador.
2. Definir frequência conforme volume, criticidade e contrato.
3. Usar a versão atual da Supabase CLI e conferir o comando db dump --help antes da execução.
4. Gerar exportação lógica do banco remoto; incluir dados somente quando houver autorização e necessidade.
5. Armazenar a cópia criptografada fora do projeto Supabase, com acesso restrito.
6. Nunca guardar senhas, tokens ou backups com dados pessoais em GitHub público.
7. Registrar data, responsável, escopo, tamanho e verificação de integridade.
8. Definir retenção e descarte seguro.

## Teste de restauração
Executar em projeto Supabase separado ou PostgreSQL isolado, nunca diretamente em produção:
1. Criar ambiente vazio.
2. Aplicar migrações versionadas.
3. Restaurar exportação conforme a versão da CLI/Postgres.
4. Conferir grants, RLS, políticas, funções, triggers e permissões.
5. Validar consistência sem expor dados pessoais.
6. Testar com contas de teste.
7. Registrar evidências e erros.
8. Descartar o ambiente de teste com segurança.

Não executar comandos de limpeza/restauração contra produção.

## Limitações
- Backup e restauração não foram executados nesta revisão.
- O plano atual não oferece backup automático diário.
- Exportação lógica não cobre automaticamente Storage, usuários/configurações de Auth, segredos ou hospedagem.
- A restauração precisa ser homologada pelo comprador.

## Fontes oficiais
- https://supabase.com/docs/guides/platform/backups
- https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
- https://supabase.com/docs/reference/cli/supabase-db-dump
