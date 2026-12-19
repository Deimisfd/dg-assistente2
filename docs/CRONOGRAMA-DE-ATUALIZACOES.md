# Calendário de atualizações do DG IA — 2027 a 2047

**Repositório:** [Deimisfd/dg-assistente2](https://github.com/Deimisfd/dg-assistente2)  
**Fuso de referência para o calendário brasileiro:** America/Sao_Paulo  
**Período:** janeiro de 2027 a dezembro de 2047

Este documento substitui o calendário anterior baseado em ciclos de 25 dias úteis e a previsão antiga de liberação em janeiro de 2037. O calendário define uma data-base recorrente; não significa que uma versão será publicada sem revisão, compilação e testes.

## Regra mensal

- A data-base de cada mês é o **quinto dia útil**, contando segunda a sexta-feira.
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
| **2027–2036** | Atualizações mensais no quinto dia útil permitido; aperfeiçoar estabilidade, voz, recursos multimodais, vídeo, plugins, criação de apps/jogos, pesquisa, privacidade, desempenho e acessibilidade. |
| **2037** | Continuar as atualizações pelo quinto dia útil permitido. A etapa planejada de expansão internacional deve ser concluída até **30 de novembro de 2037**, sujeita à tradução, revisão, testes e disponibilidade real dos pacotes. |
| **2038–2040** | Introduzir gradualmente recursos pagos opcionais, como planos com limites ampliados, ferramentas avançadas de criação e armazenamento adicional, somente após validar custos, segurança, suporte e demanda. Manter uma modalidade gratuita útil. |
| **2038–2040** | Novo ciclo de aperfeiçoamento, manutenção, compatibilidade, segurança e recursos, seguindo a mesma regra mensal do quinto dia útil permitido. |
| **2041–2047** | Expandir e aperfeiçoar os recursos pagos opcionais, com novos níveis ou complementos quando sustentáveis; manter transparência de preços, renovação e cancelamento, controles parentais/adequação etária quando aplicáveis, segurança de pagamentos e uma experiência gratuita funcional. |

## Temas técnicos de referência

Os temas abaixo são prioridades de planejamento, não promessas de implementação:

- **2027:** arquitetura, estabilidade, segurança, voz, acessibilidade e testes de regressão.
- **2028:** recursos multimodais, imagem, áudio, transcrição e tarefas longas.
- **2029:** fluxos de criação e edição de vídeo, pré-visualização e exportação quando houver provedor compatível.
- **2030:** plugins, permissões e integrações oficiais.
- **2031:** criação assistida de aplicativos e jogos, validação de scripts e dependências.
- **2032:** pesquisa com fontes, organização de documentos e rastreabilidade.
- **2033:** privacidade, autenticação, proteção contra abuso e controles de dados.
- **2034:** desempenho, consumo de recursos e compatibilidade multiplataforma.
- **2035:** acessibilidade e personalização.
- **2036:** estabilização, auditoria, correção de falhas e revisão de documentação.
- **2037–2047:** expansão internacional, manutenção, evolução técnica e revisões de segurança e compatibilidade conforme a capacidade real do projeto.


## Planejamento de recursos pagos (2037–2047)

A monetização será introduzida de forma gradual e condicionada à viabilidade técnica, legal e operacional. A previsão não significa que pagamentos ou assinaturas já estejam implementados.

- **2037:** estudar e desenhar a estrutura de planos; não cobrar antes de existir serviço funcional, termos claros, suporte e meios de pagamento seguros.
- **2038–2040:** possível lançamento gradual de recursos premium opcionais, por exemplo limites maiores de uso, processamento prioritário, ferramentas avançadas de criação e espaço adicional, conforme custos e capacidade dos provedores.
- **2041–2047:** avaliar novos níveis e complementos premium, mantendo revisão de preços, benefícios e sustentabilidade.
- Manter uma opção gratuita com utilidade real e informar claramente quais recursos são gratuitos e quais são pagos.
- Exibir preço total, moeda, periodicidade, renovação automática quando houver, condições de teste, limites e política de reembolso antes da confirmação da compra.
- Oferecer cancelamento simples e informações claras sobre cobrança e renovação; não usar telas enganosas, custos ocultos ou pressão para contratar.
- Não vender dados pessoais nem condicionar privacidade ou segurança básica à assinatura. Proteger dados de pagamento por meio de provedores adequados; não armazenar dados completos de cartão no app.
- Implementar pagamentos apenas após revisão jurídica e de conformidade nos países atendidos, incluindo regras de consumo, privacidade, impostos, idade e autorização de responsáveis quando exigidas.
- Não ativar compras, assinaturas ou cobrança em versões de teste ou demonstrações.

## Processo de cada atualização

1. Calcular o quinto dia útil e aplicar a lista atualizada de feriados e bloqueios.
2. Registrar o escopo e os critérios de aceitação.
3. Implementar alterações pequenas, preservando o histórico Git e os recursos existentes.
4. Executar verificações automatizadas e testes manuais pertinentes.
5. Atualizar documentação, traduções e notas de versão.
6. Publicar somente os pacotes que tenham sido compilados e verificados. Se um teste falhar ou não puder ser executado, manter o pacote como pendente e explicar a limitação.

## Plataformas e critérios de publicação

A matriz de validação pode incluir Android (APK), Windows (instalável e portátil), Linux (AppImage/DEB) e macOS (Intel/Apple Silicon), conforme os ambientes de compilação e testes disponíveis. Um workflow configurado não comprova que um instalador foi gerado, e um artefato de compilação não equivale automaticamente a uma Release pública.

Não publicar chaves, tokens, senhas ou credenciais. Não marcar voz, Spotify, tradução, IA remota ou qualquer integração como funcional sem testar o fluxo real na plataforma correspondente.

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
