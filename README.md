# CICLUNE

**Tecnologia que transforma o futuro.**

Plataforma web para apoiar o descarte responsável de resíduos eletrônicos. Permite consultar pontos cadastrados, criar conta, registrar eletrônicos e acompanhar o status dos registros. A área administrativa permite acompanhar solicitações e cadastrar pontos.

## Tecnologias
- HTML, CSS e JavaScript.
- Supabase Auth e PostgreSQL.
- Vercel para hospedagem (ambiente atualmente informado).

## Estrutura
- index.html, styles.css e app.js: aplicação web.
- privacidade.html e termos.html: páginas legais em versão preliminar.
- demo/index.html: demonstração isolada com dados fictícios, sem conexão ao Supabase.
- supabase/migrations/: migrações SQL versionadas.
- docs/: auditoria, testes, dossiê comercial, transferência, backup/restauração e minutas.

## Funcionalidades presentes
- Cadastro e login por e-mail e senha.
- Consulta e pesquisa de pontos ativos.
- Registro de eletrônicos por usuário.
- Histórico individual e notificações internas.
- Painel administrativo para atualizar status e cadastrar pontos.

**Limitação intencional:** esta versão comercial não possui recuperação de senha. O usuário deve guardar sua senha com segurança.

## Segurança e configuração
O frontend utiliza chave publicável do Supabase, própria para uso no navegador. Nunca incluir service_role, secret key, senha de banco ou tokens privados no frontend ou repositório. A segurança depende de RLS, grants e configuração correta do projeto.

## Documentos
- [Relatório de auditoria](docs/RELATORIO-AUDITORIA.md)
- [Resultado dos testes](docs/RESULTADO-TESTES.md)
- [Dossiê comercial](docs/DOSSIE-COMERCIAL.md)
- [Checklist de transferência](docs/CHECKLIST-TRANSFERENCIA.md)
- [Guia do comprador](docs/GUIA-ENTREGA-COMPRADOR.md)
- [Política de Privacidade - minuta](privacidade.html)
- [Termos de Uso - minuta](termos.html)
- [Procedimento de backup e restauração](docs/PROCEDIMENTO-BACKUP-RESTAURACAO.md)
- [Minuta de contrato comercial](docs/MINUTA-CONTRATO-COMERCIAL.md)
- [Demonstração fictícia](demo/index.html)

## Estado comercial
O CICLUNE pode ser apresentado e negociado como MVP demonstrável, com escopo e limitações declarados. Não deve ser anunciado como certificado, juridicamente homologado, submetido a pentest independente ou pronto para operação crítica. Política e termos precisam ser preenchidos pelo controlador e revisados antes da publicação definitiva. Backup/restauração ainda precisam de execução e teste.

A preparação desta branch não publica automaticamente a versão na produção. Consulte o status de homologação e os relatórios antes de qualquer transferência.
