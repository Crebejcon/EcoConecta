# Checklist de transferência e entrega — EcoConecta

## Antes de anunciar e negociar
- [ ] Confirmar titularidade do código e direitos autorais.
- [ ] Revisar licenças de bibliotecas, fontes, ícones e ativos de terceiros.
- [ ] Definir modalidade: licença, entrega de código, cessão ou implantação.
- [ ] Definir exclusividade, prazo, território, preço, suporte e responsabilidades.
- [x] Preparar demonstração com dados fictícios em demo/index.html.
- [x] Preparar minuta de Política de Privacidade e Termos de Uso (preenchimento/revisão pendentes).
- [x] Preparar minuta de contrato comercial (revisão jurídica pendente).
- [ ] Confirmar os pontos com os operadores e documentar materiais aceitos, horários e autorização.

## Segurança e dados
- [ ] Criar serviços sob titularidade do comprador; não compartilhar credenciais pessoais.
- [ ] Nunca transferir senha pessoal, token, service_role ou secret key.
- [ ] Revisar administradores e remover acessos antigos.
- [ ] Exportar dados somente com base legal, finalidade e procedimento definidos.
- [ ] Definir retenção, exclusão, backup e portabilidade.
- [ ] Não entregar dados pessoais reais de usuários como parte da venda do software sem base legal.

## Implantação no ambiente comprador
- [ ] Criar projeto Supabase e aplicar migrações versionadas.
- [ ] Verificar RLS, grants, funções, schema private e schemas expostos.
- [ ] Configurar Auth Site URL, Redirect URLs, confirmação e provedor de e-mail.
- [ ] Configurar chave publicável do novo projeto no frontend.
- [ ] Configurar hospedagem, domínio e DNS, se contratado.
- [ ] Testar cadastro, confirmação, login e logout com caixas de teste.
- [ ] Informar que a versão entregue não possui recuperação de senha; não testar um fluxo inexistente.
- [ ] Testar usuário comum, administrador, registros, notificações e pontos.
- [ ] Configurar backup e executar teste de restauração em ambiente separado.
- [ ] Executar testes de navegador/dispositivos no ambiente do comprador.

## Documentos
- [x] Código-fonte, migrações e documentação técnica existentes.
- [x] Relatório de testes e limitações conhecidas.
- [x] Manual/guia de entrega ao comprador.
- [x] Política de Privacidade e Termos em versão preliminar.
- [x] Procedimento de backup/restauração documentado.
- [x] Minuta-base de contrato comercial.
- [ ] Preencher dados das partes, validar titularidade/licenças e obter revisão jurídica.
- [ ] Definir SLA e suporte, se contratados.

## Encerramento
- [ ] Comprador confirma recebimento e funcionamento.
- [ ] Acessos temporários são removidos e segredos rotacionados.
- [ ] Cópias de segurança são entregues de forma segura.
- [ ] Responsáveis por incidentes, suporte e continuidade ficam formalizados.
