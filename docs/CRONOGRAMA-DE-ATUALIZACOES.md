# Novo cronograma de atualizações da DG IA — 2027 a 2037

**Repositório:** [Deimisfd/dg-assistente2](https://github.com/Deimisfd/dg-assistente2)  
**Fuso horário de referência:** America/Sao_Paulo (Brasília)  
**Início do novo plano:** 25/01/2027  
**Encerramento do período de aperfeiçoamento:** 31/12/2036  
**Marco de liberação final planejada:** 25/01/2037

Este documento substitui o planejamento antigo de funcionalidades. As propostas abaixo são um roteiro de desenvolvimento, não uma promessa de que cada recurso já esteja implementado ou será lançado automaticamente.

## Regras gerais do calendário

- Manter ciclos contínuos de manutenção a cada 25 dias úteis, contando a partir de 25/01/2027; não reiniciar a contagem na virada do ano.
- Considerar dias úteis de segunda a sexta, excluindo feriados nacionais brasileiros e datas bloqueadas.
- Se uma manutenção coincidir com feriado ou bloqueio, transferi-la para o próximo dia útil permitido.
- Não programar lançamento, publicação ou manutenção especial em 31 de dezembro ou 1º de janeiro. Quando a virada do ano exigir remanejamento, retomar a partir de 5 de janeiro ou do próximo dia útil permitido.
- Não publicar versões automaticamente apenas porque uma data chegou. Cada alteração precisa de revisão, compilação e testes compatíveis com o recurso.
- Preservar o histórico Git. Atualizações de arquivos não significam apagar commits antigos.
- Não publicar chaves, tokens, senhas ou credenciais. Integrações externas dependem de configuração segura e permissões adequadas.

## Novo roteiro anual

| Ano | Atualizações planejadas |
|---|---|
| **2027 — Base estável e voz** | Revisar arquitetura e segurança do servidor; aprimorar seleção de vozes pt-BR e internacionais; melhorar carregamento e diagnóstico de vozes; adicionar fila de fala, botão parar/repetir e controles de velocidade; melhorar acessibilidade e funcionamento em telas pequenas; criar testes de regressão para conversa e voz. |
| **2028 — Multimodal** | Criar adaptadores separados para geração de imagem, análise de imagem, áudio e transcrição; padronizar estados de tarefas longas; mostrar progresso, falhas e limites; permitir histórico de resultados com controles de privacidade; validar arquivos e formatos antes do envio. |
| **2029 — Vídeo e criação** | Desenvolver fluxo de geração e edição de vídeo por provedores compatíveis; adicionar painel de tarefas, pré-visualização e exportação quando o provedor permitir; organizar projetos de vídeo, áudio e imagem; documentar custos, limites e formatos suportados. |
| **2030 — Plugins e integrações** | Reformular catálogo e permissões de plugins; criar fluxo de conexão OAuth quando oficialmente suportado; adicionar controles para revogar conexões; ampliar integrações oficiais com GitHub e serviços de produtividade; manter serviços de streaming como atalhos quando não houver API pública autorizada para a função pretendida. |
| **2031 — Aplicativos e jogos** | Melhorar geração assistida de projetos para web, Android, desktop e engines de jogos; criar modelos de projeto e verificações de dependências; adicionar validação de scripts e instruções de execução; separar claramente código gerado de builds realmente compilados e testados. |
| **2032 — Pesquisa e conhecimento** | Desenvolver pesquisa com fontes e referências verificáveis; adicionar organização de documentos e notas; melhorar resumo e comparação de arquivos; incluir indicação de incerteza, data da fonte e rastreabilidade das respostas. |
| **2033 — Privacidade e segurança** | Revisar permissões por recurso; fortalecer autenticação, limites de uso, proteção contra abuso e armazenamento seguro; criar painel de dados locais e exportação/exclusão com confirmação; auditar plugins e dependências; reduzir dados enviados a serviços externos. |
| **2034 — Desempenho e compatibilidade** | Otimizar inicialização, memória, bateria e uso de rede; reduzir tarefas em segundo plano; ampliar testes em diferentes versões de Android, Windows, Linux e macOS; publicar uma matriz real de compatibilidade baseada em dispositivos testados. |
| **2035 — Acessibilidade e personalização** | Aprimorar navegação por teclado e leitor de tela; adicionar tamanhos de texto, contraste e preferências de interface; ampliar perfis de voz e idioma conforme disponibilidade; permitir configurações exportáveis e importáveis com segurança. |
| **2036 — Estabilização e auditoria** | Congelar novas funcionalidades gradualmente; corrigir falhas prioritárias; revisar licenças, dependências, segurança e documentação; executar testes completos de instalação, atualização e remoção; preparar notas de versão e pacotes candidatos; encerrar o ciclo de aperfeiçoamento até 31/12/2036, sem lançamento nessa data. |
| **2037 — Verificação e liberação final** | Até 24/01, concluir a conferência dos artefatos e das pendências. Em **25/01/2037**, realizar o marco planejado de liberação somente para pacotes compilados, verificados e compatíveis. Se algum pacote falhar nos testes, manter esse pacote pendente e informar claramente; não publicar arquivo incompleto. |

## Marcos de revisão durante cada ano

Os temas anuais serão trabalhados ao longo dos ciclos de 25 dias úteis. Em cada ciclo:

1. Escolher uma melhoria compatível com o tema anual e com a capacidade real do projeto.
2. Registrar escopo, dependências, riscos e critérios de aceitação antes de alterar o código.
3. Implementar em alterações pequenas, preservando recursos existentes e o histórico Git.
4. Executar verificações automatizadas e testes manuais pertinentes.
5. Atualizar documentação e informar o que foi concluído, o que depende de configuração e o que ainda não foi testado.

As datas específicas dos ciclos devem ser calculadas no calendário de cada ano, considerando feriados nacionais e bloqueios. Esta tabela anual substitui a antiga lista de funcionalidades de 2027; ela não inventa datas diárias de publicação.

## Plataformas e pacotes que entram na matriz de validação

- Android — APK; validar versão mínima e permissões no dispositivo real.
- Windows — instalador e versão portátil.
- Linux — AppImage e pacote DEB, conforme distribuição suportada.
- macOS — Intel e Apple Silicon, quando os respectivos ambientes de compilação e testes estiverem disponíveis.

Um workflow configurado não comprova que o pacote foi compilado com sucesso. Uma integração documentada ou um atalho para um site também não comprova conexão de conta, reprodução de mídia ou acesso a dados. Só marcar um recurso como disponível depois de testar o fluxo real e registrar os requisitos externos.

## Critérios para a liberação final

- Instalação, inicialização, atualização e remoção verificadas por plataforma.
- Recursos principais testados e limitações conhecidas documentadas.
- Nenhum segredo incluído no repositório ou nos pacotes.
- Dependências e licenças revisadas.
- Artefatos com versão, origem e notas de versão identificáveis.
- Falhas impeditivas corrigidas; itens não verificados permanecem explicitamente pendentes.

## Acompanhamento

- [GitHub Actions — compilações e testes](https://github.com/Deimisfd/dg-assistente2/actions)
- [Releases — pacotes publicados](https://github.com/Deimisfd/dg-assistente2/releases)
- [Código-fonte](https://github.com/Deimisfd/dg-assistente2)

**Observação:** este cronograma é planejamento editorial e técnico. Ele não executa atualizações sozinho, não garante disponibilidade futura de provedores e não confirma que qualquer recurso esteja pronto antes da implementação e dos testes correspondentes.


## Registro de atualização — 18/12/2026 (penúltima rodada planejada de hoje)

### Escopo desta rodada
- Manter a mesma barra lateral da interface compartilhada em Android, Windows, Linux, macOS e navegador; desktop usa coluna à direita e telas estreitas usam painel deslizante à direita.
- Melhorar a identificação da conta Google no evento de autenticação para separar o cache local por e-mail e sincronizar o histórico remoto por identidade autenticada do Google no Worker.
- Garantir leitura em voz alta também para respostas de erro quando o pedido foi feito por voz.
- Adicionar botão e comando de voz/texto para abrir a página oficial de atualizações no GitHub.
- Fortalecer a ponte de compatibilidade de plugins Capacitor para runtimes com/sem `registerPlugin`.
- Aprimorar as instruções de geração e edição de imagens para composição, iluminação, consistência e preservação do que não deve ser alterado.
- Adicionar ferramenta MCP Roblox para gerar plano técnico de jogo, com arquitetura, segurança, persistência e critérios de teste.
- Corrigir os workflows Android, Windows, Linux e macOS para preservar as configurações OAuth do Google ao inserir o endpoint de IA no build.

### Limites e validação pendente
- A interface web comum é empacotada pelos workflows das plataformas; cada instalador precisa ser recompilado para receber as mudanças.
- O histórico na nuvem depende da publicação do Worker e da configuração dos Secrets necessários.
- A ponte de plugin precisa de teste no app real e no plugin que apresentou o erro; o teste de compatibilidade isolado não comprova funcionamento de todos os plugins.
- Reconhecimento e síntese de voz dependem de permissões e recursos de cada navegador/sistema; validar Android, Windows, Linux, macOS e navegadores.
- O projeto ainda não tem um provedor de geração de vídeo final ou de música/áudio não falado conectado. Roteiros e prompts não são arquivos de mídia renderizados.
- Esta rodada é marcada como penúltima atualização planejada para hoje; correções adicionais ficam para a próxima rodada após os testes.
