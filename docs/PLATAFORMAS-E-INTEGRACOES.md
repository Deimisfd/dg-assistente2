# Plataformas e integrações — DG IA

## Compatibilidade prevista — revisão 18/12/2026

| Plataforma | Alvo do projeto | Observações |
|---|---|---|
| Android | Android 8.0 (API 26) ou superior | O workflow define `minSdkVersion 26`; recursos específicos ainda dependem do fabricante e das permissões; recursos de voz dependem do aparelho e dos serviços instalados. |
| Windows | Windows 10 ou superior (Electron 33) | Windows 8/8.1 não são suportados pelo Electron 33 usado atualmente; suporte legado exigiria uma versão separada e testes próprios. |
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
