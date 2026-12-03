# Resultado dos testes técnicos — EcoConecta

**Revisão documental:** 3 de dezembro de 2026  
**Branch de referência:** `main`  
**Commit mais recente consultado:** `0c480bafc8b72ef444e94f602bc8aea9094e5812`  
**Projeto Supabase:** `ienmjergjkcytnvpfkkj`

## 1. Verificações técnicas registradas

| Verificação | Resultado documentado | Observação |
|---|---|---|
| Saúde do projeto Supabase | Aprovado | Estado consultado: `ACTIVE_HEALTHY` |
| RLS nas tabelas de negócio | Aprovado | `profiles`, `collection_points`, `electronics`, `notifications` |
| Criação automática de perfil | Aprovado | Teste transacional com usuário sintético |
| Inserção de eletrônico | Aprovado | Teste transacional |
| Notificação após mudança de status | Aprovado | Trigger validado em transação |
| Isolamento entre usuários | Aprovado | Usuários de teste visualizaram somente seus próprios registros |
| Acesso administrativo simulado | Aprovado | Admin de teste visualizou registros previstos |
| Bloqueio de autoelevação | Aprovado | Tentativa de alterar papel para admin foi bloqueada |
| Grants e índices | Aprovado | Migração de menor privilégio e índices conferidos |
| Limpeza dos dados temporários | Aprovado | Dados de teste removidos/revertidos |
| Status Vercel | Sucesso reportado | Commit `0c480bafc8b72ef444e94f602bc8aea9094e5812` |
| Demonstração fictícia | Página criada | Execução local, sem conexão ao banco real |

## 2. O que esses testes não comprovam

Os testes transacionais SQL não equivalem a teste de navegador nem homologação ponta a ponta. Ainda não declarar como aprovados:
- cadastro, confirmação de e-mail, login, logout e redefinição de senha com e-mail real;
- experiência completa em Android, iOS e desktop;
- teste de carga, pentest independente e abuso;
- backup e restauração;
- revisão jurídica e validação de operadores de coleta.

## 3. Pendências de configuração e operação

1. Confirmar Site URL e Redirect URLs em Supabase Auth.
2. Confirmar que o schema `private` não está em Exposed schemas.
3. O Security Advisor registrou `auth_leaked_password_protection` como pendência no plano consultado.
4. Executar testes de e-mail reais com caixas controladas.
5. Testar em dispositivos e navegadores reais.
6. A tabela `collection_points` estava vazia na última inspeção; não há pontos reais homologados documentados.
7. Definir backups, restauração, monitoramento e suporte com o comprador.

## 4. Demonstração

A página `demo/index.html` usa registros e usuários inteiramente fictícios. Permite:
- pesquisar pontos de coleta fictícios;
- simular um registro de eletrônico;
- visualizar histórico;
- alternar entre perfil cidadão e administrador;
- alterar status e gerar notificação simulada.

A demonstração não chama Supabase, não envia e-mail e não persiste dados. Ela comprova a sequência visual/interativa de demonstração, não o funcionamento do backend em produção.

## 5. Declaração

Os testes transacionais e verificações técnicas acima estão documentados como aprovados. As pendências externas continuam abertas. O EcoConecta deve ser apresentado como MVP demonstrável em preparação para homologação do ambiente comprador, não como sistema certificado ou integralmente pronto para operação institucional.
