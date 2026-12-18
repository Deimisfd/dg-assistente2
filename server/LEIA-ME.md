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
- Quem usar o app gasta o crédito da sua conta da Anthropic. Acompanhe o uso no painel da Anthropic.
