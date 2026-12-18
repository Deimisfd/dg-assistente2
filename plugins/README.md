# Catálogo de plugins da DG IA

Este diretório documenta o modelo de integrações. Um nome listado como exemplo não significa que o plugin esteja conectado.

## Categorias planejadas

| Categoria | Exemplos | Situação |
|---|---|---|
| Provedores de IA | OpenAI, Anthropic, Google Gemini, APIs HTTP compatíveis | Adaptadores individuais necessários |
| Código e repositórios | GitHub | Conector/API e permissões necessárias |
| Produtividade | Google Calendar, Gmail, tarefas e armazenamento | OAuth e permissões necessárias |
| Jogos e criação | Roblox Studio/Luau, Godot, Unity, Unreal | Geração de scripts; não é publicação automática |
| Aplicativos locais | Windows, macOS, Linux e Android | Integrações específicas por sistema |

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
