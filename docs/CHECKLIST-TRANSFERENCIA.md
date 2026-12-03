# Checklist de transferência e entrega — EcoConecta

Use este checklist em qualquer venda, cessão, licenciamento ou implantação.

## Antes da negociação
- [ ] Confirmar titularidade do código e dos direitos autorais.
- [ ] Revisar licenças de bibliotecas, fontes, ícones e demais ativos.
- [ ] Decidir se o negócio é licença, implantação, serviço gerenciado ou cessão integral.
- [ ] Definir exclusividade, prazo, território e possibilidade de revenda.
- [ ] Definir o que não está incluído (Vercel, Supabase, domínio, serviços de e-mail, contas pessoais).
- [ ] Concluir correções e testes do relatório de auditoria.
- [x] Preparar demonstração com dados fictícios (`demo/index.html`, isolada do banco).
- [ ] Validar pontos de coleta e operadores antes de anunciar cobertura.

## Segurança e dados
- [ ] Seguir o [Guia de entrega técnica ao comprador](GUIA-ENTREGA-COMPRADOR.md); criar serviços sob titularidade do comprador e não compartilhar credenciais pessoais.
- [ ] Não transferir senha pessoal, token, service role ou secret key por e-mail/chat.
- [ ] Criar contas e projetos sob titularidade do comprador quando apropriado.
- [ ] Usar convites e transferência oficial de propriedade das plataformas.
- [ ] Rotacionar chaves após a transferência, quando aplicável.
- [ ] Revisar usuários administradores e remover acessos antigos.
- [ ] Exportar apenas dados necessários e com base legal adequada.
- [ ] Definir retenção, exclusão, backup e portabilidade de dados.
- [ ] Não entregar dados pessoais de usuários como parte da venda do software sem base legal e avaliação jurídica.

## Implantação
- [ ] Criar/transferir projeto Supabase.
- [ ] Aplicar migrações versionadas e verificar RLS.
- [ ] Configurar URL do site e chaves publicáveis.
- [ ] Configurar URLs de redirecionamento e confirmação de e-mail.
- [ ] Configurar domínio e DNS, se contratado.
- [ ] Configurar Vercel ou outro provedor de hospedagem.
- [ ] Testar cadastro, login, logout, recuperação e confirmação de e-mail.
- [ ] Testar acesso de usuário, administrador e usuário não autenticado.
- [ ] Testar registros, notificações, atualização de status e pontos de coleta.
- [ ] Configurar backups, monitoramento e alertas.
- [ ] Fazer teste de restauração de backup.

## Documentos a entregar
- [ ] Código-fonte e histórico acordado.
- [ ] Manual de instalação e configuração.
- [ ] Diagrama de arquitetura.
- [ ] Dicionário de dados e migrações.
- [ ] Matriz de perfis e permissões.
- [ ] Relatório de testes e limitações conhecidas.
- [ ] Manual de administração.
- [ ] Política de privacidade e termos aprovados juridicamente.
- [ ] SLA e plano de suporte, se contratado.
- [ ] Termo de aceite e transferência de titularidade.

## No encerramento
- [ ] Cliente confirma recebimento e funcionamento.
- [ ] Acessos do vendedor são removidos ou limitados ao suporte contratado.
- [ ] Chaves e credenciais são rotacionadas.
- [ ] Backups e exportações são entregues de forma segura.
- [ ] Responsáveis por incidentes e suporte ficam formalizados.
