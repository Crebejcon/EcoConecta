# Resultado dos testes técnicos — EcoConecta

**Atualização documental:** 3 de dezembro de 2026  
**Branch desta preparação:** commercial-readiness-20261203  
**Projeto Supabase:** ienmjergjkcytnvpfkkj

## 1. Testes de segurança do banco documentados como aprovados

| Verificação | Resultado | Evidência/observação |
|---|---|---|
| RLS nas tabelas de negócio | Aprovado | profiles, collection_points, electronics e notifications |
| Bloqueio de autoelevação | Aprovado | usuário comum não consegue alterar o próprio papel para admin |
| Usuário comum criar ponto | Bloqueado | teste transacional |
| Usuário comum alterar status | Bloqueado | teste transacional/RLS |
| Administrador atualizar status | Aprovado | teste transacional |
| Administrador criar/excluir ponto | Aprovado | teste transacional |
| Usuário comum atualizar/excluir ponto | Bloqueado | teste transacional |
| Isolamento entre usuários | Aprovado | teste com usuários sintéticos |
| Migrações de menor privilégio | Aplicadas | histórico Supabase consultado anteriormente |

Os testes transacionais foram revertidos/limpos e não equivalem a pentest independente.

## 2. Testes de interface informados pelo responsável

O responsável pelo projeto informou ter testado o site em Android e computador e ter validado os pontos de coleta. A consulta atual ao banco confirma dois pontos ativos cadastrados em Paraíso do Tocantins: Ecoponto Municipal e Sesc Paraíso. A validação operacional com cada operador não foi verificada independentemente nesta revisão.

## 3. Estado da versão comercial

- A recuperação de senha foi deliberadamente retirada nesta branch: o botão, o handler e o fluxo de recuperação foram removidos do frontend.
- Cadastro e login continuam disponíveis por e-mail e senha.
- A demonstração fictícia continua isolada e não chama Supabase.
- A checagem automatizada do repositório valida sintaxe, referências de IDs, páginas legais e ausência do fluxo de recuperação.

## 4. Pendências e limites

- O Security Advisor do Supabase continua apontando auth_leaked_password_protection: proteção contra senhas vazadas desativada.
- O proprietário informou que o schema private está configurado como não exposto; a confirmação independente por leitura da configuração Exposed schemas não foi obtida nesta revisão.
- Site URL e Redirect URLs devem ser conferidos no ambiente que o comprador operar.
- Backup e restauração não foram executados nem testados.
- Política de Privacidade e Termos são minutas com campos a preencher; revisão jurídica não foi realizada.
- Não foi feito pentest independente, teste de carga ou auditoria completa de todos os históricos e artefatos do repositório.
- Testes manuais relatados em Android e computador não equivalem a homologação em todos os navegadores e dispositivos.

## 5. Demonstração
A página demo/index.html utiliza usuários e registros fictícios, não se conecta ao Supabase e não persiste dados. É apropriada para apresentação visual, não como evidência de backend.

## 6. Conclusão
O projeto possui testes de banco documentados e testes de interface relatados pelo responsável. Pode ser apresentado e negociado como MVP demonstrável, com as limitações acima informadas. Não declarar certificação, pentest, restauração testada ou conformidade jurídica integral.
