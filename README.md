# DG Assistente

**DG** é um assistente pessoal com voz e inteligência artificial. Você fala (ou digita), e o DG responde em voz alta. Funciona no Android e no Windows.

## Baixar

Os arquivos são baixados direto, sem zip:

| Sistema | Arquivo |
|---|---|
| Android | [DG-Assistente.apk](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Assistente.apk) |
| Windows (portátil, sem instalar) | [DG-Portatil.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Portatil.exe) |

Todas as versões ficam na página de [Releases](https://github.com/Deimisfd/dg-assistente2/releases/tag/ultima). O workflow verifica diariamente se a versão publicada tem pelo menos 25 dias; também é possível iniciar uma compilação manual em Actions.

## Como usar

1. Abra o aplicativo.
   - **Android 8 ou mais novo:** abra o APK e permita instalar apps de fontes desconhecidas, se solicitado.
   - **Windows 10 ou mais novo:** execute o EXE portátil. Não é necessário instalar. Se aparecer o aviso do SmartScreen, confira a origem do arquivo antes de decidir executá-lo; o app não é assinado.
2. Na primeira abertura, o DG pergunta se você quer usá-lo como assistente padrão. Você decide, e pode mudar depois em **Ajustes → Assistente padrão**.
3. Toque no círculo e fale, ou digite o comando.

O DG **não pede chave de API**. Nenhuma chave fica guardada no app.

## Inteligência artificial (sem chave no app)

A IA responde por um serviço próprio do projeto (`server/worker.js`, um Cloudflare Worker). A chave da Anthropic fica só nesse servidor, como segredo. Se o serviço ainda não estiver configurado, o app avisa com clareza e os plugins e comandos locais continuam funcionando. O passo a passo para colocar o serviço no ar está em [`server/LEIA-ME.md`](server/LEIA-ME.md).

## Assistente padrão

- **Android:** usa o papel oficial de assistente do Android (`RoleManager`). O DG abre a tela do sistema e só vira padrão se você confirmar. Para voltar ao assistente anterior, use **Remover minha escolha** em Ajustes e escolha o outro assistente na tela que abrir. O DG nunca troca o Gemini ou outro assistente sem a sua confirmação.
- **Windows:** o sistema não oferece uma opção nativa para trocar o assistente padrão por um app de terceiros. O DG faz o que o Windows permite: abrir sozinho ao ligar o computador, abrir de qualquer programa com **Ctrl + Alt + D** e já começar a ouvir (se você marcar "Sempre usar o DG Assistente").

## Recursos

- Conversa por voz em português brasileiro e inglês dos Estados Unidos (selecione o idioma em Ajustes; no modo automático, a fala de saída acompanha o idioma detectado na resposta).
- Seleção entre as vozes disponíveis no próprio aparelho; a quantidade e os nomes variam conforme Android/Windows e as vozes instaladas.
- Respostas faladas em voz alta.
- Modo "DG": diga "DG" para chamar o assistente.
- No Windows, **Ctrl + Alt + D** abre ou esconde o DG de qualquer programa.
- No Windows, a voz é reconhecida no próprio computador (modelo Whisper). Na primeira vez ele baixa o modelo e precisa de internet.

## Compilar sozinho

O workflow `.github/workflows/build.yml` compila o APK Android e o EXE portátil para Windows no GitHub Actions e publica somente esses dois arquivos em Releases. Para compilar na hora, abra **Actions → Compilar DG → Run workflow**.

Tecnologias: Capacitor (Android), Electron (Windows) e Whisper (transformers.js).
