# Status de homologação e comercialização — CICLUNE

**Atualização:** 3 de dezembro de 2026  
**Identidade do produto:** CICLUNE — Tecnologia que transforma o futuro.  
**Repositório atual:** Crebejcon/EcoConecta (nome técnico antigo, ainda não renomeado).  
**Projeto Supabase:** ienmjergjkcytnvpfkkj

## Situação verificada/documentada
- Projeto Supabase consultado: ACTIVE_HEALTHY.
- RLS habilitada nas quatro tabelas de negócio, conforme verificações anteriores.
- Testes transacionais anteriores documentaram bloqueio de autoelevação e de ações administrativas por usuário comum.
- Supabase Advisor reporta auth_leaked_password_protection: proteção contra senhas vazadas desativada.
- Consulta SQL de 3 de dezembro de 2026 confirmou 15 pontos ativos, todos com link de localização cadastrado.
- O responsável informou testes em Android e computador e que os pontos foram validados.
- O responsável informou que o schema private está configurado como não exposto; a confirmação independente da lista Exposed schemas não foi obtida nesta revisão.
- A recuperação de senha foi removida intencionalmente nesta versão comercial.
- Foram criadas páginas de Política de Privacidade e Termos de Uso em formato de minuta, mais minuta contratual e procedimento de backup/restauração.
- O rebranding do código e da documentação para CICLUNE foi integrado à branch main. A atualização do domínio e o deploy de produção precisam de confirmação separada.

## Pendências antes da operação pelo comprador
1. Preencher os dados do controlador e o canal de privacidade nas páginas legais.
2. Confirmar com advogado a titularidade dos direitos, licenças de terceiros, LGPD, política, termos e contrato.
3. Confirmar Auth Site URL, Redirect URLs, confirmação de e-mail e SMTP no ambiente do comprador.
4. Conferir a lista Exposed schemas e permissões no projeto que será operado.
5. Executar backup lógico e teste de restauração em ambiente separado; o projeto atual está no plano Free e não dispõe de backups automáticos diários.
6. Executar testes ponta a ponta no ambiente do comprador, com contas e caixas de e-mail controladas.
7. Confirmar os dados operacionais dos pontos com os operadores e manter evidências.
8. Rever o aviso do Advisor sobre proteção contra senhas vazadas e decidir se o plano/configuração do comprador será ajustado.
9. Atualizar domínio, identidade do repositório e configurações de hospedagem somente após validar disponibilidade e redirecionamentos.

## Estado comercial
O projeto pode ser anunciado e negociado como MVP demonstrável com limitações transparentes. Não declarar homologação integral, certificação, pentest, backup restaurável testado ou revisão jurídica concluída. A branch de preparação não representa por si só publicação na Vercel nem substitui o aceite do comprador.
