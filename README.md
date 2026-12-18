# DG Assistente

**DG** é um assistente pessoal com voz e inteligência artificial. Você fala (ou digita), e o DG responde em voz alta. Funciona no Android e no Windows.

## Baixar

Os arquivos são baixados direto, sem zip:

| Sistema | Arquivo |
|---|---|
| Android | [DG-Assistente.apk](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Assistente.apk) |
| Windows (instalável) | [DG-Instalador-Setup.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Instalador-Setup.exe) |\n| Windows (portátil, sem instalar) | [DG-Portatil.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Portatil.exe) |

Todas as versões ficam na página de [Releases](https://github.com/Deimisfd/dg-assistente2/releases/tag/ultima). As compilações Android e Windows agora são independentes: uma falha no APK não bloqueia o EXE, e vice-versa. Cada workflow também guarda seu artefato no GitHub Actions.

## Como usar

1. Abra o aplicativo.
   - **Android 8 ou mais novo:** abra o APK e permita instalar apps de fontes desconhecidas, se solicitado.
   - **Windows 10 ou mais novo:** execute o instalador para instalar o DG ou use a versão portátil sem instalação. Se aparecer o aviso do SmartScreen, confira a origem do arquivo antes de decidir executá-lo; o app não é assinado.
2. Na primeira abertura, o DG pergunta se você quer usá-lo como assistente padrão. Você decide, e pode mudar depois em **Ajustes → Assistente padrão**.
3. Toque no círculo e fale, ou digite o comando.

O DG **não pede chave de API**. Nenhuma chave fica guardada no app.

## Inteligência artificial (sem chave no app)

A IA responde por um serviço próprio do projeto (`server/worker.js`, um Cloudflare Worker). A chave da Anthropic fica só nesse servidor, como segredo. Se o serviço ainda não estiver configurado, o app avisa com clareza e os plugins e comandos locais continuam funcionando. O passo a passo para colocar o serviço no ar está em [`server/LEIA-ME.md`](server/LEIA-ME.md).

## Assistente padrão

- **Android:** usa o papel oficial de assistente do Android (`RoleManager`). O DG abre a tela do sistema e só vira padrão se você confirmar. Para voltar ao assistente anterior, use **Remover minha escolha** em Ajustes e escolha o outro assistente na tela que abrir. O DG nunca troca o Gemini ou outro assistente sem a sua confirmação.
- **Windows:** o sistema não oferece uma opção nativa para trocar o assistente padrão por um app de terceiros. O DG faz o que o Windows permite: abrir sozinho ao ligar o computador, abrir de qualquer programa com **Ctrl + Alt + D** e já começar a ouvir (se você marcar "Sempre usar o DG Assistente").

## Recursos

- Respostas e fala em **português do Brasil (pt-BR)** ou **inglês dos Estados Unidos (en-US)**; o modo automático acompanha o idioma da conversa.
- Seleção de vozes instaladas no próprio Android ou Windows, com opção automática. A lista mostra somente vozes do idioma/região escolhidos.
- **A voz de saída não usa API externa**: utiliza a síntese de fala (TTS) fornecida pelo próprio sistema operacional. As vozes disponíveis dependem dos pacotes instalados no aparelho.
- O reconhecimento de fala no Android usa o serviço de reconhecimento configurado no sistema; no Windows, a transcrição é processada localmente pelo Whisper após baixar o modelo pela primeira vez.
- Modo "DG": diga "DG" para chamar o assistente.
- No Windows, **Ctrl + Alt + D** abre ou esconde o DG de qualquer programa.
- No Windows, a voz é reconhecida no próprio computador (modelo Whisper). Na primeira vez ele baixa o modelo e precisa de internet.

## Compilar sozinho

As compilações são independentes e cada workflow gera somente seu pacote:

- `.github/workflows/android-apk.yml` — APK Android.
- `.github/workflows/windows-installer.yml` — instalador tradicional Windows (`.exe`).
- `.github/workflows/windows-portable.yml` — Windows portátil (`.exe`).

Execute cada fluxo separadamente em **GitHub → Actions**. Uma falha em uma plataforma não cancela as outras.

Tecnologias: Capacitor (Android), Electron (Windows), NSIS (instalador Windows), síntese de fala nativa do sistema (TTS) e Whisper local (reconhecimento no Windows).
