# Status de homologação e comercialização — EcoConecta

**Data:** 2 de dezembro de 2026  
**Repositório:** Crebejcon/EcoConecta  
**Branch principal:** main  
**Projeto Supabase:** ienmjergjkcytnvpfkkj

## Situação confirmada nesta revisão

- A PR #1 foi mesclada à branch `main` em 2/12/2026. Commit de merge: `8685fc49d17cb12294d90522628b79424830b0c2`.
- O workflow GitHub Actions **Quality checks** do commit de merge terminou com conclusão `success` (run #10).
- O status de implantação reportado pela integração Vercel para o commit de merge é `success`.
- O projeto Supabase está `ACTIVE_HEALTHY`.
- O Security Advisor reporta um único aviso: `auth_leaked_password_protection` (proteção contra senhas vazadas desativada).
- A proteção contra senhas vazadas foi identificada no painel como recurso indisponível no plano atual; não é possível marcá-la como concluída sem alterar o plano.
- A migração de privilégios mínimos está presente em `main`; os testes transacionais de RLS, isolamento, criação de registros e notificações estão documentados em `RESULTADO-TESTES.md`.

## Pendências ainda não comprovadas

1. **Auth URLs:** configurar/confirmar no Supabase Dashboard o Site URL e os Redirect URLs para o domínio de produção e o fluxo de recuperação. A integração disponível não permite editar essas configurações do Auth.
2. **Schemas expostos:** confirmar em Project Settings → API → Exposed schemas que o schema `private` não está exposto. Os privilégios SQL do schema já foram restringidos, mas a lista da Data API precisa de confirmação no Dashboard.
3. **E-mail real:** executar cadastro, confirmação, login, logout, solicitação de recuperação e redefinição de senha com uma caixa de e-mail real. Testes SQL não substituem este teste.
4. **Navegadores e dispositivos:** executar smoke tests manuais em Android/iOS e desktop, incluindo navegação, formulários, autenticação, histórico, notificações e painel admin. A checagem estática e o build não equivalem a teste de navegador.
5. **Pontos de coleta:** a tabela de pontos de coleta estava vazia na última inspeção. Só cadastrar locais após confirmar nome, endereço, materiais aceitos, horários, contato e autorização do operador.
6. **Jurídico e transferência:** validar titularidade do código e ativos, licenças de terceiros, papéis LGPD, política de privacidade, termos, tratamento/eliminação de dados e contrato. A minuta pode ser preparada, mas não equivale a parecer jurídico.
7. **Operação:** definir domínio sob titularidade adequada, backups e teste de restauração, monitoramento, suporte, SLA e plano de continuidade conforme o comprador.

## Como concluir

- No Supabase Dashboard, abrir Authentication → URL Configuration e confirmar o Site URL e os Redirect URLs.
- Em Project Settings → API, verificar a lista de Exposed schemas.
- Realizar os testes de e-mail com contas controladas, sem usar dados de terceiros.
- Fazer testes manuais em pelo menos um Android e um desktop, registrando evidências e erros.
- Informar a cidade/região e fornecer os dados verificados dos pontos de coleta ou contatos dos operadores.
- Preencher e revisar a documentação contratual com os dados das partes e o modelo de negócio escolhido.

## Declaração de status

A integração do código na branch principal e as verificações automatizadas foram concluídas. O banco passou pelos testes transacionais descritos na documentação. **O produto ainda não está homologado integralmente para operação institucional ou transferência comercial**, porque as pendências acima não foram executadas ou verificadas. Não anunciar certificação, cobertura de coleta ou testes de e-mail/dispositivo que ainda não ocorreram.
