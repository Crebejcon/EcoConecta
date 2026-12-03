# EcoConecta

Plataforma web para apoiar o descarte responsável de resíduos eletrônicos. O sistema permite que cidadãos consultem pontos de coleta, criem uma conta, registrem eletrônicos e acompanhem o status dos registros. A área administrativa permite acompanhar solicitações e cadastrar pontos de coleta.

## Tecnologias identificadas
- HTML, CSS e JavaScript no frontend.
- Supabase Auth para autenticação.
- Supabase Database/Postgres para perfis, registros, notificações e pontos de coleta.
- Vercel para publicação web (ambiente informado pelo responsável pelo projeto).

## Estrutura atual
- `index.html`: estrutura das páginas, formulários, áreas de usuário e administração.
- `styles.css`: identidade visual e responsividade.
- `app.js`: integração com Supabase e comportamento do frontend.
- `docs/`: auditoria, preparação comercial, resultado dos testes e guia de entrega ao comprador.
- `demo/index.html`: demonstração interativa isolada, com dados fictícios e sem conexão ao Supabase.
- `supabase/migrations/`: migrações SQL versionadas para as correções de RLS, funções privadas e índices.

## Configuração
O frontend usa uma chave publicável do Supabase, própria para uso no navegador. Ela não deve ser confundida com uma chave `service_role` ou secret key. Nunca coloque credenciais privilegiadas no frontend, no GitHub ou em arquivos distribuídos.

A URL e a chave publicável estão configuradas em `app.js`. Para uma entrega a outro proprietário, substitua esses valores pelos dados do projeto Supabase que será transferido ou recriado, e atualize as configurações de autenticação e URLs permitidas no Supabase.

## Funcionalidades presentes no código
- Cadastro e login por e-mail e senha.
- Consulta e pesquisa de pontos de coleta ativos.
- Registro de eletrônicos por usuário.
- Histórico individual de registros.
- Notificações de atualização de status.
- Painel administrativo para atualizar status e cadastrar pontos de coleta.

## Estado comercial
Este repositório contém uma versão de produto em preparação. Consulte:
- [Relatório de auditoria](docs/RELATORIO-AUDITORIA.md)
- [Resultado dos testes técnicos](docs/RESULTADO-TESTES.md)
- [Dossiê comercial](docs/DOSSIE-COMERCIAL.md)
- [Checklist de transferência](docs/CHECKLIST-TRANSFERENCIA.md)
- [Guia de entrega segura ao comprador](docs/GUIA-ENTREGA-COMPRADOR.md)
- [Abrir demonstração fictícia](demo/index.html)
- Migrações SQL em `supabase/migrations/`

**Importante:** documentação e análise estática não substituem testes de aceitação em ambiente real, revisão jurídica/LGPD, validação operacional dos pontos de coleta ou contrato de transferência de direitos.
