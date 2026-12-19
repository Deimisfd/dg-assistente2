# Roadmap de evolução da DG IA até 2037

**Início do planejamento:** 19/12/2026  
**Horizonte planejado:** até 31/12/2037  
**Fuso de referência do cronograma:** `America/Sao_Paulo`  
**Estado:** planejamento iniciado; os recursos abaixo não devem ser considerados concluídos apenas por constarem neste documento.

## Regras do cronograma

- Planejar incrementos pequenos e verificáveis em dias sucessivos.
- Registrar data, escopo, arquivos, commit, testes e pendências a cada entrega.
- Não declarar uma tradução concluída sem catálogo, revisão linguística e testes da interface.
- Os 195 países não correspondem a 195 idiomas: um país pode ter mais de um idioma oficial, e um idioma pode ser compartilhado por vários países.
- Português brasileiro (`pt-BR`) deve continuar disponível como opção em qualquer país. País selecionado e idioma da interface são escolhas independentes.
- Usar identificadores de idioma BCP 47 e dados Unicode CLDR como referências técnicas; confirmar idiomas oficiais com fontes governamentais ou institucionais atuais.
- Não inferir GPS, endereço ou localização precisa para escolher idioma ou país.
- Não publicar instaladores ou releases automaticamente sem build, testes e validação reais.

## Auditoria inicial do repositório — 19/12/2026

| Área | Situação observada no código atual | Próxima etapa |
|---|---|---|
| Compartilhamento de tela | Não foi encontrada implementação de `getDisplayMedia` nem fluxo de compartilhamento de tela em `www/js/app.js`. | Projetar fluxo voluntário, permissões, indicador de compartilhamento e encerramento. |
| Reconhecimento por voz | Já existem caminhos de microfone/ditado e síntese de voz; o suporte depende do navegador/aparelho e das permissões. | Mapear mecanismos existentes, idiomas suportados e testes por plataforma antes de alterar. |
| Barra lateral e histórico | Já existe barra lateral, lista de conversas e persistência local do histórico. | Acrescentar biblioteca persistente de arquivos e histórico pesquisável de comandos, com controles de privacidade. |
| Arquivos | Há tratamento de anexos no código, mas esta auditoria inicial não confirma uma biblioteca durável para reabrir todos os arquivos enviados/gerados. | Identificar armazenamento, limites, sincronização e comportamento offline; não prometer retenção sem teste. |
| Internacionalização | A interface ainda contém textos em português fixos e o seletor de idioma atual é limitado. | Criar catálogo de mensagens, fallback e seleção independente de país/idioma. |
| Cobertura de idiomas | Não existe comprovação de tradução completa para todos os idiomas oficiais dos 195 países. | Construir inventário verificável por país, idioma, variante e fonte. |

## Sequência de trabalho

### Fase 1 — Fundamentos e segurança (dezembro de 2026 a 2027)
- Auditar a arquitetura de áudio, anexos, histórico e barra lateral.
- Definir arquitetura de internacionalização e convenções de chaves.
- Projetar compartilhamento de tela com consentimento explícito, indicação visual persistente e botão de parar.
- Definir armazenamento de arquivos, exportação, exclusão, limites e sincronização.
- Criar testes de regressão e matriz de compatibilidade por plataforma.

### Fase 2 — Recursos centrais (2027 a 2029)
- Implementar e testar compartilhamento de tela em plataformas compatíveis.
- Consolidar reconhecimento de voz e ditado, com alternativas para ambientes sem suporte.
- Implementar biblioteca de arquivos e histórico de comandos na barra lateral.
- Validar sincronização e recuperação de dados sem expor conteúdo privado.

### Fase 3 — Internacionalização progressiva (2027 a 2036)
- Inventariar os idiomas oficiais/nacionais de cada país e suas variantes.
- Agrupar países que compartilham idiomas, sem perder as diferenças regionais.
- Publicar lotes de tradução em incrementos diários, incluindo interface, mensagens, prompts, avisos e documentação.
- Manter `pt-BR` disponível em todos os países.
- Fazer revisão linguística e testes de formatação, acessibilidade, datas, números e pluralização.
- Marcar cada país/idioma como pendente, em tradução, revisado ou testado; nunca confundir país cadastrado com tradução concluída.

### Fase 4 — Revisão mundial e manutenção (2036 a 31/12/2037)
- Revisar cobertura, variantes, consistência terminológica e traduções desatualizadas.
- Revalidar fontes oficiais, testes de interface e compatibilidade.
- Publicar relatório final de cobertura com lacunas explícitas.
- Continuar correções de segurança, acessibilidade e qualidade até o encerramento do cronograma.

## Registro diário de entregas

Adicione abaixo uma entrada por incremento concluído. Uma tarefa planejada ou uma execução agendada não equivale a código publicado.

| Data | Países/idiomas | Entrega e arquivos | Commit | Testes confirmados | Estado |
|---|---|---|---|---|---|
| 19/12/2026 | Global | Auditoria inicial e criação deste roadmap. | `8913761719f3ea7ed5933ca7f3d21f520b140efb` | Inspeção estática de `www/index.html` e `www/js/app.js`; não equivale a teste funcional. | Planejamento iniciado |

## Critérios para marcar uma entrega como concluída

1. Alteração efetivamente gravada no repositório.
2. Testes relevantes executados e resultado registrado.
3. Traduções revisadas por idioma/variante, sem texto inventado ou cobertura presumida.
4. Limitações de plataforma, permissões, armazenamento e sincronização documentadas.
5. Commit e arquivos alterados identificados.


## Execução prioritária — 19/12/2026

- **Spotify / Android:** identificado que o JavaScript chamava `DgDevice.playMusic()`, mas o plugin nativo `DgDevicePlugin.java` não declarava esse método. Foi adicionado o método nativo para abrir a pesquisa do serviço solicitado, priorizando o aplicativo Spotify e usando o handler web padrão como fallback. Commit: `e5590560f404028a19d6493a28fb2304d0260598`.
- **Verificação do código:** o arquivo foi relido no GitHub e a presença do método e dos intents de abertura foi confirmada.
- **Compilações:** GitHub Actions iniciou execuções Android APK (run `50438165401`), Windows instalável (run `50438165385`) e Windows portátil (run `50438165313`). No registro desta atualização, Android e Windows instalável ainda estavam pendentes, e Windows portátil estava em andamento. Não declarar instaladores prontos até conclusão bem-sucedida e presença dos artefatos.
- **Barra lateral:** já existe na interface principal compartilhada do projeto, com navegação e histórico de conversas. Os dados de conversa são pessoais/locais ou sincronizados na conta autenticada; não são compartilhados entre usuários.
- **Voz:** a configuração padrão já habilita respostas faladas (`speak: true`), há síntese de voz local/remota e a entrada por ditado ativa resposta falada para comandos reconhecidos. A disponibilidade real depende do navegador/dispositivo, permissões e serviços configurados.
- **Compartilhamento de tela:** não foi implementado nesta execução. É necessário desenvolver captura voluntária, indicador visível, botão de encerramento e integração segura de quadros/imagens com o modelo de IA antes de publicar.
- **Traduções:** não foram publicadas novas traduções nesta execução. O catálogo completo por idiomas oficiais dos países permanece trabalho progressivo; não afirmar cobertura integral dos 195 países.
