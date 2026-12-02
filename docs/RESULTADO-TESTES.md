# Resultado dos testes técnicos — EcoConecta

**Data:** 2 de dezembro de 2026  
**Ambiente:** projeto Supabase ativo; branch GitHub `commercial-readiness`  
**Método:** consultas SQL transacionais e inspeção estática. Dados sintéticos foram usados somente durante os testes e removidos/revertidos.

## Resultado

| Teste | Resultado | Evidência |
|---|---|---|
| Estado do projeto Supabase | Aprovado | Projeto respondeu `ACTIVE_HEALTHY` |
| RLS nas tabelas de negócio | Aprovado | `profiles`, `collection_points`, `electronics` e `notifications` com RLS |
| Criação automática de perfil | Aprovado | Trigger `auth.users → private.handle_new_user()` criou perfil em teste transacional |
| Inserção de eletrônico | Aprovado | Inserção temporária com usuário de teste |
| Notificação por mudança de status | Aprovado | Atualização de status gerou notificação |
| Isolamento entre usuários | Aprovado | Usuário A viu 1 registro; usuário B viu 1 registro próprio |
| Proteção contra autoelevação | Aprovado | Tentativa de usuário comum alterar o próprio papel para `admin` foi bloqueada por RLS |
| Visibilidade administrativa | Aprovado | Admin de teste viu os 2 registros temporários |
| Acesso ao schema privado | Aprovado no banco | `anon` sem USAGE; `authenticated` com USAGE necessário |
| Índices por usuário | Aprovado | `electronics_user_id_idx` e `notifications_user_id_idx` presentes |
| Limpeza de dados de teste | Aprovado | Nenhum perfil/eletrônico temporário remanescente |
| Security Advisor | Pendente | Um alerta: leaked password protection desativada |

## Pendências externas à validação SQL

- Ativar **Leaked Password Protection** em Authentication → Settings → Password Security.
- Confirmar que o schema `private` não está listado em Project Settings → API → Exposed schemas.
- Configurar URL do site e redirect permitido para recuperação de senha: `https://ecoconecta-three.vercel.app/**`.
- Testar cadastro, confirmação de e-mail, login, logout e recuperação de senha por e-mail real.
- Testar os fluxos completos no navegador em desktop e celular.
- Homologar publicação da branch `commercial-readiness`; ela ainda não foi mesclada à `main` nem implantada na Vercel.
- Validar pontos de coleta reais e seus operadores. Atualmente a tabela `collection_points` está vazia.
- Concluir revisão jurídica de LGPD, política de privacidade, termos, titularidade, licenças e contrato de transferência.
- Definir backup, monitoramento, suporte e plano de continuidade com o comprador.

## Conclusão

Os testes transacionais do banco passaram e as verificações de isolamento de dados foram aprovadas. Isso é uma evidência técnica relevante, mas **não equivale a homologação integral do produto**. Não anunciar como certificado, sem pendências ou pronto para operação institucional até concluir os itens acima.


## Reteste de privilégios mínimos — 2 de dezembro de 2026

A inspeção de grants encontrou permissões de tabela amplas herdadas por `anon` e `authenticated`, embora a RLS bloqueasse as operações sem política correspondente. Foi aplicada a migração `202612020004_enforce_least_privilege_table_grants` para reduzir a superfície de acesso:

- `anon`: somente SELECT em pontos de coleta (a política limita a pontos ativos).
- `authenticated`: SELECT em perfis, eletrônicos e notificações; INSERT de eletrônicos apenas nos campos necessários; UPDATE apenas do status de eletrônicos; UPDATE apenas de `read_at` nas notificações; gestão de pontos de coleta sob políticas administrativas.
- Usuário comum não pode definir o status inicial nem alterar o papel de perfil.
- Privilégios padrão para futuras tabelas do schema public foram restringidos.

Verificação de privilégios:
- anon não pode consultar perfis nem inserir eletrônicos.
- authenticated não pode inserir perfil, atualizar papel, definir status inicial nem alterar título de notificação.
- authenticated pode atualizar status (a RLS exige admin) e marcar leitura de notificação.

Teste funcional com usuário de teste e admin:
- usuário autenticado criou eletrônico com status padrão `Recebido`;
- administrador alterou para `Em análise`;
- trigger criou uma notificação;
- transação revertida integralmente ao final.


## Integração contínua

A execução GitHub Actions **Quality checks**, run #6, terminou com sucesso no commit mais recente validado:
- verificação sintática de `app.js` com `node --check`;
- verificação de IDs duplicados e seletores JavaScript sem elemento correspondente;
- confirmação de presença dos elementos e arquivos essenciais.
