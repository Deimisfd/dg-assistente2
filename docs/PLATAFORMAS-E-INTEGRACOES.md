# Plataformas e integrações — DG IA

## Compatibilidade prevista — revisão 18/12/2026

| Plataforma | Alvo do projeto | Observações |
|---|---|---|
| Android | Android 8.0 (API 26) ou superior | O workflow define `minSdkVersion 26`; recursos específicos ainda dependem do fabricante e das permissões; recursos de voz dependem do aparelho e dos serviços instalados. |
| Windows | Instalador e versão portátil | A compatibilidade deve ser validada nas versões do Windows pretendidas; não elevar os requisitos sem necessidade. |
| macOS | macOS compatível com a versão do Electron empacotada | Build `.dmg` e `.zip` em runner macOS; validar em hardware Apple antes de distribuir. |
| iMac / MacBook | macOS | São computadores Apple; não são alvos separados do macOS. |
| Linux / Ubuntu | x64 | Pacotes AppImage e Debian, quando a compilação correspondente concluir com sucesso. |

Compatibilidade não significa que todos os recursos funcionem em todos os aparelhos. Microfone, reconhecimento de voz, abertura de programas e permissões variam por sistema.

## Integrações e plugins

O DG IA deve tratar integrações como adaptadores opcionais. Exemplos de categorias que podem receber adaptadores:

- Provedores de IA: OpenAI, Anthropic, Google Gemini e serviços compatíveis com APIs HTTP.
- Desenvolvimento: GitHub (repositórios, issues, pull requests e Actions, conforme permissões).
- Produtividade: calendários, e-mail, armazenamento e ferramentas de tarefas.
- Conteúdo: serviços de vídeo, música e redes sociais, respeitando APIs oficiais e termos de uso.
- Ferramentas locais: terminal, editor, arquivos e aplicativos instalados, com confirmação antes de ações destrutivas.

A lista acima é um catálogo de possibilidades de integração, não uma declaração de que todos os conectores já estejam implementados ou conectados. O objetivo de desempenho é manter o uso de memória abaixo de 1 GB em condições leves, mas isso não é uma garantia: o consumo varia conforme sistema, modelo de IA, voz, plugins e tamanho das conversas.

### Regras para cada adaptador

1. Documentar o fornecedor, endpoints oficiais, permissões e limitações.
2. Guardar tokens apenas em variáveis de ambiente ou armazenamento seguro do sistema; nunca em arquivos versionados, APK ou EXE.
3. Solicitar consentimento antes de publicar, enviar mensagens, excluir arquivos ou alterar repositórios.
4. Validar entradas e limitar tamanho, frequência e escopo das chamadas.
5. Mostrar claramente quando uma integração não está configurada.
6. Não simular sucesso quando o serviço externo não respondeu.

### Exemplo de configuração

Copie o arquivo de exemplo para um arquivo local não versionado e preencha apenas no seu ambiente:

```env
DG_AI_PROVIDER=
DG_AI_ENDPOINT=
DG_GITHUB_TOKEN=
DG_OPENAI_API_KEY=
DG_ANTHROPIC_API_KEY=
DG_GEMINI_API_KEY=
```

Não compartilhe esses valores em conversas, capturas de tela ou commits. Use secrets do GitHub Actions / Cloudflare quando a integração rodar no servidor.

## Privacidade e segurança

Plugins de terceiros podem executar código ou acessar dados conforme as permissões concedidas. Instale apenas código revisado. Integrações com contas devem usar OAuth ou tokens de escopo mínimo sempre que possível. A DG IA não deve armazenar senhas em texto puro.


## Núcleo conversacional remoto — atualização de 18/12/2026

O aplicativo agora possui um caminho de fallback para conversar com o serviço remoto configurado em `DG_CONFIG.aiEndpoint`. Quando o recurso de IA incorporado à visualização não estiver disponível, o app envia o histórico recente ao endpoint e trata erros de configuração, limite de uso e indisponibilidade. O endpoint não deve conter chaves secretas.

O Worker em `server/worker.js`:
- recebe mensagens de usuário e assistente e valida papéis, quantidade e tamanho;
- envia uma instrução de sistema separada ao provedor;
- possui adaptadores diretos para OpenAI Chat Completions, Google Gemini `generateContent` e Anthropic Messages; a seleção vem do campo `provider` (`openai`, `gemini` ou `claude`);
- oferece uma rota GET terminada em `/health` para verificar se o serviço está ativo e se existe uma chave configurada;
- aplica limite de requisições quando o binding `RATE_LIMITER` estiver habilitado;
- mantém a chave do provedor somente no ambiente do Worker.

### Configuração obrigatória para ativar a IA remota

1. Um responsável pela publicação deve criar e administrar a conta do provedor, conferir idade/termos, custos e limites de uso.
2. Publicar o Worker a partir da pasta `server` usando Wrangler e configurar `ANTHROPIC_API_KEY` como segredo do Worker. Nunca inserir a chave em `www/config.js`, no aplicativo, no GitHub ou em mensagens.
3. Configurar `ANTHROPIC_MODEL` como variável do Worker se desejar escolher outro modelo disponível na conta.
4. Configurar a variável de build `DG_AI_ENDPOINT` com a URL HTTPS pública do Worker, por exemplo a URL base terminada em `.workers.dev`. A rota de conversa usa essa URL; o diagnóstico usa a mesma URL acrescida de `/health`.
5. Gerar novamente os pacotes depois que o endpoint estiver configurado e testar uma conversa real em cada plataforma.

**Estado nesta publicação:** o código cliente e o Worker foram preparados, mas não foi possível publicar o Worker, configurar a chave do provedor nem confirmar uma chamada real. Como `www/config.js` ainda contém `aiEndpoint: ""`, a IA remota não fica ativa até a configuração e um novo build. A rota de saúde só funciona depois da implantação do Worker.

### Recursos e estado de implementação

| Recurso | Situação |
|---|---|
| Conversa remota com histórico recente | Código preparado; depende do Worker implantado e credenciais válidas |
| Voz de entrada e saída | Recursos locais existentes; variam por dispositivo |
| Memória persistente entre conversas | Histórico local já existe; memória semântica e controles avançados ainda precisam ser implementados |
| Pesquisa geral na internet | Não implementada como ferramenta integrada; links/aberturas de sites não equivalem a busca com fontes |
| Leitura e análise de arquivos | Ainda precisa de fluxo de upload, extração e envio controlado ao modelo |
| Geração de imagens | Rota Worker existente; depende do binding Workers AI e de testes de implantação |
| Análise de imagens | Ainda não implementada no fluxo conversacional |
| Execução de tarefas locais | Plugins/comandos existentes são limitados; não há execução irrestrita. Ações sensíveis devem exigir confirmação |
| Compartilhamento e análise de tela | Ainda não implementado; requer permissão explícita e suporte do sistema |
| Integração multimodelo | Adaptadores de texto para OpenAI, Google Gemini e Anthropic Claude presentes no Worker; ativação depende de secrets, endpoint e testes reais |

Esses estados evitam apresentar recursos planejados como se já estivessem funcionando. Cada item só deve ser marcado como concluído depois de teste verificável.


## Arquitetura multimodelo (implementação inicial)

O aplicativo permite selecionar OpenAI, Google Gemini ou Anthropic Claude em **Ajustes → Inteligência artificial**. O Worker contém adaptadores diretos para as APIs de texto desses três provedores e roteia a chamada conforme o provedor escolhido. Isso não significa integração com todas as empresas/modelos de IA existentes, nem confirma que os serviços estejam ativos. A seleção é enviada ao Worker; as chaves permanecem exclusivamente como secrets no servidor.

Secrets necessários no Cloudflare Worker:
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
- `ANTHROPIC_API_KEY`

Modelos opcionais por variável de ambiente:
- `OPENAI_MODEL` (padrão: `gpt-4.1-mini`)
- `GEMINI_MODEL` (padrão: `gemini-2.5-flash`)
- `ANTHROPIC_MODEL` (padrão: `claude-3-7-sonnet-latest`)

Configure apenas as chaves dos provedores que deseja habilitar usando `wrangler secret put NOME_DA_CHAVE`. Nunca coloque chaves no aplicativo, em arquivos versionados ou em mensagens. O seletor não cria contas, não fornece créditos e não ativa provedores sem credenciais válidas. A disponibilidade e os nomes dos modelos devem ser conferidos nos painéis e documentos oficiais de cada fornecedor antes do deploy.

A implementação inicial envia texto e histórico recente. Ainda não implementa ferramentas nativas de navegação, leitura de anexos, visão, compartilhamento de tela ou execução geral de comandos. Esses recursos exigem módulos separados, permissões e testes de segurança.


### Opção de centralização com Cloudflare AI Gateway

A Cloudflare também oferece uma REST API do AI Gateway que pode encaminhar solicitações a modelos de diferentes fornecedores por uma interface centralizada. Essa é uma alternativa arquitetural aos três adaptadores diretos, mas não está ativada neste repositório. Para adotá-la, será necessário configurar no Cloudflare a conta/gateway, autenticação e faturamento aplicáveis, adaptar e testar o Worker e então configurar o endpoint HTTPS. Não reutilize tokens que tenham sido compartilhados em conversas; revogue-os e crie credenciais novas com escopo mínimo. Consulte a documentação oficial: https://developers.cloudflare.com/ai-gateway/usage/rest-api/ e https://developers.cloudflare.com/workers/configuration/integrations/external-services/.


## Geração multimídia: imagens, vídeos e áudio

### Objetivo

A DG IA deve oferecer provedores separados por modalidade, sem limitar a experiência a modelos de conversa:

- **Texto e raciocínio:** OpenAI, Anthropic, Google Gemini e outros provedores compatíveis.
- **Imagens:** geração e edição por texto e por imagem de referência.
- **Vídeos:** geração texto-para-vídeo e imagem-para-vídeo, além de edição e extensão quando o modelo permitir.
- **Áudio e música:** fala, narração, transcrição, efeitos sonoros e música, conforme APIs e licenças disponíveis.

### Provedor multimídia candidato: Runway Dev

A documentação pública do Runway Dev descreve uma API unificada para modelos de vídeo, imagem e áudio de diferentes laboratórios. O catálogo consultado em 18/12/2026 apresenta modelos de fornecedores como Runway, Google, OpenAI, ByteDance, Kling, MiniMax, Alibaba, PixVerse, Ideogram, Recraft e outros. O catálogo é dinâmico: modelos, disponibilidade, limites e preços podem mudar.

Documentação:
- Catálogo: https://docs.dev.runwayml.com/guides/models/
- Guia de API: https://docs.dev.runwayml.com/guides/using-the-api/
- Preços: https://docs.dev.runwayml.com/guides/pricing/

A API documenta operações distintas para gerar imagens e vídeos, incluindo tarefas assíncronas. Portanto, a DG IA precisará iniciar a tarefa, acompanhar seu estado, tratar falhas e entregar o resultado ao usuário; não basta enviar uma pergunta ao endpoint de conversa.

### Recursos de áudio previstos

A modalidade de áudio inclui fluxos independentes, pois gerar fala, criar música e transcrever gravações são tarefas diferentes:

- **Texto para fala (TTS):** transformar respostas e textos em narração, com seleção de voz e idioma quando suportado.
- **Fala para texto (STT):** transcrever gravações e áudio enviado pelo usuário.
- **Áudio para áudio:** compreender uma gravação e produzir uma resposta falada, quando o modelo oferecer esse fluxo.
- **Geração de música:** criar músicas originais, instrumentais e trilhas a partir de descrições ou letras autorizadas.
- **Efeitos sonoros:** gerar sons ambientes e efeitos a partir de texto.
- **Análise e edição:** resumir, classificar, limpar ou transformar áudio, conforme as ferramentas e modelos disponíveis.

Exemplos de provedores a avaliar, sem presumir integração ou disponibilidade: ElevenLabs (voz e áudio), OpenAI (voz, áudio e transcrição), Google (áudio e fala), Suno (criação musical) e outros serviços com API oficial. Cada adaptador deverá respeitar licenças, consentimento de voz, direitos autorais, limites de uso e preços do fornecedor.

### Arquitetura planejada

1. Manter o Worker Cloudflare como backend intermediário.
2. Adicionar um adaptador multimídia no servidor para chamadas de imagem, vídeo e áudio.
3. Guardar a credencial do provedor somente como secret do Worker (por exemplo, `RUNWAYML_API_SECRET`), nunca no navegador, APK, EXE ou Git.
4. Criar interface própria na DG IA com seleção de modalidade, modelo, prompt, imagem/vídeo de referência e parâmetros suportados.
5. Implementar fila/estado de geração, consulta de progresso, cancelamento quando suportado, limites de tamanho e validação dos arquivos.
6. Exibir custo estimado e pedir confirmação antes de iniciar operações cobradas, sempre que o provedor disponibilizar preço calculável.
7. Fazer testes reais com conta autorizada antes de marcar o recurso como ativo.

### Estado real em 18/12/2026

| Capacidade | Estado |
|---|---|
| Conversa com OpenAI, Gemini e Claude | Adaptadores de texto presentes no Worker; dependem de secrets, endpoint e testes reais |
| Geração de imagem pelo Cloudflare Workers AI | Rota existente no Worker; depende do binding e de validação em produção |
| Geração de imagem via catálogo multimídia externo | Planejada; adaptador ainda não implementado |
| Geração e edição de vídeo | Planejada; adaptador, fila e interface ainda não implementados |
| Áudio e música via catálogo multimídia | Planejada; integração ainda não implementada |
| Catálogo dinâmico de modelos e preços | Ainda não implementado na interface |

**Atenção:** não existe uma API que reúna literalmente todos os modelos de IA do mundo. Uma plataforma agregadora pode disponibilizar muitos modelos de vários laboratórios, mas cada modelo tem modalidades, restrições, preços, disponibilidade regional e termos próprios. O uso de APIs pagas e a administração das contas devem ficar a cargo de um responsável adulto; não envie chaves de API por conversa ou commit.


**Critério de implementação para áudio:** tratar upload, formatos, duração e tamanho máximos, processamento assíncrono quando necessário, estado/progresso, reprodução do resultado, descarte seguro dos arquivos temporários e confirmação prévia de operações pagas. Não clonar nem imitar a voz de uma pessoa sem autorização apropriada.


## Catálogo expandido de música e streaming — 18/12/2026

Foram adicionados atalhos de navegação e pesquisa para Spotify, Apple Music, Deezer, TIDAL, SoundCloud, Amazon Music, YouTube Music, Netflix, Prime Video, Disney+, Max, Paramount+, Globoplay, MUBI, Pluto TV, Discovery+, Telecine, Crunchyroll, Twitch e YouTube. Os atalhos são links oficiais; não equivalem a integração autenticada, catálogo incorporado ou reprodução dentro da DG IA.

A voz do sistema permanece ativada por padrão nas instalações novas. A síntese local lê as respostas e confirmações textuais de resultados, conforme suporte do dispositivo.

Integrações oficiais documentadas:
- Spotify Web API: pesquisa, playlists e controle de reprodução conforme autorização e escopos. https://developer.spotify.com/documentation/web-api
- Apple Music API/MusicKit: catálogo e recursos de biblioteca/playlists mediante autorização. https://developer.apple.com/documentation/AppleMusicAPI
- TIDAL API/SDK: recursos sujeitos à documentação e condições do serviço. https://developer.tidal.com/documentation/api-sdk/api-sdk-overview

Não presumir que Netflix ou outros streamers disponibilizem API pública para controlar reprodução ou acessar contas. Integrações completas exigem implementação OAuth/API, proteção de tokens e testes; ainda não estão ativas apenas por constarem neste catálogo.


## Voz neural gerada na nuvem — Cloudflare Workers AI

A saída de voz deixa de depender de `speechSynthesis` e de vozes instaladas no telefone ou computador. O Worker recebe `action: "generate-speech"` e usa o modelo `xai/grok-tts` via binding `AI`, com idioma `pt-BR` ou `en` e vozes `ara`, `eve`, `rex`, `sal` e `leo`. O aplicativo reproduz a URL HTTPS retornada pelo serviço. Se a chamada falhar, o app registra o erro e não troca silenciosamente para uma voz local.

O modelo e as vozes são documentados no catálogo Cloudflare: https://developers.cloudflare.com/ai/models/xai/grok-tts/. O uso pode gerar cobrança; o administrador da conta deve conferir disponibilidade, termos e preços antes de ativar o Worker. O código versionado não instala nem ativa a conta Cloudflare, não cria créditos e não confirma implantação.

### Moderação de prompts e imagens

Antes da geração, o Worker consulta `@cf/meta/llama-guard-3-8b` para classificar o prompt; depois, submete a imagem gerada a `@cf/meta/llama-3.2-11b-vision-instruct` para uma segunda classificação visual. Se qualquer etapa falhar ou não retornar explicitamente `safe`, a geração é bloqueada. O classificador visual requer que o administrador da conta Cloudflare aceite previamente a licença e a política de uso da Meta, conforme a documentação oficial. A verificação automática reduz riscos, mas não é infalível e não garante detecção de todo conteúdo inadequado. Referências: https://developers.cloudflare.com/workers-ai/models/llama-guard-3-8b/, https://developers.cloudflare.com/workers-ai/models/llama-3.2-11b-vision-instruct/ e https://developers.cloudflare.com/ai-gateway/features/guardrails/usage-considerations/.

### Arquivos e áudio

Esta atualização implementa a narração de texto para áudio. Não significa que o aplicativo já aceite e processe automaticamente todos os formatos de arquivo, nem que gere música, efeitos sonoros ou faça edição/transcrição de qualquer áudio. Cada modalidade exige uma rota, formatos permitidos, limites de tamanho/duração, validação de conteúdo, armazenamento temporário e testes próprios.


## Seleção de voz OpenAI, Gemini e Cloudflare

O endpoint `generate-speech` aceita `provider: cloudflare|openai|gemini`. Cloudflare usa Workers AI `xai/grok-tts`; OpenAI usa `/v1/audio/speech` com `OPENAI_API_KEY`; Gemini usa `gemini-3.8-flash-tts:generateContent` com `GEMINI_API_KEY`. O cliente reproduz áudio retornado em URL ou data URI. OpenAI `gpt-4o-mini-tts` é uma integração transitória: a documentação oficial atual informa desligamento em 6 de janeiro de 2027. A integração não oferece a voz interna exata do app ChatGPT. Fontes: https://developers.openai.com/api/docs/guides/text-to-speech/ e https://docs.cloud.google.com/gemini/platform/models/text-to-speech.


## Ferramentas de documentos, apresentações e jogos

A interface possui uma aba **Criar**. A leitura no navegador usa PDF.js para PDFs com camada de texto e Mammoth para DOCX; TXT, MD e RTF são lidos como texto. O limite de upload é 10 MB, até 30 páginas de PDF e 30.000 caracteres de contexto. Exportação Word usa DOCX; exportação PDF abre a janela de impressão do navegador. PowerPoint usa PptxGenJS para produzir .pptx. Essas bibliotecas são carregadas sob demanda por CDN.

O detector de escrita por IA é somente uma análise probabilística de sinais linguísticos e deve sempre comunicar incerteza; não é prova de autoria. A função de humanização é revisão de clareza, naturalidade e preservação do sentido, não uma promessa de contornar detectores. O gerador Roblox entrega código Luau para revisão no Roblox Studio; o gerador Android entrega código inicial Kotlin para abrir no Android Studio. Nenhum deles compila, testa ou publica automaticamente.

Não é correto prometer suporte universal a todos os formatos. Arquivos .doc antigos, documentos protegidos por senha, PDFs de imagem sem OCR, formatos de editoração especializados, planilhas complexas e mídia binária ainda precisam de conversores/integrações específicos.

## Navegação da interface

A interface web usa uma barra lateral responsiva com atalhos para **New chat**, **Biblioteca de prompts**, **Criações**, **Chat atual** e **Configurações**. Em telas estreitas, a navegação abre como painel lateral pelo botão no cabeçalho e pode ser fechada pelo fundo de navegação. O menu de três pontos permanece no lado direito do cabeçalho e oferece acesso rápido às configurações e a uma conversa nova. A biblioteca organiza prompts salvos no dispositivo. A lista de chats mantém até 30 conversas recentes localmente; os dados não são sincronizados em nuvem entre aparelhos.

## Abertura de aplicativos, comandos de voz e memória local

Os comandos locais são executados antes de enviar uma pergunta ao modelo. Exemplos: **“Abrir YouTube”**, **“Abrir Spotify”**, **“Tocar Spotify”** e **“Tocar música de [artista] no Spotify”**. No último caso, a DG IA abre a pesquisa correspondente; a reprodução é iniciada pelo usuário no serviço, salvo se uma integração oficial autenticada e compatível for implementada. O plugin Android mantém uma lista explícita de nomes de pacotes conhecidos e o workflow adiciona visibilidade apenas para esses aplicativos. Isso não permite enumerar ou abrir automaticamente todos os apps instalados. O catálogo varia por fabricante, região, versão Android e versão do app.

A interface registra até 100 ações locais de abertura de aplicativo, atalhos web e pesquisas de streaming. Esse registro fica no armazenamento local do aparelho e pode ser apagado pela tela **Histórico de ações**. Não é uma leitura do histórico privado do Chrome, Android ou de outros aplicativos. O histórico de chats é separado e também permanece local.

## Publicação e ativação do Worker

O arquivo `.github/workflows/deploy-worker.yml` disponibiliza publicação manual do Worker. É necessário que um administrador autorizado configure os secrets do GitHub `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`. Para habilitar provedores de texto, também configure um ou mais secrets: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`. O workflow publica `server/worker.js` e aplica os secrets opcionais presentes.

Após a publicação, copie a URL HTTPS gerada pela Cloudflare para a variável de repositório `DG_AI_ENDPOINT`. O workflow de build Android usa essa variável para preencher `www/config.js` no APK. Para uma publicação web, a configuração equivalente também precisa ser definida no processo de hospedagem. O endpoint de diagnóstico `/health` informa se o Worker responde e quais provedores/bindings estão configurados, sem revelar credenciais.

**Estado real:** adicionar o workflow e o código não publica o Worker automaticamente. Sem os secrets de uma conta Cloudflare autorizada, a variável `DG_AI_ENDPOINT` e uma execução bem-sucedida do workflow, o serviço remoto continua desativado. O botão de teste na tela de ajustes ajuda a verificar a ativação depois da configuração.


## Conta Google, Google Drive e edição de imagens

A interface de imagens aceita uma imagem local ou uma imagem selecionada no Google Drive. Para habilitar o Drive, configurar no Google Cloud Console o OAuth Client ID, a Google Picker API, a chave de API e o App ID; solicitar o escopo limitado `https://www.googleapis.com/auth/drive.file` e os escopos básicos de perfil/e-mail. O escopo `drive.file` limita o acesso aos arquivos que o usuário seleciona ou compartilha com o aplicativo; não solicitar acesso irrestrito ao Drive. A tela de consentimento deve explicar a finalidade, e a verificação Google pode ser necessária para distribuição pública.

A autenticação Google serve para identificar a conta e autorizar a seleção de arquivos; ela não concede automaticamente acesso ao modelo de imagens. A geração e edição usam a API Gemini Image no Worker, por meio do secret `GEMINI_API_KEY`. A chave fica somente no servidor. A rota `edit-image` aceita PNG, JPEG e WebP de até aproximadamente 5 MB e retorna a imagem editada. O fluxo depende de OAuth, Picker, endpoint do Worker e secret válidos; ainda precisa de testes reais após a configuração.

Referências oficiais:
- OAuth 2.0: https://developers.google.com/identity/protocols/oauth2/
- Escopos do Drive: https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- Google Picker: https://developers.google.com/workspace/drive/picker/guides/overview
- Edição de imagens com Gemini: https://docs.cloud.google.com/gemini/platform/models/capabilities/gemini-edit-images


## Credenciais centralizadas para todos os usuários

A DG IA pode operar com credenciais administrativas compartilhadas no backend, sem solicitar que cada usuário faça login nos portais da OpenAI, Google ou Anthropic. O fluxo é: aplicativo do usuário → endpoint HTTPS do DG IA → adaptador do provedor escolhido → resposta ao aplicativo. O cliente nunca deve receber a chave secreta.

Configure **uma chave independente por provedor** nos Worker Secrets:
- `OPENAI_API_KEY`: chave de API da OpenAI.
- `GEMINI_API_KEY`: chave de API do Google AI/Gemini.
- `ANTHROPIC_API_KEY`: chave de API da Anthropic/Claude.

Não existe uma única chave que autentique simultaneamente os três fornecedores. Um identificador de projeto ou de cliente Google não substitui uma API key. Não reutilize credenciais que tenham sido publicadas em conversas; revogue-as no painel do fornecedor e gere novas chaves.

O seletor do aplicativo escolhe qual adaptador do Worker será chamado. Os usuários finais não precisam fornecer suas próprias chaves, mas o uso será contabilizado nas contas do administrador que configurou os secrets. O responsável pela DG IA deve controlar custos, cotas e disponibilidade de cada provedor.

**Antes de disponibilizar publicamente:** configure o binding `RATE_LIMITER` (o código atual aplica limite por IP somente se esse binding existir), monitore erros e consumo, defina limites e políticas de uso e considere autenticação/quotas por usuário para impedir que terceiros consumam ilimitadamente os créditos compartilhados. CORS aberto não é controle de acesso. Não publique o endpoint como serviço irrestrito sem essas proteções.

**Estado:** o Worker já contém adaptadores de conversa para OpenAI, Gemini e Claude e verifica a presença dos três secrets em `/health`. Esta documentação não confirma que as chaves foram configuradas, que o Worker foi implantado, nem que uma chamada real funcionou.


## Roblox MPC — criação assistida no Roblox Studio

Foi adicionado o servidor identificado no projeto como **Roblox MPC**, no arquivo `integrations/roblox-mpc/server.mjs`. Tecnicamente, ele usa o protocolo padrão **MCP (Model Context Protocol)**, com transporte stdio e duas ferramentas:
- `roblox_generate_map_script`: produz código Luau para um mapa-base com tema, tamanho e ponto de nascimento opcionais.
- `roblox_generate_game_script`: produz uma estrutura inicial para obby, coleta de moedas, plataforma ou aventura, com dificuldade configurável.

### Execução local
Requisitos: Node.js 18+ e um cliente que suporte Model Context Protocol (MCP).

Na raiz do repositório:
```bash
npm install
npm run mpc:roblox
```

No cliente MCP, cadastre o servidor usando o executável `node` e o caminho absoluto para `integrations/roblox-mpc/server.mjs`. O processo comunica-se por stdio. As ferramentas retornam scripts Luau para inspeção; a pessoa desenvolvedora deve revisar e executar os scripts no Roblox Studio, em uma cópia de teste.

**Limite atual:** este é um servidor local Roblox MPC, implementado sobre o protocolo MCP, não uma integração direta com a sessão do Roblox Studio e ainda não é um cliente MCP embutido na DG IA. A integração interna da DG IA requer implementar descoberta, conexão e chamadas MCP no aplicativo, além de uma interface de permissões/confirmacão para ações de construção. O servidor não publica jogos, não altera experiências online e não acessa credenciais Roblox.


## Interface compartilhada e atualizações multiplataforma

A interface principal está em `www/` e é empacotada pelos destinos Android (Capacitor), Windows, Linux e macOS (Electron), além da versão web hospedada. A barra lateral da direita, o histórico, o comando de atualização e os recursos comuns de voz/imagem são implementados nessa camada compartilhada; portanto, uma alteração em `www/` precisa ser incluída no novo build de cada plataforma para chegar aos instaladores.

Os workflows de compilação correspondentes são:
- `.github/workflows/android-apk.yml`
- `.github/workflows/windows-installer.yml` e `windows-portable.yml`
- `.github/workflows/linux-packages.yml`
- `.github/workflows/macos-build.yml`

Os workflows devem preservar `googleClientId`, `googleApiKey` e `googleAppId` da configuração pública ao preencher `aiEndpoint`. Os segredos de API e de sessão continuam exclusivamente nos secrets do serviço, nunca no aplicativo distribuído.

O botão **Atualizar aplicativo** e o comando “DG IA, atualizar aplicativo” levam à página de Releases do GitHub. Essa navegação informa e abre o pacote adequado; a pessoa usuária ainda confirma o download e a instalação.
