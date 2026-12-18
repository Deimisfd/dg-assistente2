# Plugins e serviços compatíveis com a DG IA

A DG IA oferece atalhos de navegação e pesquisa para serviços de música, vídeo e desenvolvimento. Um atalho abre o site oficial; não significa acesso autenticado à conta, reprodução embutida ou integração completa por API.

## Música e áudio
- Spotify — abrir e pesquisar músicas/artistas.
- Apple Music — abrir e pesquisar catálogo.
- Deezer — abrir e pesquisar catálogo.
- TIDAL — abrir serviço.
- SoundCloud — abrir e pesquisar.
- Amazon Music — abrir serviço.
- YouTube Music — abrir e pesquisar.

## Filmes, séries e streaming ao vivo
- Netflix, Prime Video, Disney+, Max, Paramount+, Globoplay, MUBI, Pluto TV, Discovery+, Telecine e Crunchyroll.
- Twitch e YouTube para canais e transmissões.

## Desenvolvimento
- GitHub — abrir e pesquisar repositórios públicos. Operações autenticadas (issues, pull requests, commits, Actions) exigem OAuth/API, permissões mínimas e confirmação antes de alterações.

## Voz
A opção **Ajustes → Voz → Falar respostas e resultados** está ativada por padrão em instalações novas. A DG IA usa a síntese de voz disponível no Android, Windows ou navegador para ler respostas e confirmações de resultados gerados. A voz e o idioma dependem do dispositivo. Não é geração neural remota nem narração automática dos arquivos multimídia.

## Integrações completas ainda dependem de autorização
- Spotify Web API oferece pesquisa de catálogo, gestão de playlists e controle de reprodução com autorização e escopos adequados. Consulte a documentação oficial: https://developer.spotify.com/documentation/web-api
- Apple Music API/MusicKit permite consultar catálogo e, com autorização, trabalhar com biblioteca e playlists: https://developer.apple.com/documentation/AppleMusicAPI
- TIDAL disponibiliza API/SDK com capacidades e condições específicas: https://developer.tidal.com/documentation/api-sdk/api-sdk-overview
- Netflix e outros serviços de vídeo não devem ser tratados como APIs abertas de reprodução. Só integrar operações oficialmente documentadas e autorizadas.

## Segurança
Não colocar tokens, senhas ou chaves no código, no navegador ou em commits. Usar OAuth e armazenamento seguro no backend. Não executar ações que alterem contas ou publiquem conteúdo sem confirmação explícita.
