# Serviço de IA do DG (sem chave no app)

O app não pede chave de API. A IA responde por este serviço, e a chave fica só aqui.

## Colocar no ar (uma vez)

1. Crie uma conta gratuita em cloudflare.com e instale o Wrangler: `npm i -g wrangler`.
2. Nesta pasta (`server`), rode: `wrangler login` e depois `wrangler deploy`.
3. Guarde a sua chave como segredo (ela nunca vai para o GitHub nem para o app):
   `wrangler secret put ANTHROPIC_API_KEY`
4. O deploy mostra um endereço como `https://dg-assistente-ia.SEU-USUARIO.workers.dev`.
5. No GitHub: **Settings → Secrets and variables → Actions → Variables → New repository variable**.
   Nome: `DG_AI_ENDPOINT`. Valor: o endereço do passo 4.
6. Rode **Actions → Compilar DG → Run workflow**. Os novos APK e EXE já saem com a IA ligada.

## Segurança e custo

- A chave fica como segredo do Worker. Não aparece no APK, no EXE nem no repositório.
- O serviço limita o tamanho da conversa e da resposta e, com o binding `RATE_LIMITER`, o número de pedidos por IP.
- Quem usar o app consome a cota/créditos do provedor selecionado, conforme sua conta e plano. Acompanhe o uso e configure limites nos painéis dos respectivos fornecedores.

## Geração de imagens com Cloudflare Workers AI

O Worker também oferece geração de imagens usando o modelo
`@cf/black-forest-labs/flux-1-schnell`. Para habilitá-la:

1. No projeto do Worker, adicione um binding **Workers AI** com o nome `AI`.
2. Publique novamente o Worker.
3. Configure `DG_AI_ENDPOINT` nas variáveis do GitHub Actions com a URL pública do Worker.
4. Gere novos APK e instaladores pelo workflow para incluir o endpoint no aplicativo.

A função recebe `{ "action": "generate-image", "prompt": "descrição" }` e devolve uma imagem em Data URI. O prompt tem limite de 2.048 caracteres. A geração depende da disponibilidade, limites e eventuais custos/créditos do Workers AI. Não coloque tokens Cloudflare no aplicativo ou no repositório.


## Seleção multimodelo

Na aba Ajustes, o usuário pode selecionar OpenAI, Gemini ou Claude. O aplicativo envia apenas o identificador do provedor e o histórico textual ao Worker. O Worker usa o secret correspondente e não devolve credenciais ao dispositivo. Se o secret do provedor escolhido não existir, a API responde com status 503 e mensagem de configuração ausente.

Depois de adicionar secrets, publique novamente com `wrangler deploy`. Em seguida, faça testes de fumaça com cada provedor habilitado e confirme limites, cobrança e disponibilidade dos modelos na documentação oficial do fornecedor. A implementação inicial é somente texto; não representa ainda acesso à web, visão, anexos ou execução de ferramentas.
