# DG Assistente — Android e Windows (portátil e instalável)

Este projeto gera **três aplicativos**:

| Arquivo | Para quê |
|---|---|
| `app-debug.apk` | Android |
| `DG-Portatil.exe` | Windows portátil (abre direto, sem instalar) |
| `DG-Instalador.exe` | Windows instalável (instala, cria atalhos na área de trabalho e no menu Iniciar) |

## Compilar pelo GitHub

1. Envie todo o conteúdo desta pasta para o repositório GitHub `dg-assistente1`, mantendo a pasta oculta `.github`.
2. Abra a aba **Actions**.
3. Selecione **Compilar DG** e clique em **Run workflow** (ou aguarde a compilação automática após enviar os arquivos).
4. Quando terminar, abra a execução e baixe:
   - `DG-Assistente-Android-APK`
   - `DG-Assistente-Windows-Portatil`
   - `DG-Assistente-Windows-Instalador`

Cada item é um pacote de download do GitHub Actions (um .zip) que contém o aplicativo compilado.

## Instalar

- **Android:** copie o `app-debug.apk` para o celular, abra e permita "instalar apps desconhecidos". Dê permissão ao microfone.
- **Windows portátil:** execute `DG-Portatil.exe`. Nada é instalado.
- **Windows instalável:** execute `DG-Instalador.exe` e siga o assistente. O Windows pode mostrar o aviso do SmartScreen porque o app não é assinado: clique em "Mais informações" e "Executar assim mesmo".

## Uso

- Em **Ajustes**, cole sua chave da API da Anthropic para ligar a IA.
- No Windows, **Ctrl + Alt + D** abre ou esconde o DG de qualquer programa.
- Na primeira vez que usar a voz no Windows, o app baixa o modelo de voz (precisa de internet).

**Observação:** este ZIP contém o código-fonte e a configuração de compilação, não os binários já compilados. Os arquivos reais só existem depois que o workflow terminar com sucesso.
