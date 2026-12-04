# Guia de entrega técnica ao comprador — CICLUNE

## 1. Princípio de transferência segura
A entrega transfere somente código e direitos expressamente negociados, não contas pessoais do vendedor. O comprador deverá assumir os serviços em contas próprias.

Nunca incluir na entrega: senhas pessoais, tokens, chaves privadas, service_role/secret key, sessões de navegador, acesso a e-mail pessoal ou dados pessoais reais de usuários sem base legal e procedimento formal. A chave publicável do Supabase no frontend não é uma chave administrativa, mas o comprador deve configurar seu próprio projeto e chave.

## 2. Conteúdo do pacote
- Código-fonte e histórico acordado.
- Migrações SQL versionadas.
- Relatórios de auditoria e testes.
- Demonstração fictícia em demo/index.html.
- Política de Privacidade e Termos em versão preliminar.
- Procedimento de backup/restauração.
- Minuta-base de contrato comercial.
- Checklist de transferência.

Não incluir dump de produção, usuários reais ou arquivos de configuração com segredos.

## 3. Procedimento recomendado
1. Formalizar por escrito a modalidade de negócio e os ativos incluídos/excluídos.
2. Confirmar titularidade do código, marca, imagens e licenças de terceiros.
3. Criar repositório/organização GitHub sob controle do comprador ou transferir conforme contrato.
4. Criar projeto Supabase do comprador; aplicar migrações e conferir RLS, grants, funções e schemas expostos.
5. Criar conta Vercel/domínio sob titularidade do comprador e configurar URLs/variáveis.
6. Configurar confirmação de e-mail e provedor transacional, se utilizado.
7. Testar cadastro, login, registros, histórico, atualização administrativa, notificações e isolamento.
8. Informar expressamente que a versão comercial não possui recuperação de senha.
9. Configurar backups e testar restauração em projeto separado.
10. Validar pontos com operadores, completar política/termos, revisar contrato e revogar acessos temporários.

## 4. Limitações conhecidas
- O produto é um MVP web demonstrável, não uma plataforma certificada.
- A versão comercial desta branch não possui recuperação de senha.
- O Supabase Advisor apontou proteção contra senhas vazadas desativada no projeto consultado.
- O proprietário informou que private não está exposto; confirmação independente no painel de schemas expostos ainda deve ser registrada.
- O responsável informou testes em Android e computador e validação dos pontos; consulta SQL de 3 de dezembro de 2026 confirmou 15 pontos ativos, todos com link de localização. A confirmação operacional com os operadores deve ser mantida em evidência.
- Backup e restauração não foram executados/testados nesta revisão.
- Política e termos são minutas; precisam dos dados do controlador e revisão jurídica.
- Não foi realizado pentest independente nem teste de carga.

## 5. Configurações que o comprador fornece
Organização GitHub, projeto Supabase, conta Vercel, domínio, e-mail transacional, dados dos pontos, dados do controlador LGPD, regras de retenção, backup, suporte e responsáveis.

## 6. Critério de aceite
Considerar transferência concluída quando o comprador controla as contas, a aplicação roda no ambiente dele, os testes acordados foram evidenciados, segredos estão sob seu controle, documentos e limitações foram aceitos e acessos temporários foram revogados.

## 7. Nota jurídica
Este guia é operacional e não substitui contrato ou parecer jurídico. A cessão alcança apenas direitos que o vendedor efetivamente possui. Dependências open-source e serviços de terceiros permanecem sujeitos às respectivas licenças.
