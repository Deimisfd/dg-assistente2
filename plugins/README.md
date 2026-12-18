# Catálogo de plugins da DG IA

**Importante:** os 15 serviços abaixo são opções para integração. A presença nesta lista não significa que o plugin esteja implementado, conectado, autenticado ou testado.

| Nº | Serviço | Uso possível | Situação |
|---:|---|---|---|
| 1 | OpenAI | Modelos de IA por API | Endpoint/adaptador e credenciais necessários |
| 2 | Anthropic Claude | Modelos de IA por API | Adaptador e credenciais necessários |
| 3 | Google Gemini | Modelos de IA por API | Adaptador e credenciais necessários |
| 4 | Microsoft Copilot | Recursos Microsoft disponíveis por APIs oficiais | Não conectado por padrão |
| 5 | Mistral AI | Modelos de IA por API | Adaptador e credenciais necessários |
| 6 | DeepSeek | Modelos de IA por API | Adaptador e credenciais necessários |
| 7 | Groq | Inferência por API | Adaptador e credenciais necessários |
| 8 | OpenRouter | Roteamento entre modelos | Adaptador e credenciais necessários |
| 9 | Hugging Face | Modelos e inferência hospedada | Adaptador e permissões necessários |
| 10 | GitHub | Repositórios, issues, PRs e Actions | API/OAuth e permissões necessárias |
| 11 | GitLab | Repositórios e pipelines | Adaptador e permissões necessários |
| 12 | Google Workspace | Gmail, Drive e Calendar | OAuth e APIs necessárias |
| 13 | Microsoft 365 | Outlook, OneDrive e Calendar | OAuth e APIs necessárias |
| 14 | Discord | Bots e comunidades | Bot/API e permissões necessárias |
| 15 | Slack | Mensagens e espaços de trabalho | OAuth e permissões necessárias |

## Criação de jogos e aplicativos

A DG IA também pode auxiliar na criação de scripts e projetos para Roblox Studio (Luau), Godot, Unity, Unreal Engine, jogos web e aplicativos Android, Windows, macOS e Linux. Geração de código não equivale a compilar, testar ou publicar automaticamente.

## Contrato mínimo de um plugin

Cada plugin deve documentar:
- nome, versão e fornecedor;
- permissões solicitadas;
- configuração sem segredos no repositório;
- comandos aceitos e formato de resposta;
- tratamento de erros, limites e timeout;
- como desativar e remover o plugin.

## Ações sensíveis

Exigir confirmação explícita antes de excluir arquivos, apagar aplicativos, publicar conteúdo, enviar mensagens, fazer commits, alterar permissões ou modificar configurações do sistema.

## Segredos

Nunca inclua tokens, chaves de API, senhas ou arquivos de credenciais nos commits. Utilize GitHub Actions Secrets, variáveis de ambiente ou o cofre seguro do sistema operacional.
