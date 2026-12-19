# Produção de mídia na DG IA

Este documento separa recursos efetivamente conectados de recursos de planejamento, para não confundir um prompt ou roteiro com um arquivo de mídia final.

## Imagens

A geração e a edição de imagens são encaminhadas ao Cloudflare Worker e ao modelo de imagem Gemini configurado no servidor. O serviço precisa ter `DG_AI_ENDPOINT` publicado e o secret `GEMINI_API_KEY` válido. O Worker acrescenta instruções de direção de arte para melhorar foco, composição, perspectiva, iluminação, coerência e preservação dos elementos que não foram pedidos para alterar.

Pedidos claros ajudam: descreva o assunto, ambiente, estilo, enquadramento, paleta, iluminação e proporção desejada. Para edição, diga exatamente o que deve mudar e o que deve permanecer igual.

## Áudio

A função de áudio atualmente conectada é principalmente **síntese de fala**: ler respostas e textos em voz alta. Os caminhos disponíveis dependem dos secrets e dos modelos habilitados no Worker (Cloudflare Workers AI, OpenAI TTS ou Gemini TTS), ou da voz instalada no próprio aparelho.

Isso não é geração de música, efeitos sonoros ou mixagem. Para uma faixa musical, é necessário integrar um provedor próprio de música, com autorização e credenciais mantidas no servidor.

## Vídeo

O repositório ainda não contém uma integração de geração/renderização de vídeo final (MP4). A DG IA pode ajudar a preparar:
- roteiro com cenas e duração estimada;
- storyboard e descrição visual por tomada;
- texto de narração e legendas;
- lista de planos, transições e trilha/efeitos sugeridos;
- prompts para uma ferramenta externa de vídeo.

Um vídeo só deve ser apresentado como concluído quando um provedor de vídeo estiver integrado, o arquivo tiver sido efetivamente renderizado e o resultado tiver sido validado.

## Próxima etapa técnica para mídia completa

1. Escolher um provedor de imagem/vídeo/áudio e confirmar os modelos e formatos disponíveis.
2. Implementar adaptadores separados no Worker para cada serviço.
3. Guardar tokens e chaves somente em Cloudflare Secrets.
4. Validar tamanho, duração, formato, limites de custo e moderação.
5. Criar testes de integração e armazenamento temporário de arquivos.
6. Só então ativar os botões de geração final de vídeo ou música no aplicativo.
