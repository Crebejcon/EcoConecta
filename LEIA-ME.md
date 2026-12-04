# CICLUNE — guia rápido

**Tecnologia que transforma o futuro.**

Plataforma web responsiva para consulta de pontos de coleta de resíduos eletrônicos, registro de itens para descarte e acompanhamento de status.

## Arquivos principais
- index.html: aplicação CICLUNE.
- styles.css: identidade visual responsiva.
- app.js: autenticação, registros, pontos e painel.
- supabase/migrations/: migrações versionadas.
- demo/index.html: demonstração fictícia isolada.
- privacidade.html e termos.html: minutas legais para personalização pelo operador.

## Configurar um ambiente do comprador
1. Criar projeto Supabase sob titularidade do comprador.
2. Aplicar as migrações versionadas na ordem indicada.
3. Configurar a Project URL e a chave publicável do novo projeto no app.js.
4. Configurar Auth Site URL, Redirect URLs, confirmação de e-mail e provedor de e-mail.
5. Configurar hospedagem, domínio e variáveis sob contas do comprador.
6. Revisar RLS, grants, schema private e permissões antes de liberar o serviço.

A chave publicável pode estar no frontend. Nunca colocar service_role, secret key, senha do banco ou token privado no código ou GitHub.

## Administrador
O cadastro público cria usuário comum. A promoção de administrador exige acesso privilegiado ao banco/projeto e deve ser feita por pessoa autorizada, conforme procedimento interno seguro. Não compartilhe credenciais pessoais.

## Funcionalidades
- Consulta pública de pontos ativos.
- Cadastro e login por e-mail e senha.
- Registro de eletrônicos e histórico individual.
- Notificações internas.
- Painel administrativo para registros e pontos.
- Filtros por cidade e material, e guia de descarte.
- Denúncias de pontos, desafios e recompensas de sustentabilidade.
- Indicadores administrativos e exportação CSV/relatório para PDF.
- Cadastro de parceiros e estrutura multi-organização com identidade por URL.

## Limitações conhecidas
- Esta versão comercial não oferece recuperação de senha. O usuário deve guardar a senha.
- Notificações são internas à área do usuário; push mobile não está implementado.
- A demonstração usa dados fictícios e não valida o backend.
- Os documentos legais são minutas: o controlador deve preencher seus dados, confirmar as práticas reais e revisar juridicamente.
- Backup e restauração precisam ser executados e testados pelo comprador em ambiente separado.
- A versão web não é um aplicativo Android publicado.

Consulte docs/RECURSOS-DA-PLATAFORMA.md, docs/GUIA-ENTREGA-COMPRADOR.md e docs/PROCEDIMENTO-BACKUP-RESTAURACAO.md antes de implantar.
