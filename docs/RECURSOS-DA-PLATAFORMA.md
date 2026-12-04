# CICLUNE — módulos adicionais da plataforma

Esta entrega acrescenta recursos sem renomear a marca e sem substituir os dados existentes.

## Recursos incluídos
- Pesquisa de pontos com filtros por cidade e material, além de link de navegação.
- Guia de descarte com orientações gerais para celulares, baterias, computadores, cabos, telas e outros eletrônicos.
- Denúncias autenticadas de dados incorretos nos pontos; a administração pode acompanhar e alterar o estado.
- Desafios públicos, inscrição de usuários, moderação administrativa de conclusão e lançamento de recompensa.
- Extrato de pontos de sustentabilidade por usuário.
- Cadastro e divulgação de parceiros.
- Indicadores administrativos e exportação de dados em CSV.
- Relatório administrativo preparado para impressão e opção “Salvar como PDF” no navegador.
- Estrutura multi-organização: organizações, membros e papéis, pontos associados a uma organização e personalização básica por URL.

## Identidade por organização
Uma organização ativa pode ter uma página com sua identidade usando:

`https://ciclune-br.vercel.app/?org=identificador-da-organizacao`

O identificador corresponde ao campo `slug`. A personalização usa nome, cor e logotipo cadastrados. Os pontos exibidos nessa URL são limitados à organização selecionada.

## Banco de dados
A migração `supabase/migrations/202612030001_ciclune_platform_expansion.sql` é aditiva. Ela cria tabelas novas, adiciona referências opcionais às tabelas existentes, ativa RLS, revoga privilégios amplos e concede apenas as operações necessárias. Não apaga nem recria usuários, pontos ou registros.

Antes de publicar o frontend, aplique a migração no projeto Supabase de destino e confirme que as novas tabelas aparecem no schema esperado. Em projetos com Data API, grants e RLS precisam estar alinhados; a política de linhas não substitui as permissões de tabela.

## Operação e limites
- Denúncias exigem login.
- A administração da plataforma cria organizações, vincula o responsável existente e pode associar pontos a uma organização.
- Membros com papel owner/admin/editor podem cadastrar e desativar pontos da própria organização.
- Pontos de recompensa são lançados pela administração; a conclusão de desafio gera lançamento no extrato.
- O relatório PDF usa a janela de impressão do navegador. O usuário escolhe “Salvar como PDF”.
- A área de API documenta a integração segura via Supabase REST. Não foram criados tokens privados, webhooks ou integrações externas automáticas nesta entrega.
- Os planos são apresentados como “sob consulta”; não há cobrança, checkout ou assinatura automatizada.
- O guia de descarte contém orientações gerais e não substitui a confirmação das regras de cada ponto.

## Verificações
A validação estática verifica IDs HTML e seletores da aplicação. O workflow de qualidade também verifica a sintaxe de `app.js` e `features.js`. Isso não substitui testes de autorização com usuários reais, testes de ponta a ponta, auditoria de segurança ou validação em dispositivos.
