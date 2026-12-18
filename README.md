# DG IA

**DG IA** é um sistema pessoal de inteligência artificial para Android, Windows e Linux/Ubuntu. Inclui conversa por voz e texto, comandos locais, biblioteca de prompts e plugins.

**Versão do projeto:** 1.2.0  
**Última revisão da documentação:** 18 de dezembro de 2026.

## Downloads

A release `ultima` mantém os pacotes mais recentes. Consulte também as versões anteriores na página de Releases.

| Plataforma | Pacote | Download |
|---|---|---|
| Android | APK | [DG-IA-1.2.0.apk](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.2.0.apk) |
| Windows | Instalador Setup | [DG-Instalador-Setup.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Instalador-Setup.exe) |
| Windows | Portátil | [DG-Portatil.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Portatil.exe) |
| Linux/Ubuntu | Debian 64-bit | [DG-IA-1.2.0-linux-x64.deb](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.2.0-linux-x64.deb) |
| Linux | AppImage 64-bit | [DG-IA-1.2.0-linux-x64.AppImage](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.2.0-linux-x64.AppImage) |

Os pacotes Linux serão disponibilizados após a primeira compilação Linux bem-sucedida. Confirme a presença dos arquivos na página de Releases antes de instalar.

## Instalação

### Android
1. Baixe o APK.
2. Abra o arquivo e autorize a instalação para essa origem, se solicitado.
3. Conceda acesso ao microfone somente se desejar usar comandos por voz.

### Windows
- **Instalável:** baixe e execute `DG-Instalador-Setup.exe`.
- **Portátil:** baixe e execute `DG-Portatil.exe`.

### Ubuntu e distribuições baseadas em Debian

Baixe o pacote `.deb` e, no terminal, execute na pasta onde ele foi salvo:

```bash
sudo apt install ./DG-IA-1.2.0-linux-x64.deb
```

Para abrir pelo terminal:

```bash
dg-ia
```

Também existe um script auxiliar no repositório:

```bash
bash scripts/install-ubuntu.sh ./DG-IA-1.2.0-linux-x64.deb
```

Para AppImage:

```bash
chmod +x DG-IA-1.2.0-linux-x64.AppImage
./DG-IA-1.2.0-linux-x64.AppImage
```

O pacote `.deb` é a opção recomendada no Ubuntu. O AppImage pode exigir suporte FUSE instalado no sistema.

Para remover o pacote instalado via APT, use `sudo apt remove dg-ia` ou execute `bash scripts/uninstall-ubuntu.sh` e confirme a operação.

## Recursos do DG IA

- Conversa por texto e voz, conforme o serviço de reconhecimento e as vozes instaladas no sistema.
- Abertura de aplicativos compatíveis por integrações específicas de cada sistema. No Linux, calculadora GNOME, editor de texto, gerenciador de arquivos e terminal dependem de estarem instalados.
- Pesquisa de músicas em Spotify, YouTube Music, YouTube, Apple Music e Deezer. A busca abre o serviço; a escolha da faixa e a reprodução permanecem sob controle do usuário.
- Biblioteca de prompts: criar, salvar, editar, aplicar e reutilizar instruções personalizadas localmente.
- Plugins locais: ativar e desativar funções, criar plugins personalizados e usar exemplos.
- Criação de roteiros para YouTube, Shorts, Reels e TikTok quando o serviço de IA estiver conectado.
- Ajustes de personalidade, idioma, voz e velocidade.

### Prompts e plugins

A biblioteca de prompts fica na aba **Prompts**. Os itens salvos ficam no armazenamento local do aplicativo e não são sincronizados automaticamente entre aparelhos.

A aba **Plugins** inclui funções internas e permite adicionar código personalizado. Instale somente plugins de fontes confiáveis: scripts personalizados executam código no contexto do aplicativo e podem acessar recursos disponíveis à página. Ações locais do sistema devem passar pelas integrações explícitas e permitidas da DG IA.

## Serviço de inteligência artificial

O aplicativo só oferece respostas generativas quando um endpoint real está configurado. O serviço Cloudflare Worker fica em `server/worker.js`; instruções em `server/LEIA-ME.md`. A chave do provedor deve ficar somente como segredo do serviço, nunca no código, APK, EXE ou repositório.

Sem endpoint ativo, comandos locais, prompts salvos e plugins locais continuam disponíveis, mas a geração de respostas e roteiros por IA não funciona. Não declare a IA conectada sem teste de ponta a ponta.

## Compilações

- `.github/workflows/android-apk.yml`: APK Android.
- `.github/workflows/windows-installer.yml`: instalador Windows.
- `.github/workflows/windows-portable.yml`: Windows portátil.
- `.github/workflows/linux-packages.yml`: AppImage e pacote Debian.

Os workflows usam um grupo de publicação compartilhado para evitar que diferentes plataformas sobrescrevam a release ao mesmo tempo. Uma compilação só é considerada concluída quando o workflow termina com sucesso e os assets aparecem na release.

## Manutenção e histórico

As versões anteriores e os commits permanecem no histórico do Git. A release `ultima` contém os pacotes atuais; releases versionadas preservam o histórico. Arquivos duplicados ou obsoletos do código ativo podem ser removidos, mas o histórico de commits não deve ser apagado.

## Nome do repositório

O nome de exibição do produto é **DG IA**. O endereço do repositório ainda usa o nome antigo: [Deimisfd/dg-assistente2](https://github.com/Deimisfd/dg-assistente2). O nome de repositório recomendado é `DG-IA`, pois o GitHub não aceita espaços em nomes de repositório.
