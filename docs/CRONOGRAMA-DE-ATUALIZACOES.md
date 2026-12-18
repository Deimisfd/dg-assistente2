# Cronograma de atualizações do DG IA — 2027 a 2037

**Repositório:** [Deimisfd/dg-assistente2](https://github.com/Deimisfd/dg-assistente2)  
**Fuso horário:** America/Sao_Paulo (Brasília)  
**Cadência:** conferência em dias úteis; manutenção completa a cada 25 dias úteis.

## Período e datas principais

| Data/período | Atividade |
|---|---|
| 25/01/2027 | Início do cronograma e âncora da contagem (dia útil 1). |
| 25/01/2027 a 31/12/2036 | Ciclos contínuos de 25 dias úteis, sem reiniciar a contagem na virada do ano. |
| 31/12/2036 | Data bloqueada: não fazer manutenção de lançamento, publicação ou liberação. |
| 01/01/2037 a 24/01/2037 | Não antecipar a liberação final. |
| **25/01/2037** | **Data prevista para a liberação final dos pacotes verificados.** |

## Como a contagem funciona

1. A contagem começa em 25/01/2027, considerado dia útil 1.
2. Contar segunda a sexta, excluindo feriados nacionais brasileiros e datas bloqueadas pelo usuário.
3. A cada 25 dias úteis, executar uma manutenção completa. Após a manutenção, iniciar o próximo ciclo no dia útil permitido seguinte.
4. A contagem é contínua entre anos; não reiniciar em janeiro.
5. Se um marco cair em feriado ou data bloqueada, transferir a manutenção para o próximo dia útil permitido.
6. Os dias de conferência fora dos marcos servem apenas para verificar a contagem; não autorizam alterações, builds ou publicações.
7. Não executar manutenção em 31 de dezembro nem em 1º de janeiro.

**Importante:** este documento registra a regra de recorrência. As datas exatas de cada marco podem ser deslocadas por feriados nacionais e bloqueios; portanto, não devem ser interpretadas como uma lista fixa de datas de publicação.

## Aperfeiçoamento antecipado — 18/12/2026

Foi iniciada uma primeira etapa da integração com o Google Maps: pesquisa de locais por link, busca de lugares próximos usando a localização do dispositivo após solicitação explícita de permissão e abertura de rotas com origem atual quando autorizada. A localização é usada para montar o link e não é gravada pelo recurso no histórico do DG. Esta etapa abre o Google Maps; não equivale a uma integração Google Places/API, não fornece resultados estruturados dentro do chat e ainda precisa de testes em Android, Windows, Linux e macOS. O aperfeiçoamento continuará dentro do cronograma até 25/01/2037.

## Aperfeiçoamento contínuo de localização e Google Maps — até 25/01/2037

A primeira etapa foi antecipada para 18/12/2026. Nos ciclos de manutenção até 25/01/2037, revisar e melhorar progressivamente:

- Pesquisa de locais e abertura de resultados/rotas no Google Maps.
- Solicitação de permissão de localização no momento em que o recurso for usado; oferecer pesquisa manual se a permissão for negada ou indisponível.
- Exibição clara da origem da localização e opção para interromper o uso; não coletar nem armazenar localização em segundo plano.
- Integração estruturada com Google Places/Maps Platform somente se houver credenciais e configuração válidas, com chaves restritas e mantidas no servidor quando aplicável; nunca embutir segredos no aplicativo ou no repositório.
- Tratamento de erros, limites de uso, custos e indisponibilidade dos serviços do Google, com alternativa por links públicos do Maps.
- Testes de permissão, precisão, privacidade e abertura de rotas em cada plataforma suportada. Não afirmar que há resultados internos do Google Places sem integração e testes reais.
- Documentar quais funções estão implementadas, quais dependem de configuração externa e quais foram verificadas em Android, Windows, Linux e macOS.

A data de 25/01/2037 é o limite solicitado para esse aperfeiçoamento contínuo; a liberação final nessa data continua condicionada à compilação e verificação dos pacotes.

## Escopo das manutenções

Em cada marco, revisar e aperfeiçoar, conforme viabilidade e testes:

- Conversação com IA, contexto e indicação clara quando o serviço estiver desconectado.
- Reconhecimento de voz e síntese de fala (TTS), incluindo pt-BR e en-US quando disponíveis.
- Conversa por voz, controles de microfone e fala, acessibilidade e estabilidade.
- Compartilhamento de tela iniciado somente com consentimento explícito, indicador visível e controle para encerrar.
- Análise visual apenas quando o modelo/endpoint realmente aceitar imagens e o fluxo completo for testado.
- Geração de imagens por IA com validação de entrada, limites e salvaguardas no servidor.
- Plugins, prompts, criação de jogos/aplicativos e comandos locais permitidos.
- Segurança, privacidade, desempenho, consumo de memória/bateria, compatibilidade e documentação.
- Testes automatizados e testes por plataforma, registrando o que foi realmente testado e o que permanece pendente.

Não remover funcionalidades existentes sem justificativa e revisão. Ações destrutivas ou sensíveis exigem confirmação explícita. Não incluir tokens, senhas ou chaves no repositório, nos pacotes ou nos logs.

## Pacotes a verificar

1. Android — APK.
2. Windows — instalador Setup EXE.
3. Windows — portátil EXE.
4. Linux/Ubuntu — DEB.
5. Linux/Ubuntu — AppImage.
6. macOS — pacotes compatíveis com Intel e Apple Silicon, quando os workflows e testes estiverem disponíveis.

Publicar somente artefatos compilados com sucesso e verificados. Um workflow iniciado ou um link de Release existente não comprova que o pacote atual está funcional. Se um build falhar ou não puder ser testado, informar a pendência e não apresentar o pacote como concluído.

## Limite de desenvolvimento e liberação final

- O período de aperfeiçoamentos termina em **31/12/2036**. Não planejar novas funcionalidades após essa data.
- **Não lançar, publicar nem liberar a versão final em 31/12/2036.**
- A liberação final está prevista para **25/01/2037**, conforme a data confirmada pelo proprietário do projeto.
- Em 25/01/2037, liberar somente os pacotes efetivamente compilados e verificados. Se algum pacote não estiver pronto, informar a pendência em vez de publicar um arquivo incompleto.
- A data de liberação foi mantida em 25/01/2037 mesmo sendo domingo, conforme solicitação explícita do proprietário.

## Acompanhamento

- [Workflows e resultados de compilação (GitHub Actions)](https://github.com/Deimisfd/dg-assistente2/actions)
- [Releases e downloads](https://github.com/Deimisfd/dg-assistente2/releases)
- [Código-fonte](https://github.com/Deimisfd/dg-assistente2)

Este cronograma descreve o planejamento. Ele não comprova, por si só, que builds futuros serão executados automaticamente, que a Cloudflare estará implantada ou que integrações externas estarão conectadas. Cada resultado deverá ser confirmado no respectivo ambiente.
