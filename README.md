# DG IA

**DG IA** é um assistente pessoal multiplataforma para conversa, voz local, comandos permitidos, prompts e plugins. Também oferece suporte à criação assistida de scripts para jogos e aplicativos.

**Versão da documentação:** 18 de dezembro de 2026.

## Downloads e builds

Os pacotes só devem ser considerados disponíveis quando a compilação terminar com sucesso e o arquivo estiver publicado em Releases.

| Plataforma | Pacote / destino | Observação |
|---|---|---|
| Android | APK, Android 8.0+ (API 26+) | A compilação define API mínima 28. |
| Windows | Instalador e portátil, Windows 10+ (Electron 33; Windows 8/8.1 não suportados) | O Electron atual não promete suporte ao Windows 8/8.1. |
| macOS | DMG e ZIP | Workflow para iMac e MacBook; validar em dispositivo Apple antes de distribuir. |
| Linux / Ubuntu | AppImage e Debian x64 | Verifique os artefatos publicados na release. |

**Repositório:** https://github.com/Deimisfd/dg-assistente2

## Instalação

### Android
1. Baixe o APK da página [Releases](https://github.com/Deimisfd/dg-assistente2/releases).
2. Abra o arquivo e permita a instalação para essa origem, se o Android solicitar.
3. Conceda acesso ao microfone apenas se quiser usar voz.

### Windows
- Instalável: execute `DG-Instalador-Setup.exe`.
- Portátil: execute `DG-Portatil.exe`.

### macOS (iMac e MacBook)
Baixe o DMG ou ZIP produzido pelo workflow macOS. O workflow gera pacotes para Intel e Apple Silicon; assinatura e notarização precisam ser configuradas antes da distribuição pública. O primeiro build deve ser validado em um Mac real.

### Ubuntu / Debian
Para pacote Debian:
```bash
sudo apt install ./DG-IA-1.3.0-linux-x64.deb
```

Para AppImage:
```bash
chmod +x DG-IA-1.3.0-linux-x64.AppImage
./DG-IA-1.2.0-linux-x64.AppImage
```

## Recursos existentes

- Conversa por texto e voz usando recursos disponíveis no aparelho.
- Vozes e reconhecimento locais; o texto de fala não deve ser enviado a uma API externa de voz.
- Prompts locais que podem ser criados, salvos e reutilizados.
- Plugins personalizados e integrações externas opcionais.
- Abertura de alguns aplicativos e pesquisas em serviços compatíveis.
- Integração com serviço de IA somente quando o endpoint estiver configurado e testado.

## Jogos e aplicativos

A DG IA pode auxiliar na criação de jogos e aplicativos, gerando scripts, estruturas, explicações e correções. Consulte:
- [Criação de jogos e aplicativos](docs/CRIACAO-DE-JOGOS.md)
- [Exemplo Roblox Studio / Luau](examples/roblox/Checkpoint.server.lua)
- [Catálogo e contrato de plugins](plugins/README.md)

Roblox usa Luau no Roblox Studio. Godot, Unity, Unreal, jogos web e projetos Python exigem ferramentas próprias. Gerar um script não significa que o jogo esteja compilado, publicado ou testado.

## Plataformas e integrações

Consulte [Plataformas e integrações](docs/PLATAFORMAS-E-INTEGRACOES.md) para requisitos, provedores de IA, GitHub, integrações de produtividade, segurança e configuração.

A lista de fornecedores é um catálogo de integrações possíveis. Cada fornecedor exige um adaptador real, permissões e, em alguns casos, conta ou credenciais. Nenhum plugin é considerado conectado apenas por estar documentado.

## Workflows de compilação

- `.github/workflows/android-apk.yml`: APK Android.
- `.github/workflows/windows-installer.yml`: instalador Windows.
- `.github/workflows/windows-portable.yml`: Windows portátil.
- `.github/workflows/linux-packages.yml`: Linux / Ubuntu.
- `.github/workflows/macos-build.yml`: macOS para iMac e MacBook.

Consulte a aba **Actions** para ver o resultado de cada build. Um workflow configurado não garante que a compilação já tenha passado.

## Segurança

- Nunca publique tokens, senhas ou chaves de API em arquivos do projeto.
- Use GitHub Actions Secrets, variáveis de ambiente ou o cofre seguro do serviço.
- Peça confirmação antes de excluir arquivos, desinstalar aplicativos, publicar conteúdo ou alterar repositórios.
- Não execute plugins desconhecidos: código de terceiros pode acessar dados e recursos do aparelho.
- Não declare uma integração funcional sem teste real.

## Histórico e limpeza

O histórico Git e os arquivos atuais são coisas diferentes. Remover arquivos obsoletos da versão atual não apaga os commits anteriores. O histórico de commits será preservado para recuperação. A limpeza da versão atual remove apenas arquivos obsoletos identificados, sem apagar o histórico. O objetivo de memória é ficar abaixo de 1 GB em uso leve, sujeito a validação prática e sem garantia universal.
