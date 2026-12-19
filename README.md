# DG IA

**DG IA** é um assistente pessoal multiplataforma para conversa, voz local, comandos permitidos, prompts e plugins. Também oferece suporte à criação assistida de scripts para jogos e aplicativos. **Suporte:** [fale pelo WhatsApp Business](https://wa.me/5541995040923).

**Versão do aplicativo:** 1.3.1 (definida em `package.json`).  
**Versão da documentação:** 19 de dezembro de 2026.

> **STATUS DO PROJETO — EM DESENVOLVIMENTO / IN DEVELOPMENT**  
> O DG IA ainda está em desenvolvimento. Algumas funções podem estar incompletas, instáveis, indisponíveis ou apresentar erros; a experiência ainda não corresponde necessariamente ao que as pessoas esperam de uma versão final. Downloads e presença no GitHub não significam que todos os recursos estejam prontos, testados ou garantidos. Use com essa limitação em mente.  
> **PROJECT STATUS — UNDER DEVELOPMENT:** DG IA is still being developed. Some features may be incomplete, unstable, unavailable, or contain errors; the experience may not yet meet users' expectations for a finished product. A GitHub listing or download does not mean every feature is ready, tested, or guaranteed.


## Autenticação, tokens e verificação em duas etapas — revisão 19/12/2026

### Objetivo de segurança
A meta do projeto é que **100% dos fluxos de autenticação** exijam validação de identidade e verificação em duas etapas (2FA), sem liberar funções por uma rota alternativa que ignore esses controles. Isso é uma meta de implementação e teste, não um percentual já comprovado.

### Como funcionam os provedores de IA
- **Cloudflare Workers AI é o provedor padrão do aplicativo** após a alteração registrada no commit `976f1fb`. O backend utiliza o binding `AI` definido em `server/wrangler.toml`; o modelo padrão de chat está definido no Worker.
- OpenAI e Google Gemini continuam como provedores alternativos no código e dependem das respectivas chaves configuradas como secrets no Worker. A disponibilidade efetiva de cada provedor depende da configuração e dos limites da conta.
- As credenciais dos provedores são administradas no servidor e não devem ser incluídas no aplicativo, no repositório público ou compartilhadas por chat.
- O login Google da conta DG IA é separado do provedor de IA. Ele valida a identidade Google e usa TOTP para 2FA; não é a chave Gemini nem uma autenticação Google para cada chamada de IA.
- Não confundir o token de sessão DG IA, o Google OAuth Client ID, o ID token emitido pelo Google e as chaves de API dos provedores. Cada credencial tem finalidade própria.
- **Atenção ao estado de implantação:** a alteração do provedor padrão no código não comprova que o Worker esteja implantado nem que o login Google esteja operacional. Isso só pode ser confirmado após configurar os secrets necessários e obter sucesso nos testes `/health` e `/auth/config` do Worker.

### Tokens e prazo de sete dias
O objetivo solicitado é revalidar/renovar a autorização individual em ciclos de até **sete dias**. Para isso, a arquitetura deverá usar sessões de acesso de curta duração e um mecanismo seguro de renovação, com rotação e revogação no servidor. Não se deve simplesmente prolongar indefinidamente um token de acesso nem compartilhar o mesmo token entre usuários.

**Estado verificado no código consultado em 19/12/2026:** o Worker emite atualmente um token de sessão DG IA com validade de **12 horas (43.200 segundos)** após a validação do login Google e do código TOTP. O fluxo ainda não possui renovação de sessão de sete dias nem autenticação OAuth individual com OpenAI. Portanto, o prazo de sete dias é uma especificação pendente, não uma função já ativa.

### 2FA e proteção contra abuso
O código atual oferece configuração e validação TOTP para o login Google. Os limitadores de tentativas por IP e por conta são controles adicionais; não substituem 2FA. Para atingir a meta de 100%, será necessário revisar e testar todos os caminhos de entrada, renovação, troca de provedor, recuperação de conta e acesso às funções protegidas, garantindo que nenhum deles contorne a autenticação.

**Estado do deploy em 19/12/2026:** o workflow Cloudflare falhou na validação porque os secrets de implantação e autenticação necessários não estavam disponíveis no ambiente do GitHub Actions. Assim, o código versionado não comprova que os controles estejam ativos no servidor. O responsável deve configurar os secrets diretamente nas configurações do repositório/Cloudflare, sem compartilhá-los por chat. Não publique tokens, chaves de API, códigos TOTP ou segredos de recuperação.

Consulte [Política de Privacidade](docs/PRIVACIDADE-E-LGPD.md), [Plataformas e integrações](docs/PLATAFORMAS-E-INTEGRACOES.md) e [cronograma](docs/CRONOGRAMA-DE-ATUALIZACOES.md).
## Localização geográfica aproximada e fuso horário

Depois da autenticação Google, o aplicativo pode apresentar a cidade, a região e o país aproximados inferidos pela conexão de rede no Cloudflare Worker. Essa identificação é aproximada e pode apontar uma cidade próxima ou diferente; não é localização GPS, não fornece coordenadas nem endereço residencial, e o aplicativo não grava o resultado no histórico da conta. A disponibilidade depende dos metadados geográficos fornecidos pela rede.

O fuso horário é detectado pelo próprio dispositivo/navegador usando a configuração local do sistema. O usuário pode escolher outro fuso manualmente e voltar à detecção automática nas configurações. A localização geográfica aproximada e o fuso horário são informações distintas: uma não é usada como substituta da outra.

## Cronograma vigente de segurança e privacidade

A programação vigente foi revisada em 19/12/2026. As versões anteriores dos cronogramas estão **arquivadas no histórico Git** e foram substituídas pelo documento atual. A meta é implementar, testar e, se aprovados, publicar hoje os escopos prioritários de **80%** para privacidade/segurança e **90%** para prevenção de criação abusiva de múltiplas contas. Os aperfeiçoamentos restantes (20% e 10%, respectivamente) estão planejados para **08/01/2027**, quinto dia útil de janeiro, das 03h00 às 04h00 (horário de Brasília).

**Atenção:** esta atualização do README e do cronograma é documental. Ela não confirma que os recursos já foram implementados, testados, implantados ou publicados. Consulte [o cronograma vigente](docs/CRONOGRAMA-DE-ATUALIZACOES.md) e confira os resultados reais em [GitHub Actions](https://github.com/Deimisfd/dg-assistente2/actions) e [Releases](https://github.com/Deimisfd/dg-assistente2/releases).

> **Origem / Origin:** DG IA is a Brazilian artificial-intelligence project, developed in Brazil. It is not an official government service. / O DG IA é um projeto brasileiro de inteligência artificial, desenvolvido no Brasil; não é um serviço governamental oficial.

**For international users:** the project is Brazilian. Before downloading or using it, check the legal notice and privacy policy for the rules that may apply in your country or region. / **Para usuários internacionais:** o projeto é brasileiro. Antes de baixar ou usar, consulte o aviso legal e a política de privacidade sobre as regras que podem se aplicar no seu país ou região.



## Área exclusiva — versão principal do DG IA

A **área exclusiva** do projeto é a área principal antiga do GitHub: a aba **Code**, na branch **main**. É nela que fica a versão principal e mais unificada do DG IA, com os arquivos-fonte de referência e as alterações centrais do projeto.

- **Abrir a área exclusiva (Code / main):** https://github.com/Deimisfd/dg-assistente2/tree/main
- **Abrir o repositório:** https://github.com/Deimisfd/dg-assistente2

A página **Releases**, incluindo a release chamada `ultima`, é uma área separada destinada aos pacotes de distribuição e download. Ela não deve ser confundida com a área exclusiva de código-fonte. Os arquivos publicados em Releases podem ser compilados a partir de uma versão do código; a existência de um pacote ali não significa que a tag da release e a branch `main` apontem para o mesmo commit.

Para consultar a versão principal e mais unificada, entre em **Code / main** pelo link acima. Os downloads Android e Windows desta área são disponibilizados como artefatos de compilação do GitHub Actions, sem depender da página Releases.

## Downloads na página principal — organizados por sistema

> **Atualização mais recente — 19/12/2026:** as compilações Android e Windows abaixo foram concluídas e validadas pelo GitHub Actions. Os links de Actions são artefatos de compilação; ainda não foram anexados à Release `ultima`.

### Últimas compilações validadas — 19/12/2026

- **Android**
  - [APK Android — artefato validado (3,43 MB)](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494983432/artifacts/17312498160) — build debug; não é uma versão assinada para distribuição de produção.
- **Windows**
  - [Windows portátil — artefato validado (75,68 MB)](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494983445/artifacts/17311894347)
  - [Windows instalador — artefato validado (84,18 MB)](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494983386/artifacts/17311764527)

**Estado da publicação:** os três artefatos foram gerados e validados, mas a etapa automática de anexá-los à Release principal falhou por falta de permissão da integração GitHub (`Resource not accessible by integration`). Portanto, eles ainda não fazem parte dos anexos da Release `ultima`. Não substituem os arquivos antigos abaixo.

Todos os downloads de versões já publicadas continuam organizados **nesta mesma página principal (README)**, por sistema operacional. Os links diretos abaixo apontam para arquivos que já existiam na Release principal `ultima`, conferidos em 19/12/2026.

### Windows — downloads separados por arquitetura

Cada arquitetura possui **dois pacotes independentes**: um executável portátil e um instalador. Os arquivos novos aparecem como artefatos separados nas páginas do GitHub Actions após a compilação e validação.

#### Windows x86 — 32 bits (Intel/AMD)
- **Portátil:** [abrir compilação e baixar o artefato x86 portátil](https://github.com/Deimisfd/dg-assistente2/actions/workflows/windows-portable.yml)
- **Instalador:** [abrir compilação e baixar o artefato x86 instalável](https://github.com/Deimisfd/dg-assistente2/actions/workflows/windows-installer.yml)

#### Windows x64 — 64 bits (Intel/AMD)
- **Portátil:** [DG-Portatil.exe — versão x64 (Release atual)](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Portatil.exe)
- **Instalador:** [DG-Instalador-Setup.exe — versão x64 (Release atual)](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-Instalador-Setup.exe)
- **Novas compilações:** [portátil x64 no Actions](https://github.com/Deimisfd/dg-assistente2/actions/workflows/windows-portable.yml) · [instalador x64 no Actions](https://github.com/Deimisfd/dg-assistente2/actions/workflows/windows-installer.yml)

#### Windows ARM64 — 64 bits (processadores ARM)
- **Portátil:** [abrir compilação e baixar o artefato ARM64 portátil](https://github.com/Deimisfd/dg-assistente2/actions/workflows/windows-portable.yml)
- **Instalador:** [abrir compilação e baixar o artefato ARM64 instalável](https://github.com/Deimisfd/dg-assistente2/actions/workflows/windows-installer.yml)

**Observação:** x86, x64 e ARM64 são arquiteturas diferentes. Escolha a seção correspondente ao processador do computador; os pacotes de 32 bits x86 não são os mesmos que ARM64.

### Android
- [Android 8 ou superior — APK](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-Android-8-mais.apk)
- [Android 9 ou superior — APK](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-Android-9-mais.apk)

### Linux — x86_64 / ARM64 / ARMv7
- **x64 (64 bits, Intel/AMD):** [.deb](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.3.3-linux-x64.deb) · [AppImage](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.3.3-linux-x64.AppImage)
- **ARM64 (64 bits):** .deb e AppImage — serão anexados à Release depois da validação das compilações.
- **ARMv7 (32 bits, ARM):** .deb e AppImage — serão anexados à Release depois da validação das compilações.

**Limitação importante:** Linux x86 (Intel/AMD) de 32 bits não é suportado pelo Electron moderno usado neste projeto. ARMv7 é uma arquitetura ARM de 32 bits diferente de x86; não serve para computadores Intel/AMD de 32 bits.

### macOS
- **Apple Silicon (ARM64 — M1/M2/M3 e posteriores):**
  - [macOS — DMG arm64, versão 1.3.2](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.3.2-mac-arm64.dmg)
  - [macOS — ZIP arm64, versão 1.3.2](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.3.2-mac-arm64.zip)
- **Intel:**
  - [macOS — DMG x64, versão 1.3.2](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.3.2-mac-x64.dmg)
  - [macOS — ZIP x64, versão 1.3.2](https://github.com/Deimisfd/dg-assistente2/releases/download/ultima/DG-IA-1.3.2-mac-x64.zip)

### Arquiteturas e disponibilidade

Os workflows estão configurados para separar as compilações por arquitetura e anexar os arquivos gerados à Release principal `ultima`:

- **Windows:** x86 32 bits, x64 64 bits e ARM64 64 bits; cada arquitetura terá instalador e versão portátil.
- **Linux:** x64 64 bits, ARM64 64 bits e ARMv7 32 bits; cada arquitetura terá pacote `.deb` e AppImage.
- **Android:** APKs Android 8+ e Android 9+ permanecem na seção acima.

Os pacotes novos só devem ser considerados disponíveis depois que o GitHub Actions concluir a compilação e os arquivos aparecerem na Release. Linux x86 Intel/AMD de 32 bits não é oferecido porque o Electron moderno não fornece suporte a essa arquitetura; ARMv7 32 bits é apenas para dispositivos ARM compatíveis.

### Histórico de compilações anteriores
Os workflows anteriores permanecem disponíveis para consulta:
- [Windows instalador — Actions](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494853576)
- [Windows portátil — Actions](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494853607)
- [Android APK — Actions](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494853585)
- [Linux — Actions](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494853570)
- [macOS — Actions](https://github.com/Deimisfd/dg-assistente2/actions/runs/50494853565)

- [Abrir a Release DG - última versão](https://github.com/Deimisfd/dg-assistente2/releases/tag/ultima)
- [Ver todos os workflows e resultados](https://github.com/Deimisfd/dg-assistente2/actions)

## Instalação

### Android
1. Escolha o APK compatível com a versão do Android e baixe o arquivo diretamente na seção de downloads acima.
2. Abra o APK no aparelho.
3. O Android pode solicitar que você autorize a instalação dessa origem nas configurações de segurança. Essa confirmação é controlada pelo Android e não deve ser contornada.

### Windows
- **Instalável:** baixe `DG-Instalador-Setup.exe` pelo link direto acima e execute-o. O Windows pode solicitar confirmação pelo UAC ou exibir o SmartScreen. Não há suporte para ignorar essas proteções.
- **Portátil:** baixe `DG-Portatil.exe` pelo link direto acima e execute-o. Essa opção não realiza a instalação tradicional, mas o Windows ainda pode exibir alertas de segurança.

### macOS (iMac e MacBook)
Baixe o DMG ou ZIP correspondente ao processador (Intel ou Apple Silicon) pelos links diretos acima. O macOS pode exigir confirmação nas configurações de segurança. Assinatura e notarização precisam ser verificadas antes da distribuição pública.

### Ubuntu / Debian
Baixe o pacote `.deb` ou AppImage x64 pelos links diretos acima. Para Debian/Ubuntu, instale o pacote com o gerenciador de aplicativos do sistema ou, se preferir o terminal:
```bash
sudo apt install ./DG-IA-1.3.1-linux-x64.deb
```

Para AppImage:
```bash
chmod +x DG-IA-1.3.1-linux-x64.AppImage
./DG-IA-1.3.1-linux-x64.AppImage
```

## Conta Google e criação/edição de imagens

A DG IA usa login Google no fluxo principal e oferece uma área separada para selecionar imagens do Drive. O acesso ao Drive usa o escopo limitado `drive.file`, destinado aos arquivos que o usuário escolhe ou compartilha com o aplicativo. A sincronização do histórico depende também do Worker publicado, de `GOOGLE_CLIENT_ID`, `SESSION_SIGNING_SECRET` e do armazenamento Durable Objects configurado. O login obrigatório usa Google Identity Services e valida o ID token no Worker. **Não é necessário colocar um OAuth Client Secret no aplicativo nem pedir um segredo privado ao cliente**: o `GOOGLE_CLIENT_ID` é o identificador público do aplicativo, enquanto a autenticação da conta e a emissão do ID token são gerenciadas pelo Google. O segredo `SESSION_SIGNING_SECRET` pertence ao backend DG IA e assina as sessões internas; não é uma chave da conta Google do cliente. A chave `googleApiKey`, quando usada pelo Google Picker, é uma chave pública de API e deve ter restrições de origem/API no Google Cloud. O `googleAppId` identifica o projeto/app do Picker. Para geração e edição por Gemini, configure o secret `GEMINI_API_KEY` no Cloudflare Worker. Entrar com Google não substitui a chave da API Gemini. O token OAuth permanece em memória durante a sessão; não é gravado no armazenamento local. A publicação pública pode exigir configuração e verificação da tela de consentimento do Google.

## Inteligência artificial multimodelo

Em Ajustes, o aplicativo permite selecionar OpenAI, Google Gemini ou Anthropic Claude. O servidor encaminha as conversas ao provedor escolhido sem expor chaves no dispositivo. Para habilitar cada opção, o administrador precisa configurar os secrets correspondentes no Cloudflare Worker. A seleção, por si só, não significa que os três provedores estejam ativos. Consulte [a documentação da arquitetura multimodelo](docs/PLATAFORMAS-E-INTEGRACOES.md). A implementação inicial cobre conversas por texto; há uma interface de anexos de imagem para edição pelo Gemini quando a chave estiver configurada. Visão conversacional e execução avançada continuam em desenvolvimento.

## Microfone e pedidos por voz

A DG IA possui caminhos de reconhecimento de fala para permitir pedidos falados, sem precisar digitar cada solicitação. O funcionamento varia por plataforma e depende de permissões, navegador, plugin nativo ou mecanismo Whisper. Consulte [Microfone e pedidos por voz](docs/VOZ-E-MICROFONE.md) para instruções, privacidade, diagnóstico e a matriz de testes. A documentação não substitui a validação real de cada sistema.

## Interface de navegação

A interface organiza a navegação em uma barra lateral compartilhada entre Android, Windows, Linux, macOS e navegadores: **Nova conversa**, **Biblioteca de prompts**, **Criações**, **Música IA**, **Histórico**, **Plugins** e **Configurações**. A seção Música IA prepara letras e prompts com o modelo conectado e encaminha o usuário ao Suno para gerar o áudio; geração de áudio dentro do próprio DG IA ainda não está integrada. A barra lateral faz parte da interface web compartilhada por Android, Windows, Linux, macOS e navegadores; em telas grandes pode ficar à direita ou à esquerda, conforme a preferência salva, e em telas estreitas abre como painel lateral. O menu de três pontos fica dentro da própria barra e reúne a troca de lado e o acesso aos conectores. Ela mostra até 30 conversas recentes. Quando a conta Google e o Worker estão configurados, o histórico pode ser sincronizado por conta; sem o endpoint e o login concluído, o histórico permanece local. O botão “Atualizar aplicativo” e comandos como “DG IA, atualizar aplicativo” abrem as versões oficiais no GitHub.


> **Cobertura jurídica internacional:** o mapa está em expansão para uma meta de até quatro referências verificadas por país, abrangendo 195 países. A documentação atual ainda não cobre os 195; não afirma que a pesquisa esteja concluída. O mapa inclui referências brasileiras à LGPD e às normas institucionais relacionadas à ANPD, além das jurisdições internacionais já catalogadas. A cobertura de 195 países permanece incompleta e não deve ser apresentada como concluída. O DG IA não exige por padrão reconhecimento facial, impressão digital ou CPF, e não prevê desativação automática sem análise e possibilidade de contestação.

## Privacidade, proteção de dados e leis aplicáveis

Os documentos legais ficam acessíveis diretamente nesta página do repositório e dentro do aplicativo:

- [Termos de Uso](docs/TERMOS-DE-USO.md) · [versão HTML](www/termos.html)
- [Política de Privacidade](docs/PRIVACIDADE-E-LGPD.md) · [versão HTML](www/privacidade.html)
- [Mapa internacional de referências legais](docs/MAPA-LEGAL-INTERNACIONAL.md) · [versão HTML](www/mapa-legal-internacional.html)
- Traduções informativas iniciais: [English (US)](www/i18n/en-us.html) · [Español](www/i18n/es.html) · [Français](www/i18n/fr.html) · [Deutsch](www/i18n/de.html)

Ao iniciar o aplicativo, a tela de ciência solicita que a pessoa leia e aceite os Termos de Uso e confirme que leu a Política de Privacidade. Isso não é uma declaração de que a pessoa usuária concorda com todas as leis de cada país, nem uma certificação de conformidade legal do DG IA.

**Origem:** DG IA é um projeto brasileiro de inteligência artificial, desenvolvido no Brasil. A origem brasileira não elimina obrigações legais em outros países. A distribuição, a oferta do serviço, o público atendido, os dados tratados e a localização das pessoas podem fazer incidir regras estrangeiras.

**Brasil:** a referência brasileira de proteção de dados deste projeto é a **Lei nº 13.709/2018 (LGPD)**.

**Outras jurisdições:** a documentação considera, como mapa inicial e não exaustivo, as normas de privacidade, proteção de dados, segurança, consumo, crianças e inteligência artificial que possam ser aplicáveis nos Estados Unidos (leis federais, estaduais e setoriais), União Europeia/EEE, Reino Unido e demais países em que o serviço seja oferecido ou utilizado. Exemplos e fontes oficiais estão na política de privacidade. A aplicabilidade deve ser avaliada caso a caso; não se afirma que todas as leis estrangeiras se aplicam simultaneamente.



**Referências estrangeiras destacadas:**
- **União Europeia — GDPR (Regulamento UE 2016/679):** [texto oficial no EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/).
- **Reino Unido — UK GDPR e Data Protection Act 2018:** [orientação oficial do governo britânico](https://www.gov.uk/data-protection) e [texto do Data Protection Act](https://www.legislation.gov.uk/ukpga/2018/12/contents).
- **Canadá — PIPEDA:** [guia oficial do Office of the Privacy Commissioner](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/).

Essas normas não se aplicam automaticamente a toda pessoa ou operação mundial. A incidência depende, entre outros fatores, de território, oferta de serviços, monitoramento, atividade comercial e dados tratados. A inclusão é uma referência para avaliação, não uma declaração de conformidade.

O inventário detalhado, com quatro referências selecionadas para cada jurisdição incluída, está em [docs/MAPA-LEGAL-INTERNACIONAL.md](docs/MAPA-LEGAL-INTERNACIONAL.md). A lista não é exaustiva e contém também normas setoriais ou territoriais cuja incidência depende do caso. A presença de uma lei ou referência nesta documentação não comprova conformidade. O controlador precisa mapear os fluxos reais, identificar sua entidade responsável, fornecedores, transferências internacionais, público e territórios atendidos, implementar os controles exigidos e obter revisão jurídica local quando necessário. A lista deve ser revisada periodicamente; não é possível garantir que contenha literalmente toda norma existente no mundo ou que cubra alterações futuras.

## Conectores de música

A área **Conectores** apresenta Spotify, YouTube Music, Apple Music, Deezer, Amazon Music, SoundCloud e TIDAL, com identificação de autoria **Criado pela DG IA**. Nesta versão, ela é um catálogo/estrutura de navegação, não uma conexão OAuth funcional. Cada integração real exige que o aplicativo DG IA seja registrado no programa oficial do provedor e receba o identificador público de cliente correspondente; não existe um Client ID universal emitido automaticamente pelas plataformas. A pessoa usuária autoriza o acesso na tela oficial do serviço, mas essa autorização não cria o registro de desenvolvedor nem o Client ID do aplicativo. Não inserir senhas ou Client Secrets no cliente. Spotify e os demais controles de reprodução só devem ser marcados como conectados depois de implementar e testar o fluxo oficial de autorização e a API compatível.

## Recursos existentes

- Conversa por texto e voz usando recursos disponíveis no aparelho.
- Vozes e reconhecimento locais; o texto de fala não deve ser enviado a uma API externa de voz.
- Prompts locais que podem ser criados, salvos e reutilizados.
- Plugins personalizados e integrações externas opcionais.
- Abertura de alguns aplicativos e pesquisas em serviços compatíveis.
- Integração com serviço de IA somente quando o endpoint estiver configurado e testado.

- Pesquisa de locais e abertura de rotas pelo Google Maps sem solicitar GPS, coordenadas ou endereço exato. A pesquisa usa apenas o país escolhido manualmente como referência ampla; a pessoa ajusta a região no próprio Maps. O fuso horário é selecionado nas configurações, e a hora/data são exibidas conforme o fuso escolhido. A localidade de demonstração é explicitamente fictícia. Esta etapa ainda não é uma integração Google Places com resultados estruturados dentro do chat.

## Jogos e aplicativos

A DG IA pode auxiliar na criação de jogos e aplicativos, gerando scripts, estruturas, explicações e correções. Consulte:
- [Criação de jogos e aplicativos](docs/CRIACAO-DE-JOGOS.md)
- [Exemplo Roblox Studio / Luau](examples/roblox/Checkpoint.server.lua)
- [Catálogo e contrato de plugins](plugins/README.md)

Roblox usa Luau no Roblox Studio. Godot, Unity, Unreal, jogos web e projetos Python exigem ferramentas próprias. Gerar um script não significa que o jogo esteja compilado, publicado ou testado.

## Plataformas e integrações

Consulte [Plataformas e integrações](docs/PLATAFORMAS-E-INTEGRACOES.md) para requisitos, provedores de IA, GitHub, integrações de produtividade, segurança e configuração.

A lista de fornecedores é um catálogo de integrações possíveis. Cada fornecedor exige um adaptador real, permissões e, em alguns casos, conta ou credenciais. Nenhum plugin é considerado conectado apenas por estar documentado.

## Recomendações dos usuários

Compartilhe uma **recomendação positiva** depois de instalar e testar o DG IA. Este formulário aceita somente as opções de 4,5 ou 5 estrelas e pede a versão testada e um comentário de até 1.500 caracteres.

- [Enviar uma recomendação positiva](https://github.com/Deimisfd/dg-assistente2/issues/new?template=recomendacao-positiva.yml)
- [Ver recomendações enviadas](https://github.com/Deimisfd/dg-assistente2/issues?q=label%3Arecomendacao)

**Transparência:** esta é uma área de recomendações positivas, não uma média geral de satisfação nem uma avaliação representativa de todos os usuários. Relatos de problemas e opiniões críticas devem continuar podendo ser enviados separadamente. O limite de 1.500 caracteres é solicitado no formulário, mas o formulário nativo de Issues do GitHub não aplica esse limite automaticamente.

## Suporte e relato de erros

Encontrou um problema? Você pode falar diretamente pelo [WhatsApp Business do DG IA](https://wa.me/5541995040923) ou registrar os detalhes pelo [formulário de erros do DG IA](https://github.com/Deimisfd/dg-assistente2/issues/new?template=relatar-erro.yml). Informe a versão, a plataforma e os passos para reproduzir a falha. Não envie senhas, tokens, chaves de API nem outros dados confidenciais pelo WhatsApp ou pelo formulário.

## Cronograma oficial de atualizações

O único cronograma oficial vigente está em [docs/CRONOGRAMA-DE-ATUALIZACOES.md](docs/CRONOGRAMA-DE-ATUALIZACOES.md) e cobre o período de 2027 a 2047. **Todas as atualizações são planejadas para o quinto dia útil permitido de cada mês, com início preferencial às 03h00 e conclusão até 04h00 (horário de Brasília)**, após considerar feriados e datas bloqueadas.

A revisão anual da documentação do GitHub também ocorre junto à atualização de janeiro: **no quinto dia útil de janeiro, entre 03h00 e 04h00**, incluindo README, documentos, instruções, links e conferência dos artefatos disponíveis. O horário busca menor movimento, mas não garante que o GitHub esteja sem usuários.

O documento registra ainda a evolução gradual dos recursos e pagamentos: sem planos pagos ou níveis comerciais de utilização entre 2027 e 2037; implantação gradual entre 2038 e 2047. A integração do Mercado Pago está prevista para a última remessa de 2047. O cronograma é planejamento, não garantia de publicação automática.

## Workflows de compilação

- `.github/workflows/android-apk.yml`: APK Android.
- `.github/workflows/windows-installer.yml`: instalador Windows.
- `.github/workflows/windows-portable.yml`: Windows portátil.
- `.github/workflows/linux-packages.yml`: Linux / Ubuntu.
- `.github/workflows/macos-build.yml`: macOS para iMac e MacBook.

A organização temporária das saídas de compilação é: `build-output/android/`, `build-output/windows/portable/`, `build-output/windows/installer/`, `build-output/linux/` e `build-output/macos/`. Os artefatos são enviados separadamente no GitHub Actions; a página Releases continua reunindo os downloads publicados.

Consulte a aba **Actions** para ver o resultado de cada build. Um workflow configurado não garante que a compilação já tenha passado.

## Segurança

- Nunca publique tokens, senhas ou chaves de API em arquivos do projeto.
- Use GitHub Actions Secrets, variáveis de ambiente ou o cofre seguro do serviço.
- Peça confirmação antes de excluir arquivos, desinstalar aplicativos, publicar conteúdo ou alterar repositórios. A limpeza multiplataforma de aplicativos não está implementada; o usuário deve revisar e desinstalar nas configurações do sistema.
- Nunca solicite o OAuth Client Secret do usuário final. No fluxo Google Identity Services, o cliente autoriza a própria conta e o Google emite o ID token; os segredos internos do Worker permanecem no servidor.
- Não execute plugins desconhecidos: código de terceiros pode acessar dados e recursos do aparelho.
- Não declare uma integração funcional sem teste real.

## Histórico e limpeza

O histórico Git e os arquivos atuais são coisas diferentes. Remover arquivos obsoletos da versão atual não apaga os commits anteriores. O histórico de commits será preservado para recuperação. A limpeza da versão atual remove apenas arquivos obsoletos identificados, sem apagar o histórico. O objetivo de memória é ficar abaixo de 1 GB em uso leve, sujeito a validação prática e sem garantia universal.


## Voz gerada na nuvem

A narração das respostas usa Cloudflare Workers AI (`xai/grok-tts`) quando o Worker e o binding `AI` estiverem configurados. A seleção de voz oferece Ara, Eve, Rex, Sal e Leo; não depende das vozes instaladas no aparelho. O recurso depende da disponibilidade e do faturamento do modelo na conta Cloudflare. Consulte [a documentação da voz](https://developers.cloudflare.com/ai/models/xai/grok-tts/) e [a documentação de microfone e voz](docs/VOZ-E-MICROFONE.md).


## Vozes neurais e microfone

Em **Ajustes > Voz**, selecione Cloudflare/Grok, OpenAI TTS ou Gemini TTS e escolha uma voz do provedor. O microfone usa reconhecimento do navegador com fallback para captura de áudio e Whisper; no aplicativo nativo também solicita a permissão de reconhecimento de fala. O recurso requer permissão de microfone, ambiente seguro (HTTPS ou app nativo) e, no fallback Whisper, conexão para baixar o modelo na primeira utilização. Idiomas: português brasileiro (pt-BR) e inglês dos Estados Unidos (en-US).

**Configuração do Worker:** Cloudflare requer binding `AI`; OpenAI requer o secret `OPENAI_API_KEY`; Gemini requer `GEMINI_API_KEY`. Não coloque chaves no código do app nem no repositório. A rota OpenAI TTS usa atualmente `gpt-4o-mini-tts`, cuja descontinuação está programada para 6 de janeiro de 2027; migre antes dessa data. A voz da API OpenAI não é a voz interna idêntica ao modo de voz do aplicativo ChatGPT.

Veja [Microfone e vozes](docs/VOZ-E-MICROFONE.md) e [Integrações](docs/PLATAFORMAS-E-INTEGRACOES.md).


## Ferramentas de criação com IA

A aba **Criar** reúne:
- Leitura de PDF com texto selecionável, DOCX, TXT, Markdown e RTF (limite de 10 MB por arquivo; PDFs limitados às primeiras 30 páginas e a 30 mil caracteres extraídos).
- Resumo, revisão, tradução, criação e reescrita com foco em clareza. Exportação de documentos em DOCX e impressão para PDF.
- Detector estimativo de sinais de texto possivelmente gerado por IA. O resultado não comprova autoria nem distingue com certeza texto humano e texto gerado por IA.
- Roteiro de slides e exportação PowerPoint (.pptx).
- Código inicial para Roblox Studio (Luau) e jogos Android (Kotlin).

Arquivos protegidos por senha, PDFs digitalizados sem camada de texto, DOC antigo (.doc), formatos proprietários e todos os formatos existentes não são suportados automaticamente. Bibliotecas de leitura/exportação são carregadas de CDNs e precisam de conexão. O gerador de jogos produz código-fonte inicial, não um APK publicado nem um jogo publicado no Roblox.

## Comandos de aplicativos e histórico local

A DG IA reconhece comandos como **“Abrir YouTube”** e **“Abrir Spotify”**. No aplicativo Android, também oferece controle direto de mídia do Spotify: diga **“Tocar Spotify”** para iniciar a reprodução e **“Mudar música do Spotify”** ou **“Próxima música do Spotify”** para avançar a faixa. Há também o botão **“Próxima música”** na tela de conversa. Na primeira utilização, o Android solicita que o usuário habilite o acesso especial às notificações para a DG IA; essa autorização permite consultar a sessão de mídia ativa do Spotify e enviar comandos de reprodução. A DG IA não lê nem armazena o conteúdo das notificações. O controle direto depende do Spotify instalado e de uma sessão de mídia disponível; na versão web/desktop esse controle nativo não está disponível. Pedidos de pesquisa de uma faixa específica continuam abrindo a pesquisa do serviço para o usuário escolher a música. No Android, a DG IA tenta localizar o nome falado entre os aplicativos que aparecem no lançador do sistema, além de usar atalhos conhecidos. A visibilidade de pacotes é controlada pelo Android e alguns aplicativos do fabricante podem não aparecer. A DG IA também registra localmente até 100 ações de abertura e pesquisa, com opção de limpar o histórico. Ela não lê o histórico privado do navegador ou de outros aplicativos.

## Ativação do serviço remoto de IA

O Worker está versionado em `server/worker.js`, mas o repositório não consegue ativar uma conta Cloudflare ou criar credenciais por conta própria. Para publicar, um administrador autorizado configura os secrets de repositório `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`; os secrets opcionais dos provedores são `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` e `GEMINI_API_KEY`. Depois, executa manualmente o workflow **Deploy DG IA Worker** na aba Actions. Após a primeira publicação, configura a variável de repositório `DG_AI_ENDPOINT` com a URL HTTPS do Worker e executa novamente o build Android para incorporar o endpoint no aplicativo. Nunca coloque chaves no código ou envie-as por chat. Em Ajustes, o botão **Testar conexão com a IA** consulta `/health` e informa quais provedores estão configurados.


## Uso compartilhado das APIs por todos os usuários

A arquitetura usa uma credencial administrativa por provedor, guardada no Cloudflare Worker: uma `ANTHROPIC_API_KEY` para Claude, uma `GEMINI_API_KEY` para Gemini e uma `OPENAI_API_KEY` para OpenAI. Os usuários do aplicativo enviam solicitações ao endpoint da DG IA e escolhem o provedor disponível; não precisam entrar nos sites dos fornecedores nem cadastrar suas próprias chaves. Isso não significa uma única chave universal: cada fornecedor emite e cobra sua própria credencial.

O app não recebe as chaves. Configure-as como **Worker Secrets** no Cloudflare, nunca em `www/config.js`, no navegador, APK, EXE, GitHub ou mensagens. O identificador `gen-lang-client-0421620063` anteriormente informado não foi validado como chave Gemini e não deve ser usado como `GEMINI_API_KEY`; da mesma forma, IDs de projeto não substituem chaves secretas de API.

**Custos e proteção:** as chamadas de todos os usuários serão faturadas nas contas dos respectivos provedores administradas pelo responsável do serviço. Antes de liberar publicamente, configure limites de uso e faturamento, um binding de rate limiting obrigatório ou mecanismo equivalente, monitoramento e proteção contra abuso. O rate limiter atual do Worker só atua quando o binding `RATE_LIMITER` está configurado. A existência do código e dos secrets não comprova que o Worker foi publicado ou testado.


## MCP para Roblox Studio: mapas e criação de jogos

O repositório agora inclui um servidor MCP inicial em `integrations/roblox-mpc/server.mjs`. Ele disponibiliza ferramentas para gerar scripts Luau de mapa-base (cidade, floresta, deserto, neve, ilhas e obby) e estruturas iniciais de jogos (obby, coletar moedas, plataforma e aventura). Os scripts são devolvidos para revisão e execução manual no Roblox Studio.

### Preparar
1. Instale Node.js 18 ou superior.
2. Na raiz do repositório, execute `npm install`.
3. Inicie o servidor com `npm run mpc:roblox`.
4. Configure o caminho absoluto de `integrations/roblox-mpc/server.mjs` em um cliente compatível com MCP, usando o comando `node`.

O servidor usa transporte MCP por entrada/saída padrão (stdio). Ele não acessa nem controla automaticamente uma sessão aberta do Roblox Studio: gera código Luau que deve ser revisado e executado no Studio. Não publique nem execute scripts desconhecidos em experiências de produção. Faça cópia do projeto e teste primeiro em uma experiência privada.

**Estado:** servidor MCP e ferramentas iniciais adicionados ao repositório. A conexão direta dentro da interface da DG IA ainda não está implementada; é necessário adicionar um cliente MCP ao aplicativo para que a própria DG IA descubra e invoque essas ferramentas.


<!-- android-apk-build-trigger -->


## Serviço de IA hospedado na Cloudflare

O backend em `server/worker.js` agora pode usar **Cloudflare Workers AI** também para conversas, além dos provedores OpenAI, Gemini e Claude. A opção aparece em **Ajustes → Provedor de IA**. O binding `AI` já está declarado em `server/wrangler.toml`, e o modelo padrão é `@cf/google/gemma-4-26b-a4b-it`.

A publicação ainda exige configurar `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` nos Secrets do GitHub e executar o workflow **Deploy DG IA Worker**. Depois, configure `DG_AI_ENDPOINT` nas Variables do GitHub e gere novamente os instaladores. Consulte o passo a passo em [server/LEIA-ME.md](server/LEIA-ME.md).

**Importante:** adicionar o código ao GitHub não publica automaticamente o serviço na sua conta Cloudflare. Não coloque tokens ou chaves de API no repositório.

## Publicação e conexão com a Cloudflare

Consulte [`server/DEPLOY-CLOUDFLARE.md`](server/DEPLOY-CLOUDFLARE.md) para configurar os GitHub Secrets, publicar o Worker, verificar o endpoint `/health` e conectar os builds Android, Windows, Linux e macOS pela variável `DG_AI_ENDPOINT`.


## Atualização pelo GitHub

Para atualizar o aplicativo, abra [Releases — versão mais recente](https://github.com/Deimisfd/dg-assistente2/releases/latest) e escolha o instalador ou pacote correspondente ao seu sistema. Dentro do app, use o botão **Atualizar aplicativo** na barra lateral ou diga/escreva “DG IA, atualizar aplicativo”. A DG IA abre a página oficial; a instalação continua sendo confirmada pela pessoa usuária.

## Imagens, vídeo e áudio

- **Imagens:** geração e edição pelo serviço Gemini configurado no Worker; os pedidos recebem instruções adicionais de composição, iluminação, consistência e preservação dos elementos não solicitados para alteração.
- **Áudio de fala:** síntese de respostas por voz local ou por provedores configurados (Cloudflare Workers AI, OpenAI ou Gemini, conforme credenciais e modelos disponíveis).
- **Áudio musical e vídeo final:** não há, neste repositório, um provedor de geração de música ou vídeo final conectado ao Worker. A DG IA pode ajudar a criar roteiros, storyboards, prompts, planos de edição e especificações de áudio, mas isso não equivale a renderizar um MP3 ou MP4. Consulte [Produção de mídia](docs/PRODUCAO-DE-MIDIA.md).


## Gateway único de IA e controle de contas — revisão 19/12/2026

- Objetivo: oferecer uma interface única no DG IA para encaminhar solicitações aos provedores/modelos de IA configurados, sem exigir que cada usuário visite os sites dos provedores.
- Arquitetura prevista: gateway no servidor (Cloudflare Worker), roteamento por provedor/modelo, autenticação, limites de uso, tratamento de erros e proteção contra abuso.
- As credenciais dos provedores devem permanecer exclusivamente em secrets/variáveis protegidas do servidor. Cada provedor ainda exige credenciais válidas e pode ter custos, limites e termos próprios. Não inserir chaves no aplicativo, navegador, APK ou repositório.
- Contas: política planejada de até três contas por pessoa; sinais de abuso ou criação adicional devem gerar verificação e revisão proporcional. Não suspender automaticamente apenas por nome/e-mail diferente, IP compartilhado ou dispositivo compartilhado. Prever aviso, revisão humana e contestação.
- Status: documentação/planejamento. A centralização só será considerada ativa após implementação, configuração segura das credenciais, testes e deploy verificado.
- Cronograma: prioridade de implementação e validação em 19/12/2026; revisão final dos itens restantes no quinto dia útil de abril de 2027 (08/04/2027), 03:00–04:00, horário de Brasília. O cronograma não dispara tarefas automaticamente.
