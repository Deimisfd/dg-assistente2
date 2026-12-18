# DG Assistente — Android e Windows portátil

Este projeto está configurado para gerar **somente dois aplicativos**:

- `app-debug.apk` — Android
- `DG-Portatil.exe` — Windows portátil (sem instalador tradicional)

## Compilar pelo GitHub

1. Envie todo o conteúdo desta pasta para o repositório GitHub `dg-assistente1`, mantendo a pasta oculta `.github`.
2. Abra a aba **Actions**.
3. Selecione **Compilar DG** e clique em **Run workflow** (ou aguarde a compilação automática após enviar os arquivos).
4. Quando terminar, abra a execução e baixe:
   - `DG-Assistente-Android-APK`
   - `DG-Assistente-Windows-Portatil`

Cada item é um pacote de download do GitHub Actions que contém o aplicativo compilado.

**Observação:** este ZIP contém o código-fonte e a configuração de compilação, não os binários APK/EXE já compilados. Os dois arquivos reais só estarão disponíveis depois que o workflow terminar com sucesso.
