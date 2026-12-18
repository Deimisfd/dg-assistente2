# DG Assistente

**DG** é um assistente pessoal com voz e recursos locais, com integração de IA disponível somente quando um serviço autorizado estiver configurado.

**Última atualização da documentação: 18 de dezembro de 2026.**

## Downloads

O projeto oferece três pacotes separados: um para Android e **duas versões para Windows**.

| Plataforma | Tipo | Download |
|---|---|---|
| Android | APK | [DG-Assistente.apk](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Assistente.apk) |
| Windows | **Instalável (instalador Setup)** | [DG-Instalador-Setup.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Instalador-Setup.exe) |
| Windows | **Portátil (sem instalação)** | [DG-Portatil.exe](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Portatil.exe) |

Acesse também a página de [Releases](https://github.com/Deimisfd/dg-assistente2/releases/tag/ultima) para consultar os arquivos publicados. Os links acima apontam para os nomes de assets esperados na release `ultima`; a disponibilidade e a atualização de cada binário devem ser confirmadas na própria página de Releases.

## Como escolher a versão do Windows

- **Instalável — instalador Setup (.exe):** executa o assistente de instalação e permite instalar o DG no computador.
- **Portátil (.exe):** executa a versão portátil sem passar por um processo tradicional de instalação.

## Como instalar e abrir

### Android

1. Baixe o APK pelo link acima.
2. Abra o arquivo no aparelho.
3. Se o Android solicitar, autorize a instalação para essa origem.
4. Abra o DG e conceda as permissões necessárias para os recursos que decidir usar.

### Windows instalável

1. Baixe `DG-Instalador-Setup.exe`.
2. Execute o instalador e siga as etapas exibidas.
3. Abra o DG pelo atalho criado, se selecionado durante a instalação.

### Windows portátil

1. Baixe `DG-Portatil.exe`.
2. Abra o executável diretamente.

Se o Windows exibir um aviso de segurança, confira a origem e a integridade do arquivo antes de decidir executá-lo.

## Voz: entrada e saída

- **Reconhecimento de fala (entrada):** transforma a fala em texto. No Android, depende do serviço de reconhecimento de fala configurado no sistema e da permissão de microfone. No Windows, o projeto utiliza reconhecimento local conforme a implementação disponível.
- **Síntese de fala (saída/TTS):** lê as respostas em voz alta usando as vozes instaladas no próprio sistema operacional; não depende de uma API externa de voz.
- Os idiomas pretendidos são português do Brasil (`pt-BR`) e inglês dos Estados Unidos (`en-US`), conforme a disponibilidade real dos serviços e pacotes de voz instalados.
- A disponibilidade de idiomas e vozes varia por aparelho e computador. Se uma voz não aparecer, verifique as configurações de fala/acessibilidade e instale os dados de voz oferecidos pelo próprio sistema.

## Inteligência artificial

A IA só funciona quando um endpoint real e autorizado estiver configurado. Enquanto isso não estiver pronto, o aplicativo deve informar:

> A IA do DG ainda não está ligada: o serviço de IA não foi configurado

Os comandos e plugins locais disponíveis podem continuar funcionando sem esse serviço. Nenhuma chave ou token deve ser colocado no código-fonte, no README ou nos artefatos públicos.

## Compilações

Os três pacotes são gerados separadamente pelos workflows:

- `.github/workflows/android-apk.yml` — APK Android.
- `.github/workflows/windows-installer.yml` — Windows instalável (instalador Setup).
- `.github/workflows/windows-portable.yml` — Windows portátil.

Cada workflow valida a existência do seu arquivo de saída e guarda o artefato no GitHub Actions. Uma compilação só deve ser considerada concluída depois que o respectivo workflow terminar com sucesso e o asset correspondente estiver visível na release.

## Histórico e versões

Android, Windows instalável e Windows portátil devem manter versionamento independente. Consulte as tags e releases do repositório para verificar o histórico e a versão efetivamente publicada de cada pacote. Não considere uma versão nova publicada apenas porque o workflow foi iniciado.

## Repositório

[Código-fonte e workflows do DG Assistente](https://github.com/Deimisfd/dg-assistente2)


## DG IA 1.1.0 — comandos de dispositivo

Esta versão inicia a camada de ações locais do DG IA:

- Comandos de voz ou texto para abrir aplicativos conhecidos e compatíveis no Windows e Android, como Spotify, WhatsApp, YouTube, Instagram, Discord e utilitários do sistema, conforme o aplicativo instalado e a plataforma.
- Pesquisa de músicas em Spotify, YouTube Music, YouTube, Apple Music e Deezer.
- O streaming abre a busca; selecionar a faixa e iniciar/continuar a reprodução permanece sob controle do serviço. Reprodução automática completa depende das APIs oficiais, autenticação e permissões de cada provedor, ainda não integradas.
- Aplicativos fora da lista suportada ainda não têm abertura universal.

### IA generativa

O código do serviço está em `server/worker.js`, mas a IA generativa só funciona depois que o Worker é publicado, a chave é cadastrada como segredo no provedor e a variável `DG_AI_ENDPOINT` é configurada no GitHub Actions. Não há chave de API embutida no app ou no repositório. Portanto, esta publicação não deve ser descrita como IA generativa conectada enquanto essa configuração não for feita.

### Verificação

As compilações do GitHub Actions validam a geração dos pacotes. Elas não substituem testes em aparelhos Android e Windows reais; a disponibilidade dos aplicativos, os links universais e o comportamento dos streamings variam conforme instalação, versão e conta.
