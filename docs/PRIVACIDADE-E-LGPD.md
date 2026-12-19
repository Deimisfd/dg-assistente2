# Política de Privacidade e Proteção de Dados — DG IA

**Versão inicial: 18 de dezembro de 2026**

> **Aviso:** este é um modelo inicial de transparência, não uma certificação de conformidade com a LGPD nem parecer jurídico. Antes da disponibilização pública, o responsável deve preencher os campos indicados, confirmar os fluxos reais de dados, definir prazos de retenção e revisar o texto com orientação jurídica adequada.

## 1. Responsável pelo tratamento

- **Controlador:** [PREENCHER NOME COMPLETO OU RAZÃO SOCIAL DO RESPONSÁVEL PELO SERVIÇO].
- **Contato para privacidade e direitos dos titulares:** [PREENCHER E-MAIL OU CANAL OFICIAL].
- **Encarregado de dados, quando aplicável:** [PREENCHER NOME E CONTATO OU EXPLICAR O CANAL DESIGNADO].

Não publique esta política com os campos acima em aberto. A identidade do controlador e um canal válido de contato devem estar claros para os usuários.

## 2. Dados que podem ser tratados

- **Conta Google:** identificador da conta e endereço de e-mail retornados pelo processo de autenticação, quando habilitado.
- **Segurança da conta:** identificadores de sessão e dados técnicos de autenticação e verificação em duas etapas.
- **Conversas:** textos enviados e respostas. O aplicativo mantém histórico e preferências localmente; quando a sincronização em nuvem está habilitada, conversas podem ser enviadas ao backend e associadas à conta.
- **Conteúdo enviado voluntariamente:** documentos, imagens, prompts e outros conteúdos escolhidos para recursos de IA.
- **Áudio e microfone:** áudio pode ser capturado ou processado quando a pessoa ativa recursos de voz. O processamento depende do navegador, sistema operacional e provedor configurado.
- **Dados técnicos:** informações necessárias ao funcionamento, segurança, diagnóstico e prevenção de abuso, conforme os registros efetivamente habilitados.

A DG IA não deve solicitar dados que não sejam necessários à finalidade informada. Evite inserir dados sensíveis ou dados de terceiros em prompts e arquivos sem necessidade legítima e proteção adequada.

## 3. Finalidades

Autenticar e proteger contas; processar solicitações de IA; manter preferências e histórico; permitir recursos de voz, imagem e documentos quando escolhidos; manter segurança e diagnosticar falhas; responder a solicitações dos titulares.

## 4. Bases legais

O controlador deverá definir e documentar a hipótese legal de cada finalidade conforme os arts. 7º e, se houver dados sensíveis, 11 da Lei nº 13.709/2018. Podem ser relevantes, conforme o contexto, execução de contrato, consentimento, obrigação legal ou regulatória e legítimo interesse após avaliação apropriada. Esta política não declara que uma única base legal cobre todas as operações.

## 5. Compartilhamento e fornecedores

Quando um recurso é utilizado, dados necessários podem ser enviados aos fornecedores de infraestrutura ou do modelo escolhido. A configuração do projeto prevê serviços como Google para autenticação, Cloudflare para o Worker e provedores de IA selecionados pelo administrador. O responsável deve manter a lista atualizada dos fornecedores realmente ativados, contratos, locais de tratamento e mecanismos legais de transferência internacional.

Os conectores de música exibidos na interface não significam que uma conta já esteja conectada. Nenhum conector deve receber credenciais ou permissões sem fluxo oficial, informado e iniciado pela pessoa usuária.

## 6. Armazenamento e retenção

Preferências e conversas podem ser armazenadas no dispositivo. Se a sincronização em nuvem estiver ativa, partes do histórico podem ser armazenadas no backend associado à conta. Dados de autenticação e verificação em duas etapas também podem ser mantidos no servidor.

**Prazo de retenção:** [DEFINIR E PUBLICAR PRAZOS POR CATEGORIA, INCLUINDO HISTÓRICO, REGISTROS DE SEGURANÇA, ARQUIVOS TEMPORÁRIOS E DADOS DE AUTENTICAÇÃO]. A eliminação pode estar sujeita a obrigações legais e limitações técnicas. Não prometa exclusão imediata de cópias de segurança sem confirmar que o sistema a executa.

## 7. Segurança

O projeto prevê HTTPS, autenticação, verificação em duas etapas e armazenamento de credenciais administrativas em secrets do servidor. A presença dessas funcionalidades no código não garante, isoladamente, segurança ou implantação correta. O responsável deve manter controles de acesso, atualizar dependências, revisar permissões, proteger backups e tratar incidentes conforme a lei.

## 8. Direitos dos titulares

Nos termos do art. 18 da LGPD, podem ser solicitados, conforme aplicável: confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários ou tratados irregularmente, portabilidade, informação sobre compartilhamentos e revogação do consentimento. Os pedidos devem ser encaminhados ao contato da seção 1.

## 9. Crianças e adolescentes

O tratamento deve observar o melhor interesse e o art. 14 da LGPD, além das demais normas aplicáveis. Antes de oferecer a DG IA a esse público, o controlador deve definir medidas adequadas à idade, transparência acessível, participação dos responsáveis quando exigida e salvaguardas específicas.

## 10. Cookies e armazenamento local

A interface utiliza armazenamento local para preferências e histórico. O site pode carregar bibliotecas e fontes de terceiros conforme a configuração publicada. O responsável deve verificar os recursos efetivamente carregados, documentar cookies e tecnologias semelhantes e oferecer escolhas quando exigidas.

## 11. Alterações

Atualizações devem refletir mudanças nos recursos, fornecedores ou obrigações legais. Informar a versão e a data da política e comunicar mudanças relevantes às pessoas afetadas.

## 12. Referências legais — somente LGPD e ANPD

- **Lei nº 13.709/2018 — Lei Geral de Proteção de Dados Pessoais (LGPD):** [consultar texto compilado no Portal do Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm).
- **Lei nº 15.352/2026 — atualização da estrutura da Agência Nacional de Proteção de Dados (ANPD):** altera a LGPD para dispor sobre a Agência Nacional de Proteção de Dados. [Consultar texto oficial no Portal do Planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15352.htm).

A lista de referências legais desta página contém somente essas duas normas. A Lei nº 15.352/2026 não é uma “lei da ANPD” isolada: é uma lei que, entre outros assuntos, altera a LGPD e dispõe sobre a Agência Nacional de Proteção de Dados. A inclusão dessas referências não significa que o aplicativo tenha sido aprovado, certificado ou auditado pela ANPD, nem comprova conformidade com a LGPD.

## Checklist antes do lançamento público

- [ ] Preencher controlador, contato de privacidade e encarregado, quando aplicável.
- [ ] Mapear e testar todos os dados enviados ao Worker e a cada fornecedor.
- [ ] Definir bases legais e prazos de retenção por finalidade.
- [ ] Implementar e testar solicitações de acesso, correção e exclusão.
- [ ] Revisar cookies, transferências internacionais, segurança e dados de crianças/adolescentes.
- [ ] Submeter política e produto a revisão jurídica e de segurança.
