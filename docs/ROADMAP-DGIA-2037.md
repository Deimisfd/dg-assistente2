# Roadmap de evolução da DG IA até 31/12/2037

Este registro acompanha incrementos pequenos e verificáveis no branch `main`. Cada entrada distingue implementação, documentação, testes executados e limitações. Planejamento não equivale a recurso entregue.

## Estado inicial auditado — 20/12/2026

### Incremento do dia: auditoria de compartilhamento, voz e persistência

- **Escopo:** estabelecer uma linha de base verificável antes de alterar captura de tela, voz ou armazenamento.
- **Países/idiomas:** nenhum lote de tradução neste incremento. O idioma original permanece pt-BR; não foi alterado o seletor de idioma.
- **Arquivos auditados:** `www/js/app.js`, `www/shim.js`, `www/index.html`, `docs/VOZ-E-MICROFONE.md` e `docs/CRONOGRAMA-DE-ATUALIZACOES.md`.
- **Compartilhamento de tela:** não foi localizado `getDisplayMedia` nos arquivos cliente auditados. Portanto, não há base para afirmar que compartilhamento de tela esteja implementado. Próxima etapa: desenhar fluxo com consentimento explícito, indicador persistente, botão de parar, tratamento de rejeição e fallback por plataforma; só então implementar em lote pequeno.
- **Voz/dictation:** já existem caminhos no `www/shim.js` para plugin nativo de reconhecimento, Web Speech API e fallback de captura com `getUserMedia`/`MediaRecorder` e Whisper. `www/js/app.js` contém o fluxo de ditado. Não foi executado teste físico nesta auditoria; disponibilidade e comportamento real continuam dependentes da plataforma, permissões, rede e recursos do dispositivo. Não duplicar esses caminhos.
- **Barra lateral e histórico:** `www/index.html` contém a navegação lateral e histórico de ações; `www/js/app.js` persiste conversas/histórico em armazenamento local. A função de persistência remove o campo `image` do snapshot das mensagens, então esta auditoria não confirma armazenamento durável dos bytes dos arquivos enviados ou gerados. Não anunciar biblioteca de arquivos persistente antes de implementar armazenamento e controles de apagar/exportar/limites.
- **Internacionalização:** o estado consultado ainda não oferece catálogo completo de idiomas para os 195 países. Não foi feita tradução neste incremento; país e idioma devem continuar independentes e pt-BR deve permanecer selecionável globalmente.
- **Testes:** leitura dos arquivos atuais no GitHub e busca textual no conteúdo completo recuperado. Não foram executados testes automatizados, testes de navegador, testes em dispositivos nem compilação.
- **Commit do incremento:** registrado pelo commit que adiciona este arquivo; SHA será confirmado após a gravação.
- **Pendências:** validar compartilhamento de tela por plataforma; montar matriz de testes de voz; projetar armazenamento de arquivos sem confundir metadados com conteúdo; iniciar catálogo BCP 47/CLDR com fonte e revisão; adicionar testes automatizados apropriados.

## Incremento executado — 20/12/2026: captura voluntária com prévia local

- **Escopo:** primeira etapa funcional do compartilhamento de tela, sem transmitir conteúdo para serviços externos.
- **Países/idiomas:** nenhum país ou lote de tradução neste incremento; interface em português brasileiro (pt-BR).
- **Arquivos alterados:** `www/js/screen-share.js` (novo), `www/index.html` e este roadmap.
- **Comportamento implementado:** botão inicia a captura somente após clique explícito; o seletor do navegador/sistema permite escolher aba, janela ou tela e cancelar; indicador de estado e prévia local ficam visíveis enquanto a captura está ativa; botão encerra as faixas; o evento `ended` e a saída da página também encerram a captura; erros de permissão, ausência de fonte e indisponibilidade apresentam mensagens de fallback. Captura de áudio foi desativada (`audio: false`).
- **Limite importante:** nesta etapa, a tela fica somente em prévia local. Não é enviada à IA, não é gravada e não é armazenada. A integração do fluxo de vídeo com a conversa/IA ainda não foi implementada.
- **Compatibilidade conhecida:** a implementação depende de `navigator.mediaDevices.getDisplayMedia` em contexto seguro e de suporte da plataforma. O `main.js` atual do Electron nega solicitações de permissão que não sejam exclusivamente de áudio; portanto, o compartilhamento no build Electron permanece bloqueado até uma integração nativa com seletor explícito e validação de permissões. Não alterei essa política nesta etapa. Plataformas sem API recebem fallback sem iniciar captura.
- **Testes confirmados:** `node --check` no arquivo `www/js/screen-share.js` passou. Não há script de testes automatizados definido no `package.json`; não executei teste de navegador/dispositivo, compilação, APK, build Electron nem teste de integração com IA.
- **Commit do código:** `b54245b6a47cb8be2fbf036b5afa21d50d82afaa` (controles e integração da interface); o módulo foi criado no commit `996f643d4178a7876c7e92c7ad116e796eed2af5`.
- **Pendências:** validar a experiência em navegador real; implementar seletor nativo explícito no Electron sem seleção automática de fonte; desenhar e testar transporte seguro e consentido da captura para a IA; avaliar Android/iOS sem presumir suporte.

## Incremento executado — 21/12/2026: testes automatizados do compartilhamento

- **Escopo:** adicionar cobertura automatizada inicial para o módulo de compartilhamento local, sem alterar o comportamento de captura.
- **Países/idiomas:** nenhum país ou lote de tradução; os textos de interface permanecem em pt-BR.
- **Arquivos alterados:** `tests/screen-share.test.js` (novo), `package.json` (script `test:screen-share`) e este roadmap.
- **Cobertura adicionada:** fallback quando `getDisplayMedia` não existe; comprovação de que a solicitação só ocorre após clique; confirmação de captura sem áudio; encerramento de faixa e limpeza da prévia pelo botão; tratamento de cancelamento/permissão negada.
- **Testes:** o repositório agora disponibiliza `npm run test:screen-share` usando o test runner nativo do Node.js. Nesta execução, o código foi revisado e as gravações GitHub foram verificadas; o runner não foi executado neste ambiente, portanto nenhum teste automatizado é declarado como aprovado.
- **Commits:** `ea6a826bd4f80f26dbc0562225b28a15a5e4deb6` (testes) e `34ff5e0009b723358244c5425fba7514ffc6b1ea` (script npm).
- **Pendências:** executar `npm run test:screen-share` em ambiente com Node.js; adicionar cobertura para término pelo sistema e falhas de reprodução; testar navegador real; continuar a integração segura com IA e a compatibilidade Electron/Android.

## Incremento executado — 22/12/2026: robustez dos testes de encerramento

- **Escopo:** corrigir a simulação do estado inicial do botão de encerrar nos testes e acrescentar cobertura do encerramento disparado pelo seletor do sistema.
- **Países/idiomas:** nenhum país ou lote de tradução; testes sem alteração de conteúdo de interface, idioma original pt-BR mantido.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Mudanças:** o mock agora começa com o botão de encerrar desativado, como no HTML real; o caso de fallback confirma que ele continua desativado; foi adicionado um caso para o evento `ended`, verificando a limpeza da prévia, a desativação do botão e a interrupção da faixa.
- **Testes:** não executei `npm run test:screen-share` neste ambiente. A alteração foi revisada estaticamente e o conteúdo/commit foi relido no GitHub; aprovação dos testes permanece pendente.
- **Commit:** `64f206dbdaea2eaa308ef2ea853cd2975e28c873`.
- **Pendências:** executar os testes com Node.js; verificar o fluxo em navegador real; implementar seleção explícita segura no Electron antes de permitir captura nesse build. A documentação atual do Electron distingue a permissão `display-capture` de `media` e oferece `setDisplayMediaRequestHandler`; não alterei permissões do Electron sem desenhar o seletor e o consentimento nativos. Fontes: documentação oficial do Electron e MDN, consultadas em 22/12/2026.

## Incremento executado — 23/12/2026: limpeza ao sair da página

- **Escopo:** ampliar os testes automatizados do compartilhamento voluntário para verificar que a captura local é encerrada quando a página sai de cena.
- **Países/idiomas:** nenhum país ou lote de tradução; interface original pt-BR mantida.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Mudança:** novo teste simula o evento `pagehide` e verifica parada da faixa, remoção do `srcObject`, ocultação da prévia, reativação do botão de iniciar e desativação do botão de encerrar.
- **Testes:** não executei o Node.js neste ambiente; o teste foi adicionado e o conteúdo foi relido no GitHub. Não há workflow de CI dedicado aos testes de compartilhamento entre os workflows atualmente listados; portanto, nenhuma aprovação automatizada é declarada.
- **Commit do teste:** `13a8d488953ded66384dfdc1d42e9c6808c011b3`.
- **Compatibilidade Electron investigada:** a documentação oficial atual descreve a permissão `display-capture` e `setDisplayMediaRequestHandler`; a captura depende de escolha de fonte, e conceder automaticamente a primeira fonte não é apropriado. O projeto declara Electron `33.2.0`; não alterei `main.js` sem confirmar a API disponível nessa versão e desenhar um seletor com escolha explícita. A documentação atual também aponta limitações do PipeWire no Linux. Referências públicas consultadas em 23/12/2026: documentação Electron de sessão e desktopCapturer.
- **Pendências:** testar `npm run test:screen-share` num ambiente Node.js; adicionar execução no CI em incremento separado; confirmar a API compatível com Electron 33.2.0; implementar seletor nativo que apresente opções e só conceda a fonte escolhida; manter áudio de captura desativado até consentimento específico.

## Incremento executado — 24/12/2026: CI para testes de compartilhamento

- **Escopo:** automatizar a execução dos testes unitários existentes de compartilhamento de tela em pushes e pull requests que alterem os arquivos relevantes, além de permitir execução manual.
- **Países/idiomas:** nenhum país ou lote de tradução; interface e roadmap permanecem em pt-BR.
- **Arquivos alterados:** `.github/workflows/screen-share-tests.yml` (novo) e este roadmap.
- **Mudança:** workflow restrito a `main`, com permissão somente de leitura do conteúdo, Node.js 22 e comando `npm run test:screen-share`. Não instala dependências, não publica artefatos e não usa secrets.
- **Testes executados nesta execução:** `node --test tests/screen-share.test.js` passou em cópias de trabalho locais dos arquivos atuais recuperados do GitHub: **5 testes aprovados, 0 falhas**. O comando foi executado com Node.js 22.16.0. Essa execução local não substitui a confirmação de CI no próprio GitHub.
- **Commits:** `cdaa6f1ba538dd0c006a8104623330df731e082e` (workflow); commit do roadmap será registrado após esta gravação.
- **Limitações e pendências:** ainda não há resultado de execução do GitHub Actions confirmado neste registro; verificar a execução associada ao commit. O build Electron segue sem suporte ao compartilhamento: `main.js` libera apenas pedidos de microfone e nega as demais permissões. Não conceder a primeira fonte automaticamente. A documentação oficial do Electron descreve `display-capture` separadamente de `media` e disponibiliza `setDisplayMediaRequestHandler`; a seleção da fonte deve continuar explícita e não pode ser inferida a partir do primeiro item. Referências consultadas em 24/12/2026: [Electron session](https://www.electronjs.org/docs/latest/api/session) e [Electron desktopCapturer](https://www.electronjs.org/docs/latest/api/desktop-capturer).
- **Estado:** workflow criado; execução remota pendente; sem publicação de binários/releases e sem alteração de credenciais.

## Incremento executado — 25/12/2026: faixa de vídeo ausente

- **Escopo:** cobrir a falha em que o seletor retorna um MediaStream sem faixa de vídeo; confirmar que todas as faixas eventualmente entregues são interrompidas e que a prévia não é exibida.
- **Países/idiomas:** nenhum país ou lote de tradução; textos de interface existentes permanecem em pt-BR.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Mudança:** adicionado teste automatizado que simula stream sem faixa de vídeo, mas com outra faixa, e verifica parada da faixa, ausência de prévia, restauração do botão de iniciar e manutenção do botão de encerrar desativado.
- **Testes:** o arquivo de teste foi publicado e relido no GitHub. O workflow `.github/workflows/screen-share-tests.yml` foi disparado para o commit `511c3c224fab992d0895f701a42552fcc09b6d0c`, mas estava em estado `queued` na última consulta; portanto, ainda não há resultado de execução a declarar. A execução anterior bem-sucedida em 24/12 pertence a outro commit e não valida esta nova alteração.
- **Commit do teste:** `511c3c224fab992d0895f701a42552fcc09b6d0c`.
- **Execução CI pendente:** [GitHub Actions run 51831978029](https://github.com/Deimisfd/dg-assistente2/actions/runs/51831978029).
- **Limitações:** não foi realizado teste em navegador/dispositivo nem compilação Electron/Android. O compartilhamento no Electron continua bloqueado pelo tratamento atual de permissões; a implementação não foi alterada nesta etapa.
- **Próxima etapa:** acompanhar a conclusão do workflow e, em incremento separado, avaliar um seletor Electron compatível com a versão declarada e com escolha explícita da pessoa usuária.
- **Estado:** teste adicionado; CI remoto aguardando início/conclusão; sem publicação de binários ou alteração de credenciais.


- **Resultado CI apurado após a primeira execução:** a execução `51831978029` falhou em 25/12/2026: 5 testes passaram e o novo teste falhou porque o mock de teste não representava o estado inicial real do HTML (`screenSharePreviewWrap.hidden` começa como `true`). O código de captura não foi alterado. Corrigi o estado inicial do mock no commit `ae7d798363ca43ed44c5dd63a00dc56da5a0d84a`.
- **Reexecução após a correção:** workflow [51832056867](https://github.com/Deimisfd/dg-assistente2/actions/runs/51832056867) foi iniciado para o commit `ae7d798363ca43ed44c5dd63a00dc56da5a0d84a`; estava `queued` na última consulta. Resultado final ainda não confirmado.

## Incremento executado — 26/12/2026: regressão da política de captura no Electron

- **Escopo:** adicionar um teste de regressão estático para garantir que o Electron continue negando solicitações de mídia que não sejam exclusivamente de áudio enquanto não existir seletor nativo explícito de tela.
- **Países/idiomas:** nenhum país ou lote de tradução; documentação e interface permanecem em pt-BR.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Mudança:** novo teste lê `main.js` e verifica que pedidos não classificados como áudio são negados e que a verificação de permissão continua vinculada à autorização temporária de microfone. Isso impede que a etapa de teste seja confundida com autorização de captura; nenhum comportamento de produção foi alterado.
- **Testes confirmados anteriormente:** a execução GitHub Actions `51832056867`, referente ao commit `ae7d798363ca43ed44c5dd63a00dc56da5a0d84a`, concluiu com sucesso: **6 testes aprovados, 0 falhas**. Logs do job confirmam `npm run test:screen-share` em Node.js 22.24.0.
- **Teste do incremento atual:** execução GitHub Actions `51991730763` concluída com sucesso no commit `31eea7e0cc56042a0eb781c46bd62b3944e534d8`; logs confirmam **7 testes aprovados, 0 falhas, 0 ignorados**, em Node.js 22.24.0. [Execução](https://github.com/Deimisfd/dg-assistente2/actions/runs/51991730763).
- **Limitações:** teste estático de política, não substitui teste de permissão real nem valida seletor de fontes. O Electron continua sem compartilhamento de tela habilitado, intencionalmente. A documentação oficial consultada em 26/12/2026 informa que `setDisplayMediaRequestHandler` pode conceder fontes e que `useSystemPicker` é experimental e limitado a macOS 15+; conceder automaticamente a primeira fonte seria inseguro. Fontes: [Electron session](https://www.electronjs.org/docs/latest/api/session) e [Electron desktopCapturer](https://www.electronjs.org/docs/latest/api/desktop-capturer).
- **Próxima etapa:** validar a execução do sétimo teste; depois desenhar um seletor nativo com escolha explícita, sem conceder fontes automaticamente, antes de alterar permissões do Electron.
- **Estado:** teste de regressão publicado; execução remota pendente; nenhum binário/release publicado e nenhuma credencial alterada.

## Incremento executado — 27/12/2026: regressão explícita para display-capture no Electron

- **Escopo:** acrescentar um teste de regressão dedicado para assegurar que a permissão `display-capture` não seja confundida com autorização de microfone no Electron.
- **Países/idiomas:** nenhum país ou lote de tradução; idioma original pt-BR mantido.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Mudança:** novo teste confirma que o classificador `requestsAudio` não inclui `display-capture`, que solicitações fora do conjunto de áudio são negadas pelo handler e que a verificação de permissão continua condicionada à autorização temporária do microfone. Nenhuma permissão de produção foi ampliada.
- **Commit do teste:** `822f0847a61854d16c486b4db20a5daa0018edb1`.
- **Testes confirmados nesta execução:** não foi possível confirmar uma nova execução do workflow para este commit. A consulta das execuções associadas ao SHA não retornou execução do workflow de compartilhamento; os sete testes aprovados em 26/12 pertencem a outro commit e não validam este teste novo. Portanto, o incremento atual está publicado, mas seu teste ainda aguarda execução no GitHub Actions ou em Node.js local.
- **Auditoria pública atualizada em 27/12/2026:** a documentação oficial do Electron descreve `display-capture` como permissão separada de `media`, informa que `setDisplayMediaRequestHandler` deve decidir a fonte e registra que `useSystemPicker` é experimental e limitado a macOS 15+ quando disponível. Não é seguro conceder automaticamente a primeira fonte retornada por `desktopCapturer`. Fontes: [Electron — Breaking Changes](https://www.electronjs.org/docs/latest/breaking-changes), [Electron — session](https://www.electronjs.org/docs/latest/api/session) e [Electron — desktopCapturer](https://www.electronjs.org/docs/latest/api/desktop-capturer).
- **Limitações:** o projeto declara Electron `^33.2.0`; ainda não confirmei por teste de execução a API disponível na versão instalada nem um seletor explícito multiplataforma. O Electron continua negando captura de tela; navegador segue oferecendo somente prévia local. Não houve teste em dispositivo, compilação ou publicação de binário.
- **Próxima etapa:** verificar o resultado do workflow para este commit; em seguida, elaborar uma interface de seleção de fontes com escolha humana explícita e cancelamento antes de alterar o handler do processo principal.
- **Estado:** teste publicado; validação automatizada deste incremento pendente; sem alteração de secrets, tokens ou credenciais.


## Incremento executado — 28/12/2026: garantia de prévia local

- **Escopo:** acrescentar uma regressão automatizada para impedir que o módulo de compartilhamento de tela passe a transmitir ou gravar conteúdo sem uma etapa explícita de arquitetura e consentimento.
- **Países/idiomas:** nenhum país ou lote de tradução; idioma original pt-BR mantido.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Mudança:** novo teste estático verifica que o módulo de prévia local não introduza chamadas `fetch`, `XMLHttpRequest`, `WebSocket` ou `MediaRecorder`, e que continue identificando a prévia como local. O código de produção não foi alterado.
- **Testes:** o teste foi adicionado ao workflow existente por push na branch `main`; nesta execução, não foi executado localmente nem houve confirmação de resultado remoto para o novo commit. Portanto, não declaro aprovação do novo caso. A execução remota deve ser conferida após o workflow terminar.
- **Commit do teste:** `a639ed0a41f2efe89a852cdffed6ae8eb3cfbbcd`.
- **Limitações:** é uma guarda estática de regressão, não comprova isolamento de rede em runtime. A captura segue somente como prévia local; nenhuma imagem é enviada à IA ou gravada. Electron continua negando captura de tela até existir um seletor nativo com escolha explícita.
- **Referência técnica atualizada em 28/12/2026:** a documentação oficial do Electron descreve `setDisplayMediaRequestHandler` e a seleção de fontes por `desktopCapturer`; conceder automaticamente a primeira fonte não atende ao requisito de consentimento. O seletor de sistema documentado é experimental e limitado por plataforma. Fontes: [Electron — session](https://www.electronjs.org/docs/latest/api/session) e [Electron — desktopCapturer](https://www.electronjs.org/docs/latest/api/desktop-capturer).
- **Próxima etapa:** verificar o resultado do CI deste commit; depois desenhar um seletor nativo próprio compatível com Electron 33 antes de alterar a política de negação.
- **Estado:** teste publicado; validação automatizada remota pendente; sem binários/releases e sem alterações de credenciais.

## Incremento executado — 29/12/2026: corrigir a guarda automatizada de privacidade

- **Escopo:** corrigir o teste estático que protege a prévia local contra introdução acidental de APIs de rede e gravação.
- **Países/idiomas:** nenhum país ou lote de tradução; comentário e documentação do teste em pt-BR.
- **Arquivo alterado:** `tests/screen-share.test.js`.
- **Problema encontrado na auditoria:** as expressões regulares do teste estavam com barras invertidas duplicadas (`/\\bfetch.../`), de modo que procuravam uma barra invertida literal em vez de usar limites de palavra. Isso enfraquecia a guarda contra chamadas de rede e gravação.
- **Correção:** ajustadas as expressões para testar efetivamente `fetch(`, `XMLHttpRequest`, `WebSocket` e `MediaRecorder` como tokens/APIs no módulo de prévia local. Nenhum código de produção ou permissão foi alterado.
- **Commit:** `70457ea9bfe5e054cb753c97243dab6c42807bef`.
- **Verificação após gravação:** arquivo relido no GitHub; o trecho contém as expressões corrigidas. A branch `main` foi confirmada nesse commit.
- **Testes:** a execução anterior do workflow de compartilhamento para o commit `a639ed0a41f2efe89a852cdffed6ae8eb3cfbbcd` terminou em falha (run `52357545840`). O novo commit corrige a expressão; ainda não há execução associada confirmada para `70457ea9bfe5e054cb753c97243dab6c42807bef`. Portanto, não declaro os nove testes aprovados. A consulta de workflows do novo SHA ainda não retornou execução.
- **Limitações:** correção estática não substitui auditoria de tráfego em runtime nem teste em navegador/dispositivo. A prévia permanece local e o Electron continua bloqueando captura de tela. Não houve compilação, teste em dispositivo ou publicação de binário.
- **Próxima etapa:** confirmar o resultado do workflow para este commit; depois auditar reconhecimento de voz existente antes de alterar funcionalidades ou iniciar o seletor nativo.
- **Estado:** correção publicada e relida; CI do novo commit pendente; nenhuma credencial ou secret alterado; sem releases/binários.

## Incremento executado — 30/12/2026: normalização de idiomas no ditado existente

- **Escopo:** melhorar a seleção de idioma nos três adaptadores existentes de reconhecimento de voz (plugin nativo, Web Speech e Whisper), sem criar um segundo mecanismo de ditado.
- **Países/idiomas:** inglês genérico e variantes BCP 47 (en, en-*) são mapeados para en-US; português genérico e variantes (pt, pt-*) são mapeados para pt-BR. Idiomas ainda não suportados mantêm fallback explícito para pt-BR. Isso não representa cobertura multilíngue completa.
- **Arquivos alterados:** www/shim.js, tests/dictation-language.test.js (novo), package.json, .github/workflows/dictation-language-tests.yml (novo) e este roadmap.
- **Implementação:** centralizada a normalização de idioma em resolveRecognitionLanguage e aplicada aos adaptadores nativo, Web Speech e Whisper. Separadores underscore são normalizados para hífen; a lista real de idiomas continua limitada a português brasileiro e inglês dos mecanismos já existentes.
- **Testes adicionados:** três casos Node.js cobrem tags genéricas/regionais de inglês, tags genéricas/regionais de português, separador underscore e fallback para idioma não suportado ou entrada vazia.
- **Commits:** implementação d3512d9f0644e27ba996b420e07bc689ff9b952b; testes 500c0dfc19781044c1ed8136c0819fd072d90e7c; script npm c19c999365998aa5342b8e6cf2712832ff9d178d; workflow 3988bcc9c4f0952ce67f25047d1c703d8314f50a.
- **Verificação após gravação:** os arquivos foram relidos no GitHub; confirmado que os três adaptadores usam o normalizador, que o script npm existe e que o workflow aponta para o comando de teste.
- **Testes executados:** não executei Node.js localmente. O workflow Testes de idioma do ditado foi criado e a execução 52810113107 estava em fila na última consulta; não declaro aprovação até obter conclusão.
- **Limitações:** o reconhecimento continua suportando somente en-US e pt-BR; o Whisper recebe apenas english ou portuguese. Não foram alterados os fluxos de permissão, gravação temporária ou síntese de voz. Nenhum teste de microfone/dispositivo foi realizado.
- **Próxima etapa:** auditar acessibilidade e tratamento de estados/erros no fluxo de ditado do app, e planejar expansão de idiomas somente após escolher modelos e validar suporte real.
- **Estado:** normalização publicada; CI pendente; sem secrets, tokens, credenciais, binários ou releases alterados.
## Regras de continuidade

1. Em cada execução, reler o estado atual de `main` e este arquivo antes de escolher a próxima tarefa.
2. Fazer no máximo um incremento pequeno por execução, sem repetir trabalho concluído.
3. Registrar data, escopo, idiomas/países, arquivos, commit, testes confirmados e pendências.
4. Não ativar captura de tela sem ação voluntária e consentimento explícito; mostrar claramente quando estiver ativa e permitir encerramento imediato.
5. Não declarar que arquivos estão salvos se apenas nomes, metadados ou referências temporárias forem mantidos.
6. Não afirmar compatibilidade, tradução completa, compilação, publicação ou conformidade sem evidência verificável.
7. Não criar, alterar ou expor secrets, tokens, chaves ou credenciais.
8. Concluir o planejamento e a evolução prevista até **31/12/2037**. Datas posteriores não fazem parte deste escopo.


## Incremento executado — 31/12/2026: confirmação dos workflows de voz e compartilhamento

- **Escopo:** reconciliar os resultados reais dos workflows criados nos incrementos anteriores e registrar as limitações antes de avançar para novas alterações de produção.
- **Países/idiomas:** nenhum país ou lote de tradução. Os testes do ditado cobrem somente os mapeamentos existentes para en-US e pt-BR; não há catálogo regional completo.
- **Arquivos alterados:** somente este roadmap (docs/ROADMAP-DGIA-2037.md).
- **Verificação de voz:** o workflow [52810113107](https://github.com/Deimisfd/dg-assistente2/actions/runs/52810113107) terminou com sucesso no commit 3988bcc9c4f0952ce67f25047d1c703d8314f50a. O log confirma Node.js v22.24.0, comando npm run test:dictation-language, **3 testes aprovados, 0 falhas**.
- **Verificação de compartilhamento:** o workflow [52587994095](https://github.com/Deimisfd/dg-assistente2/actions/runs/52587994095) terminou com sucesso no commit 70457ea9bfe5e054cb753c97243dab6c42807bef. O log confirma **9 testes aprovados, 0 falhas**.
- **Builds paralelos:** os workflows de empacotamento disparados no push do incremento de voz foram cancelados. Isso não é aprovação nem falha de compilação; nenhum build de binário foi confirmado nesta execução.
- **Auditoria e bloqueio:** o teste de idioma atual valida apenas o normalizador isolado; não valida a configuração efetiva de cada adaptador nem comprova suporte regional do modelo. O código atual encaminha todas as variantes pt-* para pt-BR e todas as variantes en-* para en-US. Não ampliei essa regra porque isso poderia mascarar variantes regionais não suportadas. Próxima etapa segura: desenhar um contrato explícito entre idioma solicitado, idioma efetivamente suportado e fallback anunciado antes de mudar o comportamento.
- **Compartilhamento:** os nove testes confirmam o comportamento local e a negação de captura no Electron, mas não comprovam teste em dispositivo, seletor nativo ou transmissão consentida para a IA. O fluxo continua limitado à prévia local no navegador.
- **Commit do registro inicial:** 62fc520d1a96024d7890b4e1901fa6e05b5145b3.
- **Estado:** resultados dos dois workflows de teste unitário confirmados; nenhum binário publicado; sem alteração de secrets, tokens, chaves ou credenciais. Prazo de planejamento permanece **31/12/2037**.

## Incremento executado — 01/01/2027: preservar idioma ao ativar fallback do ditado

- **Escopo:** corrigir a propagação do idioma selecionado quando o mecanismo primário de reconhecimento falha e o adaptador de fallback Whisper é ativado.
- **Países/idiomas:** nenhum país ou lote de tradução. O teste cobre a preservação de en-US; o comportamento suportado permanece limitado a pt-BR e en-US, com fallback atual para pt-BR.
- **Arquivos alterados:** www/shim.js, tests/dictation-language.test.js e este roadmap.
- **Problema encontrado:** withFallback.setLanguage() atualizava o mecanismo primário e somente atualizava o fallback se ele já tivesse sido criado. Se o mecanismo primário falhasse depois da seleção de idioma, o Whisper recém-criado mantinha o padrão pt-BR, ignorando por exemplo uma seleção en-US.
- **Correção:** o adaptador agora guarda o idioma solicitado e aplica-o ao fallback no momento da criação, tanto quando a inicialização primária falha quanto quando o mecanismo primário termina repetidamente sem resultado.
- **Teste adicionado:** simula falha do reconhecimento primário depois de selecionar en-US; confirma que o fallback recebe en-US e é iniciado.
- **Commits:** código 4ee8f0a1fc863b30c661d398ddc1bf75c15807e5; teste f6b169e42f9a7914fdf58158929182228e42cc1d; commit do roadmap registrado após esta gravação.
- **Verificação após gravação:** www/shim.js e tests/dictation-language.test.js foram relidos no GitHub; confirmados o armazenamento de requestedLanguage, a aplicação ao fallback e a presença do teste de regressão.
- **Testes:** o workflow .github/workflows/dictation-language-tests.yml inclui ambos os arquivos em seus filtros de push para main. A consulta de execuções associadas ao commit do teste ainda não retornou uma execução; portanto, o novo teste não está declarado como aprovado. Nenhum teste local foi executado nesta execução.
- **Limitações:** o teste cobre a propagação do idioma no adaptador de fallback, não qualidade de transcrição nem suporte adicional de idiomas. Nenhum teste físico de microfone foi realizado. Não houve alterações de captura de tela, persistência de arquivos, credenciais, binários ou releases.
- **Próxima etapa:** obter o resultado do workflow de idioma e, em incremento separado, auditar se os estados de erro e permissão do ditado são comunicados de forma acessível sem registrar conteúdo de voz.
- **Estado:** correção e teste publicados; CI remoto pendente de confirmação; prazo permanece 31/12/2037.
