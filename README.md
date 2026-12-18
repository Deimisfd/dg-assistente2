# DG Assistente

**DG** é um assistente pessoal com voz e inteligência artificial. Você fala (ou digita), e o DG responde em voz alta. Funciona no Android e no Windows.

## Baixar

Os arquivos são baixados direto, sem zip:

| Sistema | Arquivo |
|---|---|
| Android | [DG-Assistente.apk](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Assistente.apk) |
| Windows (portátil, sem instalar) | [DG-Portatil.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Portatil.exe) |
| Windows (instalável) | [DG-Instalador.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Instalador.exe) |

Todas as versões ficam na página de [Releases](https://github.com/Deimisfd/dg-assistente2/releases/tag/ultima). Os arquivos são atualizados automaticamente a cada 20 dias.

## Como usar

1. Instale o app.
   - **Android:** abra o APK e permita instalar apps de fontes desconhecidas.
   - **Windows:** abra o EXE. Se aparecer o aviso do SmartScreen, clique em "Mais informações" e depois em "Executar assim mesmo". O app não é assinado.
2. Abra **Ajustes** e cole a sua chave da API da Anthropic. Ela fica guardada só no seu aparelho.
3. Toque no círculo e fale, ou digite o comando.

## Recursos

- Conversa por voz em português do Brasil.
- Respostas faladas em voz alta.
- Modo "DG": diga "DG" para chamar o assistente.
- No Windows, o DG abre sozinho quando o computador liga.
- No Windows, **Ctrl + Alt + D** abre ou esconde o DG de qualquer programa.
- No Windows, a voz é reconhecida no próprio computador (modelo Whisper). Na primeira vez ele baixa o modelo e precisa de internet.

## Compilar sozinho

O workflow `.github/workflows/build.yml` compila o APK e os EXE no GitHub Actions e publica em Releases. Para compilar na hora, abra **Actions → Compilar DG → Run workflow**.

Tecnologias: Capacitor (Android), Electron (Windows) e Whisper (transformers.js).
