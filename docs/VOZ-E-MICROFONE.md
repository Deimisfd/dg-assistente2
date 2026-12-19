# Microfone e pedidos por voz — DG IA

**Escopo:** documentação do fluxo de entrada por voz e da seleção de vozes de resposta. As alterações de código corrigem o módulo de integração, melhoram o diagnóstico de acesso ao microfone e ampliam a lista de vozes selecionáveis. Isso não comprova funcionamento em todos os dispositivos.

## Objetivo

Permitir que a pessoa faça pedidos falando com a DG IA, sem precisar digitar cada pergunta. O botão do microfone inicia a captura de voz; quando a fala é reconhecida, o texto transcrito é encaminhado ao mesmo fluxo de conversa usado pelas mensagens digitadas. A resposta pode ser lida em voz alta se a opção de fala estiver ativada.

A transcrição é uma etapa técnica interna: o usuário fala, a DG IA reconhece as palavras e envia o pedido à IA configurada. Isso não significa que o modelo conversacional esteja recebendo áudio bruto ou entendendo áudio diretamente.

## Seleção manual e voz automática em cada aparelho

Em Ajustes > Voz, a lista pode mostrar vozes brasileiras, todas as vozes instaladas ou somente vozes de outros idiomas. A escolha manual é salva localmente e aplicada às respostas faladas enquanto aquela voz continuar disponível no dispositivo. A opção automática continua disponível.

O código cliente usa a API de síntese de fala do navegador/sistema (`speechSynthesis`). No modo automático, ele procura primeiro uma voz no idioma da resposta, depois uma voz do mesmo idioma-base e, se necessário, qualquer voz instalada; se a lista estiver vazia, solicita a voz padrão do próprio sistema. Assim, cada instalação pode usar a voz que aquele aparelho disponibiliza, sem depender do nome de uma voz específica.

**Limite importante:** não existe uma voz instalada universalmente por esta alteração. As vozes disponíveis variam por Android, Windows, macOS, Linux e navegador. Se o dispositivo não tiver mecanismo de síntese de fala ou voz habilitada, a resposta falada pode não funcionar até que uma voz seja instalada/ativada nas configurações do sistema. A alteração não baixa nem instala pacotes de voz, e precisa ser validada em cada dispositivo.

## Correção e diagnóstico do microfone

Foi corrigida uma sequência de quebras de linha escapadas incorretamente no início de `www/shim.js`, que tornava o arquivo JavaScript sintaticamente inválido e podia impedir o carregamento dos recursos de ditado. O fallback de gravação agora também distingue ausência de microfone, dispositivo ocupado, contexto inseguro e permissão negada; se a preparação da captura falhar, as faixas de áudio são liberadas.

## Caminhos de reconhecimento previstos no código atual

O arquivo `www/shim.js` seleciona o mecanismo conforme o ambiente:

| Ambiente | Caminho previsto | Observações |
|---|---|---|
| Android empacotado com Capacitor | Plugin nativo `SpeechRecognition`; Whisper como alternativa | Exige permissão de reconhecimento de fala/microfone. A disponibilidade depende do plugin e dos serviços do aparelho. |
| Windows no Electron | Captura com `getUserMedia` e `MediaRecorder`, seguida de transcrição Whisper em WASM | O modelo é baixado na primeira utilização; o código escolhe `whisper-tiny` em aparelhos identificados como de poucos recursos e `whisper-base` nos demais. |
| Navegador com Web Speech API | `SpeechRecognition` ou `webkitSpeechRecognition` | A disponibilidade varia conforme navegador, sistema e idioma. O processamento pode depender do serviço de reconhecimento do navegador. |
| Navegador moderno sem Web Speech API | Captura de áudio e transcrição Whisper, se `getUserMedia` e `MediaRecorder` estiverem disponíveis | Requer contexto seguro (HTTPS ou origem local permitida), permissão do microfone, internet para baixar o modelo na primeira vez e memória suficiente. |

**Importante:** o código contém caminhos para diferentes ambientes, mas não há neste documento evidência de testes físicos concluídos em todas as versões de Windows, macOS, Linux, Android e navegadores. Não se deve anunciar compatibilidade universal antes de validar cada pacote e dispositivo. Em particular, o caminho Electron/Whisper está comentado no código como Windows; outros sistemas desktop precisam de teste real.

## Como usar

1. Abra a DG IA em um ambiente compatível.
2. Selecione o botão/ícone do microfone.
3. Quando o sistema perguntar, permita o acesso ao microfone.
4. Aguarde o indicador de escuta e fale o pedido em português brasileiro ou inglês, conforme o idioma selecionado.
5. Aguarde o fim da captura e da transcrição. O texto reconhecido deve entrar no fluxo normal de conversa.
6. A DG IA processa o pedido se o serviço de IA estiver configurado e disponível. A fala da resposta depende da opção de leitura em voz alta e das vozes instaladas no sistema.

A caixa de texto continua disponível como alternativa. O recurso de voz não exige que a pessoa digite o pedido, mas a transcrição é convertida em texto antes de seguir para o serviço conversacional.

## Permissões e requisitos

- Autorize o microfone nas permissões do sistema e do navegador/aplicativo.
- Em navegadores, use HTTPS ou uma origem local considerada segura pelo navegador.
- Verifique se o microfone correto está selecionado e se não está sendo bloqueado por outro aplicativo.
- Para o fallback Whisper, mantenha conexão com a internet durante o primeiro download do modelo. O código atual baixa o pacote do modelo a partir de um CDN.
- Verifique espaço livre, memória e suporte a WebAssembly/MediaRecorder.
- Se o usuário negar a permissão, a captura não deve começar; a pessoa pode alterar a permissão nas configurações do sistema.
- O aplicativo deve indicar claramente quando está ouvindo e permitir interromper a captura.

## Idioma

O código atual oferece seleção de português brasileiro (`pt-BR`) e inglês dos Estados Unidos (`en-US`) para reconhecimento. A qualidade depende do mecanismo de reconhecimento, do microfone, do ruído ambiente e do idioma instalado/suportado.

## Privacidade

O caminho Whisper captura áudio para transcrevê-lo no dispositivo depois de obter o modelo. O caminho Web Speech API pode usar serviços do navegador; seu tratamento de áudio depende do navegador e de suas configurações. Antes de disponibilizar o recurso, a interface deve informar qual mecanismo está ativo e não prometer processamento local quando o navegador estiver usando reconhecimento remoto.

Não grave nem envie áudio sem ação explícita da pessoa. Pare a captura ao concluir ou cancelar, libere as faixas do microfone e não registre conteúdo de voz em logs. Não solicite nem armazene senhas, tokens ou chaves de API por voz.

## Diagnóstico

Se o microfone não iniciar:

1. Confira a permissão de microfone do aplicativo/navegador no sistema.
2. Confira se o dispositivo de entrada correto está selecionado e funcionando.
3. Recarregue a DG IA depois de conceder a permissão.
4. Em navegador, confirme HTTPS e suporte a `SpeechRecognition`, `getUserMedia` e `MediaRecorder`.
5. No fallback Whisper, confira a conexão usada para baixar o modelo e tente novamente se o download falhar.
6. Se o reconhecimento iniciar, mas não produzir texto, teste em ambiente silencioso e confira o idioma configurado.
7. Registre plataforma, versão, navegador e mensagem de erro, sem anexar gravações ou dados pessoais.

## Matriz mínima de validação antes de declarar suporte

- [ ] Android 8.0 (API 26) e versões posteriores: permissão, início, transcrição e cancelamento.
- [ ] Windows instalável e portátil: microfone, download inicial do Whisper, transcrição e liberação do microfone.
- [ ] macOS Intel e Apple Silicon: validar separadamente no hardware correspondente.
- [ ] Linux/Ubuntu: validar AppImage e DEB em ambiente real.
- [ ] Navegadores suportados: validar Web Speech API e fallback Whisper separadamente.
- [ ] Português brasileiro e inglês: validar ambos os idiomas.
- [ ] Negação de permissão, ausência de microfone, falha de rede e cancelamento.
- [ ] Confirmar que o pedido transcrito chega à conversa e que a resposta falada respeita a configuração de voz.
- [ ] Confirmar que a lista de vozes carrega, permite selecionar uma voz manualmente e mantém a escolha após reiniciar o aplicativo.

**Estado documentado:** há implementações de reconhecimento nativo, Web Speech API e fallback Whisper no código cliente. A documentação não afirma que todos os caminhos estejam funcionando em todas as plataformas. Marque cada item da matriz somente após executar e registrar o teste correspondente.


## Atualização: fallback do microfone e vozes de provedores

O reconhecimento Web Speech agora é envolvido pelo fallback Whisper: se a inicialização falhar, o app tenta capturar o microfone com `getUserMedia` e `MediaRecorder` e transcrever localmente com Transformers.js/Whisper. O caminho nativo solicita permissões quando o plugin oferece `requestPermissions()`. A sensibilidade de detecção de fala foi reduzida e o idioma pode ser pt-BR ou en-US. Isso ainda exige origem segura (HTTPS ou app nativo com permissões), navegador que exponha `getUserMedia`/MediaRecorder e memória/conexão para baixar o modelo. Não há como corrigir uma permissão negada pelo usuário ou uma configuração nativa ausente apenas com JavaScript.

## Vozes na nuvem selecionáveis

Em Ajustes > Voz, escolha Cloudflare/Grok, OpenAI TTS ou Gemini TTS e, em seguida, uma voz do provedor. O Worker usa os secrets já previstos `OPENAI_API_KEY` e `GEMINI_API_KEY`; o Cloudflare usa o binding `AI`. Nenhuma chave deve ser colocada no app ou no Git. A voz gerada é áudio sintético do serviço/API, não é a voz interna exata do aplicativo ChatGPT nem uma cópia de uma pessoa.

- Cloudflare: `xai/grok-tts`, vozes Ara, Eve, Rex, Sal e Leo.
- OpenAI: Speech API com vozes oficiais listadas pela documentação. Atenção: a documentação consultada informa que `gpt-4o-mini-tts` está depreciado e tem encerramento programado para 6 de janeiro de 2027; a integração é temporária e precisa migrar antes dessa data.
- Gemini: `gemini-3.8-flash-tts`, com vozes prebuilt incluídas no seletor. Exige chave Gemini habilitada para esse modelo.

A disponibilidade, cota e cobrança dependem das contas e dos provedores. Nenhuma chamada real de geração foi executada nesta atualização.


## Leitura obrigatória após pedidos ditados

Quando o microfone entrega uma transcrição final, o aplicativo ativa temporariamente a preferência de fala para aquela resposta. Isso vale para a resposta normal e para mensagens de erro geradas pelo fluxo principal. A opção configurada em Ajustes continua sendo a preferência para mensagens digitadas. No modo de chamada por palavra de ativação, a resposta falada depende de a frase reconhecida conter o comando ou de o modo de escuta retomar corretamente após a confirmação.

A ativação da fala não garante que o sistema tenha uma voz instalada ou que o navegador permita reprodução automática. Se a fala não começar, verifique a permissão de áudio, a lista de vozes do sistema e a disponibilidade de `speechSynthesis`; se o endpoint remoto estiver configurado, confira também o Worker e os secrets de TTS.
