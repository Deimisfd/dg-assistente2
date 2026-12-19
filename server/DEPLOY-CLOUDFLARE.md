# Publicação da DG IA na Cloudflare

## Secrets obrigatórios

Configure no repositório GitHub, em Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`: token com permissões necessárias para publicar Workers e consultar o subdomínio Workers.
- `CLOUDFLARE_ACCOUNT_ID`: ID da conta Cloudflare.

Credenciais opcionais dos provedores de IA (ficam somente como secrets do Worker):

- `ANTHROPIC_API_KEY`
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`

Não coloque tokens ou chaves em arquivos do repositório, no aplicativo ou em mensagens.

## Publicar e verificar

1. Abra Actions → Deploy DG IA Worker.
2. Selecione Run workflow.
3. Aguarde o job terminar.
4. O resumo da execução informa o endpoint `https://dg-assistente-ia.<subdominio>.workers.dev` e executa `GET /health`.

A execução só é considerada publicada quando o workflow termina com sucesso e o health check responde com `ok: true`.

## Conectar os aplicativos

Copie o endpoint exibido no resumo do workflow e cadastre-o como variável de repositório:

- Nome: `DG_AI_ENDPOINT`
- Valor: URL HTTPS do Worker, sem acrescentar `/health`.

A variável é usada pelos workflows de Android, Windows, Linux e macOS durante a compilação. Execute novamente as compilações depois de configurar a variável para que os aplicativos gerados apontem para o servidor.

## Limites

O health check confirma que o Worker responde e informa quais integrações estão configuradas. Ele não substitui testes funcionais de chat, geração de imagem, voz, áudio ou integrações externas. Workers AI exige o binding `AI`, acesso aos modelos e cota disponível na conta Cloudflare.
