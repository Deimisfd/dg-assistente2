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

## Regras de continuidade

1. Em cada execução, reler o estado atual de `main` e este arquivo antes de escolher a próxima tarefa.
2. Fazer no máximo um incremento pequeno por execução, sem repetir trabalho concluído.
3. Registrar data, escopo, idiomas/países, arquivos, commit, testes confirmados e pendências.
4. Não ativar captura de tela sem ação voluntária e consentimento explícito; mostrar claramente quando estiver ativa e permitir encerramento imediato.
5. Não declarar que arquivos estão salvos se apenas nomes, metadados ou referências temporárias forem mantidos.
6. Não afirmar compatibilidade, tradução completa, compilação, publicação ou conformidade sem evidência verificável.
7. Não criar, alterar ou expor secrets, tokens, chaves ou credenciais.
8. Concluir o planejamento e a evolução prevista até **31/12/2037**. Datas posteriores não fazem parte deste escopo.
