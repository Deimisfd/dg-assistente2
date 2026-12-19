# Calendário de atualizações do DG IA — revisão de 19/12/2026

> **CRONOGRAMAS ANTERIORES ARQUIVADOS / SUPERADOS:** versões anteriores deste calendário permanecem no histórico Git para consulta, mas não devem ser usadas como programação vigente. Este documento é a referência atual. Nenhum histórico será apagado.


**Repositório:** [Deimisfd/dg-assistente2](https://github.com/Deimisfd/dg-assistente2)  
**Fuso de referência para o calendário brasileiro:** America/Sao_Paulo  
**Período:** janeiro de 2027 a dezembro de 2047

Este documento substitui o calendário anterior baseado em ciclos de 25 dias úteis e a previsão antiga de liberação em janeiro de 2037. O calendário define uma data-base recorrente; não significa que uma versão será publicada sem revisão, compilação e testes.

## Exceção extraordinária — 19 de dezembro de 2026

Foi autorizada uma publicação extraordinária nesta data, mesmo que não seja dia útil. Esta exceção atende à solicitação específica de antecipar a correção do botão de download e a atualização da página principal do repositório. Ela não altera a regra mensal do quinto dia útil para as próximas atualizações. A publicação dos pacotes continua condicionada à compilação e aos testes concluídos com sucesso.

## Atualização extraordinária de segurança — 19 a 22 de dezembro de 2026

**Prioridade de publicação:** implementar, testar e, se todas as verificações forem aprovadas, publicar hoje, **19/12/2026**, os escopos prioritários de aproximadamente **80%** da frente de privacidade/segurança e **90%** da frente de prevenção de criação abusiva de múltiplas contas. O prazo-limite de prioridade para concluir e validar os itens restantes do escopo de hoje é **22/12/2026**. A data de hoje é uma meta de execução, não prova de que a implementação ou a publicação já ocorreu.

Os aperfeiçoamentos restantes das duas frentes passam a ser planejados para o **quinto dia útil de janeiro de 2027: sexta-feira, 08/01/2027**, na janela das **02h00 às 06h45 (America/Sao_Paulo)**. Para privacidade/segurança, essa etapa corresponde aos **20% restantes**; para prevenção de múltiplas contas, corresponde aos **10% restantes**. Essa revisão de janeiro substitui as previsões anteriores de reservar os 20% de privacidade para 2028 e os 10% de múltiplas contas para outro período de 2027.

### Escopo prioritário de 2026 — meta de aproximadamente 80%

- revisar e documentar mecanismos de prevenção e resposta a uso abusivo, incluindo avisos, limitação proporcional, suspensão temporária quando necessária e possibilidade de contestação;
- revisar autenticação, proteção de sessões, permissões e armazenamento seguro de credenciais, sem expor chaves, tokens ou dados pessoais;
- conferir minimização de dados, transparência sobre dados tratados, fornecedores, retenção, exclusão e direitos das pessoas usuárias;
- revisar salvaguardas para crianças e adolescentes, considerando o melhor interesse, adequação etária e requisitos legais aplicáveis;
- documentar o tratamento de denúncias e incidentes, a revisão humana de medidas relevantes e a comunicação clara das decisões;
- identificar e registrar lacunas técnicas e jurídicas que precisem de implementação ou validação posterior.

### Aperfeiçoamentos restantes de privacidade e segurança — 20% em 08/01/2027

- aprofundar testes independentes e avaliações recorrentes de segurança e privacidade;
- aperfeiçoar ferramentas de controle, transparência e gestão de dados para as pessoas usuárias;
- melhorar monitoramento, análise de abuso, resposta a incidentes e revisão de decisões, com salvaguardas contra falsos positivos;
- ampliar avaliações de proteção etária e de riscos dos recursos multimodais;
- revisar os controles implementados em 2026 e corrigir lacunas identificadas.

**Como interpretar as porcentagens:** 80%/20% e 90%/10% são metas aproximadas de distribuição do escopo, não medições de funcionalidades prontas, testes aprovados ou conformidade legal. A publicação hoje e os prazos de 22/12/2026 e 08/01/2027 são metas; cada item só poderá ser marcado como concluído após implementação, testes e evidências verificáveis. Se não for possível validar, o item deverá permanecer pendente e ser reprogramado, sem declarar conclusão fictícia.

### Proteção contra criação abusiva de múltiplas contas — prioridade em 19/12/2026

Esta frente integra o pacote de segurança e privacidade. A meta é implementar, testar e, se aprovada, publicar **90% do escopo prioritário hoje, 19/12/2026**, com conclusão dos itens prioritários pendentes até 22/12/2026. Os **10% restantes** ficam para a revisão de aperfeiçoamentos no quinto dia útil de janeiro de 2027 (**08/01/2027**, 02h00–06h45, horário de Brasília). As porcentagens representam distribuição planejada, não funcionalidades concluídas.

#### Escopo prioritário — 90% até 22/12/2026

- detectar padrões de criação automatizada ou abusiva por sinais proporcionais, como frequência de cadastros, tentativas repetidas, reputação técnica e sinais de risco da sessão;
- aplicar limites progressivos de cadastro e desafios adicionais quando houver risco, sem impedir automaticamente famílias, pessoas que compartilham dispositivos ou usuários com mais de um endereço de e-mail;
- identificar possíveis vínculos entre contas usando somente dados necessários, com finalidade informada, acesso restrito e retenção limitada;
- não tratar nome diferente, endereço IP compartilhado, dispositivo compartilhado ou semelhança isolada como prova suficiente de que duas contas pertencem à mesma pessoa;
- permitir revisão humana, aviso claro e contestação antes de medidas duradouras, exceto bloqueios temporários estritamente necessários para conter um ataque em andamento;
- registrar decisões de moderação com justificativa, prazo de retenção e trilha de auditoria protegida;
- testar falsos positivos, segurança, privacidade e acessibilidade antes de ativar controles em produção.

#### Aperfeiçoamentos restantes — 10% em 08/01/2027

- calibrar detecção e limites com dados agregados e minimizados;
- ampliar auditorias de falsos positivos, vieses e eficácia;
- aperfeiçoar ferramentas de recurso, transparência e revisão das medidas;
- reavaliar prazos de retenção e controles de acesso.

**Regra de aplicação:** não existe banimento automático de todas as contas associadas a uma pessoa apenas por terem e-mails ou nomes diferentes. Ações sobre contas relacionadas exigem evidências suficientes de abuso, proporcionalidade, proteção de dados e possibilidade de contestação. A implementação deve respeitar a legislação aplicável e não deve coletar contatos, ler caixas de e-mail ou tentar descobrir todos os endereços de e-mail de uma pessoa.

### Estado real da implementação — 19/12/2026

**Implementado no código-fonte nesta data:** limites adicionais de tentativas de autenticação no Cloudflare Worker, por endereço IP e por identificador estável da conta Google, com resposta temporária HTTP 429 após 10 tentativas por janela de 60 segundos em cada limitador configurado. O controle não aplica banimento, não conclui que contas diferentes pertencem à mesma pessoa e não usa nome ou variação de e-mail como prova.

**Ainda não implementado nem validado:** detecção confiável de criação de múltiplas contas por uma mesma pessoa; análise de risco mais ampla; revisão humana e fluxo de contestação dentro do produto; painel/auditoria de moderação; política operacional completa de retenção; testes independentes de falsos positivos e avaliação jurídica/privacidade. Portanto, os percentuais de 80% e 90% continuam sendo metas de planejamento, e **não podem ser declarados como entregues** com base apenas neste patch inicial.

**Resultado observado nesta execução:** o workflow de publicação do Worker falhou na etapa de validação porque os quatro GitHub Secrets exigidos pelo workflow estavam vazios/indisponíveis: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `GOOGLE_CLIENT_ID` e `SESSION_SIGNING_SECRET`. Portanto, o novo código está no branch `main`, mas **não foi implantado na Cloudflare e não está ativo para usuários**. O responsável pela conta deve configurar os valores diretamente em GitHub → Settings → Secrets and variables → Actions; nunca enviar esses valores por chat ou commitá-los no repositório. Os builds de aplicativos dependem de workflows próprios e não comprovam, por si só, que o backend foi implantado. A frente só poderá ser considerada concluída após configuração segura, deploy, health check e testes funcionais.

## Janela semanal de atualização — regra vigente

- **Dias autorizados:** segunda-feira a sábado.
- **Horário:** início preferencial às **02h00** e término previsto até **06h45**, no fuso **America/Sao_Paulo** (horário de Brasília).
- **Domingo:** sem atualizações programadas.
- A janela de 02h00 a 06h45 é o período operacional planejado para iniciar, compilar, testar e publicar quando houver alterações aprovadas. Não significa que uma execução iniciada às 02h00 necessariamente terminará até 06h45.
- O GitHub Actions pode atrasar o início de execuções agendadas e não garante conclusão dentro da janela. Se uma compilação, teste ou publicação ultrapassar 06h45, ela não deve ser declarada concluída sem validação; registrar o estado real e continuar/reagendar com segurança.
- Esta regra substitui os horários anteriores de término às 06h00 em todo este cronograma. Preservar o histórico Git das versões anteriores da documentação.

## Regra mensal

- A data-base de cada mês é o **quinto dia útil**, contando segunda a sexta-feira.
- **Janela de execução das atualizações mensais: das 02h00 às 06h45 (America/Sao_Paulo)**. O horário preferencial de início é 02h00, e a atualização deverá ser concluída até 06h45. Se não for possível concluir e validar nesse intervalo, não anunciar a atualização como concluída; registrar a pendência e reagendar a conclusão com segurança.
- Antes de confirmar a data, excluir feriados oficiais nacionais, estaduais e municipais aplicáveis, além das datas comemorativas e observâncias internacionais relevantes para o público/país da distribuição.
- Para o calendário brasileiro, também excluir as datas comemorativas municipais da localidade de referência mantida em configuração privada. O nome do município e qualquer indicação de residência não devem ser publicados no site, no README, no GitHub, nos instaladores ou nas notas de versão.
- Bloquear sempre 24 e 25 de dezembro, 30 e 31 de dezembro e 1º de janeiro, além de outras datas comemorativas importantes identificadas no calendário aplicável.
- Se o quinto dia útil cair em qualquer data bloqueada, deslocar a data-base para o próximo dia útil que não esteja bloqueado.
- Se a data deslocada também estiver bloqueada, continuar avançando até encontrar o primeiro dia útil permitido.
- Para lançamentos internacionais, aplicar também os feriados e datas locais do país ou território de destino. Não presumir que um feriado de um país seja feriado mundial.
- Calendários futuros devem ser revisados quando governos e autoridades publicarem leis, decretos e calendários oficiais. Não afirmar que uma lista futura de feriados está completa antes de ser publicada e verificada.

## Etapas de planejamento

| Período | Objetivo |
|---|---|
| **2027–2036** | Atualizações mensais no quinto dia útil permitido; aperfeiçoar estabilidade, voz, recursos multimodais, vídeo, plugins, criação de apps/jogos, pesquisa, privacidade, desempenho e acessibilidade. Sem planos pagos ou níveis comerciais de utilização. |
| **2037** | Continuar as atualizações pelo quinto dia útil permitido. A etapa planejada de expansão internacional deve ser concluída até **30 de novembro de 2037**, sujeita à tradução, revisão, testes e disponibilidade real dos pacotes. Continuar sem planos pagos ou níveis comerciais de utilização. |
| **2038–2040** | Aperfeiçoamento, manutenção, compatibilidade e segurança; iniciar gradualmente os planos opcionais, os limites/níveis de utilização e os meios de pagamento, somente após validação técnica, jurídica e operacional. |
| **2041–2047** | Continuar a implantação progressiva e aperfeiçoar os planos, limites e meios de pagamento até a última remessa de atualização de 2047, sem antecipar recursos que ainda não tenham sido implementados e testados. Manter uma modalidade gratuita útil. |

## Temas técnicos de referência

Os temas abaixo são prioridades de planejamento, não promessas de implementação:

- **2027:** arquitetura, estabilidade, segurança, voz, acessibilidade e testes de regressão.
- **2028:** aperfeiçoar e validar proteção contra abusos, privacidade e segurança de contas; aprimorar transparência, minimização e retenção de dados, controles de usuário, denúncias, revisão e contestação de medidas; fortalecer salvaguardas para crianças e adolescentes; evoluir recursos multimodais, imagem, áudio, transcrição e tarefas longas com avaliações de segurança e privacidade desde o projeto.
- **2029:** fluxos de criação e edição de vídeo, pré-visualização e exportação quando houver provedor compatível.
- **2030:** plugins, permissões e integrações oficiais.
- **2031:** criação assistida de aplicativos e jogos, validação de scripts e dependências.
- **2032:** pesquisa com fontes, organização de documentos e rastreabilidade.
- **2033:** auditorias aprofundadas e aperfeiçoamento contínuo de privacidade, autenticação, proteção contra abuso e controles de dados, incluindo revisão das medidas introduzidas nos ciclos anteriores.
- **2034:** desempenho, consumo de recursos e compatibilidade multiplataforma.
- **2035:** acessibilidade e personalização.
- **2036:** estabilização, auditoria, correção de falhas e revisão de documentação.
- **2037–2047:** expansão internacional, manutenção, evolução técnica e revisões de segurança e compatibilidade conforme a capacidade real do projeto.

## Planejamento gradual de planos, limites e pagamentos (2038–2047)

A monetização e os limites comerciais de utilização só poderão começar a ser introduzidos a partir de 2038. O planejamento não significa que pagamentos, assinaturas ou limites já estejam implementados.

- **2027–2037:** manter o DG IA sem planos pagos, assinaturas ou níveis comerciais de utilização. Não introduzir cobrança nesse período.
- **2038–2040:** iniciar a implantação por etapas dos planos opcionais e dos limites/níveis de utilização. Avaliar e, quando estiver pronto, oferecer recursos como limites ampliados, processamento prioritário, ferramentas avançadas de criação e espaço adicional.
- **2038–2040 — meios de pagamento:** preparar e, após testes e aprovação do provedor, disponibilizar gradualmente **Pix, cartão de crédito e cartão de débito**. A disponibilidade de cada método dependerá do país, do provedor de pagamentos, da moeda e das regras locais. No Brasil, planejar Pix e cartões; não anunciar um método como disponível antes de sua integração e validação.
- **2041–2046:** ampliar e aperfeiçoar gradualmente os planos, limites e meios de pagamento em remessas sucessivas. Cada remessa deverá passar por testes de cobrança, confirmação, cancelamento, reembolso, segurança e compatibilidade antes de ser liberada.
- **Última remessa de 2047:** planejar a configuração e integração do **Mercado Pago** como provedor de pagamentos do DG IA, com suporte a **Pix, cartão de crédito e cartão de débito**, conforme os métodos efetivamente habilitados para a conta, país e modalidade contratada. Antes de disponibilizar a integração, exigir conta comercial aprovada, credenciais mantidas em ambiente seguro no servidor, testes em ambiente de homologação, validação de notificações/webhooks, confirmação de pagamentos, cancelamentos, reembolsos e revisão de segurança e conformidade. Só ativar em produção após aprovação e testes completos. Esta previsão é exclusiva da última remessa planejada de 2047; não representa integração ou configuração realizada agora.
- Manter uma opção gratuita com utilidade real e informar claramente quais recursos são gratuitos e quais são pagos.
- Exibir preço total, moeda, periodicidade, renovação automática quando houver, condições de teste, limites e política de reembolso antes da confirmação da compra.
- Oferecer cancelamento simples e informações claras sobre cobrança e renovação; não usar telas enganosas, custos ocultos ou pressão para contratar.
- Não vender dados pessoais nem condicionar privacidade ou segurança básica à assinatura. Proteger dados de pagamento por meio de provedores adequados; não armazenar dados completos de cartão no app.
- Implementar pagamentos apenas após revisão jurídica e de conformidade nos países atendidos, incluindo regras de consumo, privacidade, impostos, idade e autorização de responsáveis quando exigidas. Para menores de idade, aplicar os requisitos legais e de consentimento dos responsáveis pertinentes.
- Não ativar compras, assinaturas ou cobrança em versões de teste ou demonstrações.

## Revisão anual da documentação do GitHub — quinto dia útil de janeiro

A documentação do repositório deverá passar por uma revisão anual integrada à atualização de janeiro, no **quinto dia útil de janeiro**. Em 2027, essa data é **08/01/2027 (sexta-feira)**, dentro da janela das **02h00 às 06h45 (America/Sao_Paulo)**. O horário preferencial de início é 02h00 e a revisão deve ser concluída até 06h45. O horário busca um período de menor movimento, mas não é possível garantir que ninguém esteja usando o GitHub.

A revisão anual deverá:

1. Consultar o estado atual do branch `main`, os arquivos do projeto e os workflows antes de editar a documentação.
2. Revisar o `README.md`, os arquivos de `docs/`, instruções de instalação, plataformas, requisitos, segurança, privacidade, links e cronogramas.
3. Conferir os artefatos e arquivos de distribuição disponíveis; baixar cópias de arquivos do próprio projeto somente quando necessário para inspeção, validação ou preservação, sem substituir arquivos do repositório por cópias antigas.
4. Corrigir informações desatualizadas e links quebrados apenas quando o destino correto puder ser confirmado.
5. Preservar o histórico Git, não incluir segredos ou dados pessoais e não alterar código, credenciais ou configurações de segurança como parte desta revisão documental.
6. Registrar as alterações em commit no branch `main`, se houver mudanças necessárias, e informar o resultado com links para os arquivos e o commit. Se a documentação já estiver correta, registrar que a revisão não exigiu alterações.

Esta revisão anual integra a atualização de janeiro. A inclusão neste cronograma documenta a intenção e a data planejada; **não cria, por si só, uma tarefa automática nem garante que downloads ou alterações ocorrerão sem uma automação autorizada e acesso disponível ao GitHub**.

## Processo de cada atualização

1. Calcular o quinto dia útil e aplicar a lista atualizada de feriados e bloqueios.
2. Iniciar preferencialmente às 02h00 e concluir atualização, validações e publicação até 06h45 (America/Sao_Paulo); se não for possível, registrar a pendência sem declarar sucesso.
3. Registrar o escopo e os critérios de aceitação.
4. Implementar alterações pequenas, preservando o histórico Git e os recursos existentes.
5. Executar verificações automatizadas e testes manuais pertinentes.
6. Atualizar documentação, traduções e notas de versão.
7. Publicar somente os pacotes que tenham sido compilados e verificados. Se um teste falhar ou não puder ser executado, manter o pacote como pendente e explicar a limitação.

## Plataformas e critérios de publicação

A matriz de validação pode incluir Android (APK), Windows (instalável e portátil), Linux (AppImage/DEB) e macOS (Intel/Apple Silicon), conforme os ambientes de compilação e testes disponíveis. Um workflow configurado não comprova que um instalador foi gerado, e um artefato de compilação não equivale automaticamente a uma Release pública.

Não publicar chaves, tokens, senhas ou credenciais. Não marcar voz, Spotify, tradução, IA remota, pagamentos ou qualquer integração como funcional sem testar o fluxo real na plataforma correspondente.

## Limites e transparência

- Este documento é um planejamento técnico e editorial; sua inclusão no GitHub não cria, por si só, uma automação de publicação.
- A regra do quinto dia útil precisa de um calendário de feriados atualizado e de uma rotina de cálculo/teste antes de poder ser executada automaticamente.
- A lista de datas comemorativas internacionais depende do país e da comunidade atendidos; não existe um único calendário que represente todos os países.
- O prazo de 30/11/2037 é uma meta de planejamento, não garantia de que todos os idiomas, países ou instaladores estarão prontos nessa data.
- Cada versão só deve ser anunciada como publicada depois que o commit, o workflow, os artefatos e, quando aplicável, a Release forem conferidos.

## Acompanhamento

- [GitHub Actions — compilações e testes](https://github.com/Deimisfd/dg-assistente2/actions)
- [Releases — pacotes publicados](https://github.com/Deimisfd/dg-assistente2/releases)
- [Código-fonte](https://github.com/Deimisfd/dg-assistente2)

**Observação:** este cronograma é planejamento editorial e técnico. Ele não executa atualizações sozinho, não garante disponibilidade futura de provedores e não confirma que qualquer recurso esteja pronto antes da implementação e dos testes correspondentes.


## Expansão internacional de idiomas e nomes regionais (planejamento até 2047)

A localização internacional da DG IA deverá avançar gradualmente em lotes até 2047, conforme o documento [Esboço de expansão de idiomas e nomes locais](ESBOCO-EXPANSAO-IDIOMAS-NOMES-LOCAIS.md).

- Brasil: manter o nome **DG IA** em todos os estados e regiões.
- Demais países: atribuir um nome exclusivo a cada divisão administrativa de primeiro nível, sem repetir nomes dentro do mesmo país ou entre países.
- 2027–2037: expansão progressiva por lotes, com validação de países, subdivisões e idiomas.
- 2038–2040: revisão e aperfeiçoamento da cobertura.
- 2041–2047: continuidade da expansão e atualização de divisões administrativas.

O cronograma é uma meta de planejamento, não uma confirmação de implementação ou promessa de disponibilidade em datas futuras. Cada lote só poderá ser anunciado como publicado após implementação, testes e verificação dos artefatos correspondentes.


## Revisão complementar — gateway único e limites de contas (19/12/2026)

- Prioridade: desenhar/implementar e validar gateway central no Cloudflare Worker, para que o usuário use os modelos configurados dentro do DG IA sem acessar sites externos dos provedores.
- Credenciais dos provedores permanecem protegidas no servidor; o gateway não elimina a necessidade de credenciais e contratos/limites próprios de cada provedor.
- Política planejada: até três contas por pessoa. Registros adicionais/sinais de abuso passam por verificação e revisão; não aplicar banimento automático por diferenças de nome/e-mail, IP ou dispositivo compartilhado. Prever aviso, revisão humana e contestação.
- Prazo de prioridade: 19/12/2026. Itens finais e revisão: quinto dia útil de abril de 2027, 08/04/2027, 02h00–06h45 (America/Sao_Paulo).
- Este cronograma é planejamento. Não comprova implementação, compilação, publicação ou deploy.
