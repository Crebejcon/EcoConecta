# Guia de entrega técnica ao comprador — EcoConecta

## 1. Princípio de transferência segura

A entrega deve transferir o código e os direitos expressamente negociados, não as contas pessoais do vendedor. O comprador deve assumir os serviços em contas próprias e sob seus próprios dados de cobrança e recuperação.

**Não entregar nem inserir no repositório/pacote:**
- senhas pessoais ou códigos de recuperação;
- tokens de acesso pessoal do GitHub;
- chaves privadas, chaves de API administrativas ou segredo `service_role`;
- sessão/cookies de navegador;
- acesso à caixa de e-mail pessoal;
- conta pessoal Vercel, Supabase, Cloudflare ou Google;
- dados pessoais reais de usuários, exports de produção ou backups contendo dados pessoais sem base legal e procedimento formal.

A chave publicável do Supabase que aparece no frontend não é uma chave administrativa; ainda assim, o comprador deve configurar seu próprio projeto e sua própria chave publicável no ambiente de destino.

## 2. Conteúdo da entrega

- código-fonte da branch `main`;
- migrações SQL versionadas;
- documentação técnica e de auditoria;
- relatório de testes e limitações;
- página de demonstração fictícia em `demo/index.html`;
- instruções de implantação e checklist de transferência;
- inventário das dependências e serviços externos a confirmar.

Não incluir dump de produção, usuários reais, credenciais ou arquivos locais de configuração com segredos.

## 3. Procedimento recomendado

1. Assinar instrumento escrito definindo se a operação é licença, entrega de código ou cessão de direitos patrimoniais; listar exatamente os ativos incluídos e excluídos.
2. Confirmar titularidade do código, imagens, marca e demais materiais, e revisar licenças de bibliotecas/serviços de terceiros.
3. Criar organização/repositório GitHub sob controle do comprador ou transferir o repositório conforme o contrato e as permissões adequadas. Não compartilhar token pessoal.
4. Comprador cria seu próprio projeto Supabase. Aplicar as migrações versionadas na ordem e validar RLS, grants, funções e schemas expostos.
5. Comprador cria sua conta Vercel e importa o repositório sob sua organização. Configurar domínio e variáveis de ambiente no painel da própria conta.
6. Configurar Auth Site URL, Redirect URLs, SMTP/transacional e políticas de senha na conta do comprador.
7. Executar testes de cadastro, e-mail, registro, histórico, atualização administrativa, notificações, isolamento e recuperação de senha.
8. Configurar backup e executar teste de restauração; definir monitoramento, suporte, SLA e responsáveis.
9. Validar pontos de coleta diretamente com os operadores antes de publicar.
10. Revogar acessos temporários concedidos ao vendedor após aceite e conferir que nenhum token pessoal ficou no ambiente do comprador.

## 4. Itens que o comprador precisa fornecer/configurar

- organização GitHub e responsáveis;
- projeto Supabase e plano adequado;
- conta Vercel e domínio;
- SMTP/provedor de e-mail e domínio autenticado, se necessário;
- variáveis de ambiente e URLs do novo ambiente;
- dados validados de pontos e operadores;
- política de privacidade, termos, base legal e papéis LGPD;
- política de backup, retenção, suporte e continuidade.

## 5. Limitações conhecidas na data da revisão

- O produto é um MVP demonstrável, não uma plataforma certificada.
- O fluxo de recuperação está implementado no código, mas precisa de homologação por e-mail real.
- A proteção contra senhas vazadas apareceu como indisponível no plano Supabase consultado.
- É necessário confirmar que o schema `private` não está exposto pela Data API.
- Não há pontos reais homologados documentados; a tabela estava vazia na última inspeção.
- Testes SQL não substituem testes de navegador, dispositivos, carga ou pentest.
- Backup/restauração, revisão jurídica, LGPD e contrato continuam sob validação.

## 6. Critério de aceite

Considerar a transferência técnica concluída somente quando:
- o comprador controla as contas e faturamento dos serviços;
- o sistema roda no ambiente do comprador;
- os fluxos essenciais foram testados e evidenciados;
- os segredos pertencem ao comprador e estão armazenados fora do código;
- documentação, inventário, licenças e responsabilidades foram aceitos;
- acessos temporários foram revogados.

## 7. Nota jurídica

Este guia é operacional e não substitui contrato nem parecer jurídico. A cessão deve alcançar apenas direitos que o vendedor efetivamente possui. Dependências open-source e serviços de terceiros permanecem sujeitos às respectivas licenças e termos.
