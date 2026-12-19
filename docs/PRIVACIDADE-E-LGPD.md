# Política de Privacidade e Proteção de Dados — DG IA

**Versão inicial: 19 de dezembro de 2026**

> **STATUS DO PROJETO: EM DESENVOLVIMENTO.** O DG IA ainda não é uma versão final; recursos podem estar incompletos, instáveis, indisponíveis ou apresentar erros. Os fluxos de dados descritos abaixo são condicionais e precisam ser confirmados contra a implantação real antes de oferecer o serviço ao público.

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
- **Dados técnicos:** informações necessárias ao funcionamento, segurança, diagnóstico e prevenção de abuso, conforme os registros efetivamente habilitados. O Worker usa o endereço IP recebido da infraestrutura Cloudflare como chave de limitação de solicitações quando o limitador está configurado; o código do DG IA não usa esse IP para descobrir ou exibir endereço, coordenadas ou localização precisa. A infraestrutura do provedor pode processar dados de rede conforme seus próprios termos.

A DG IA não deve solicitar dados que não sejam necessários à finalidade informada. Evite inserir dados sensíveis ou dados de terceiros em prompts e arquivos sem necessidade legítima e proteção adequada.

**Localização e fuso horário:** o aplicativo não solicita permissão de GPS e não coleta coordenadas, endereço residencial ou localização precisa do dispositivo. Para pesquisas no Google Maps, usa somente o país selecionado manualmente como referência ampla; a pessoa pode ajustar a região diretamente no Maps. A indicação “Região de demonstração” é fictícia e não representa a localização de quem entrou na conta. O fuso horário também é selecionado nas configurações, sem geolocalização automática.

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

**Limitação de tentativas de autenticação:** o Worker passou a prever dois limitadores Cloudflare para as rotas de login Google e verificação em duas etapas: um por IP e outro por identificador estável da conta Google validada. Cada um está configurado para 10 tentativas por janela de 60 segundos e responde temporariamente com HTTP 429 quando o limite é excedido. O limite por IP pode afetar temporariamente pessoas que compartilham a mesma rede; ele não deve ser tratado como prova de abuso nem como motivo automático para banimento. O limitador por conta protege tentativas repetidas na mesma conta, mas não identifica se contas Google distintas pertencem à mesma pessoa. A ativação efetiva depende do deploy e da confirmação dos bindings no endpoint de saúde.


O projeto prevê HTTPS, autenticação, verificação em duas etapas e armazenamento de credenciais administrativas em secrets do servidor. A presença dessas funcionalidades no código não garante, isoladamente, segurança ou implantação correta. O responsável deve manter controles de acesso, atualizar dependências, revisar permissões, proteger backups e tratar incidentes conforme a lei.

## 8. Direitos dos titulares

Nos termos do art. 18 da LGPD, podem ser solicitados, conforme aplicável: confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários ou tratados irregularmente, portabilidade, informação sobre compartilhamentos e revogação do consentimento. Os pedidos devem ser encaminhados ao contato da seção 1.

## 9. Crianças e adolescentes

O tratamento deve observar o melhor interesse e o art. 14 da LGPD, além das demais normas aplicáveis. Antes de oferecer a DG IA a esse público, o controlador deve definir medidas adequadas à idade, transparência acessível, participação dos responsáveis quando exigida e salvaguardas específicas.

## 10. Cookies e armazenamento local

A interface utiliza armazenamento local para preferências e histórico. O site pode carregar bibliotecas e fontes de terceiros conforme a configuração publicada. O responsável deve verificar os recursos efetivamente carregados, documentar cookies e tecnologias semelhantes e oferecer escolhas quando exigidas.

## 11. Alterações

Atualizações devem refletir mudanças nos recursos, fornecedores ou obrigações legais. Informar a versão e a data da política e comunicar mudanças relevantes às pessoas afetadas.

## 12. Origem brasileira e aplicação internacional

O DG IA é um projeto brasileiro de inteligência artificial, desenvolvido no Brasil. A origem do projeto não significa que apenas a legislação brasileira seja relevante: normas de outros países ou regiões podem alcançar o serviço conforme a forma de oferta, o público, a atividade do controlador, os dados tratados e os vínculos territoriais previstos em cada lei.

Esta política apresenta um **mapa inicial, não exaustivo**. Não existe uma lista estática capaz de enumerar com segurança todas as leis nacionais, estaduais, regionais, municipais e setoriais do mundo. A equipe responsável deve manter um inventário atualizado para cada mercado em que decidir oferecer ou promover o serviço. A inclusão de uma referência não significa que ela se aplique automaticamente nem comprova conformidade.

### 12.1 Brasil

A principal referência brasileira de proteção de dados pessoais é a **Lei nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais — LGPD)**. Também devem ser consideradas as alterações e normas complementares aplicáveis, incluindo a **Lei nº 13.853/2019**, a **Lei nº 15.352/2026** (que altera dispositivos da LGPD relativos à ANPD, entre outros assuntos) e os atos normativos vigentes da ANPD. Entre as resoluções relevantes, conforme o tema, estão: **Resolução CD/ANPD nº 1/2021** (fiscalização e processo sancionador), **nº 2/2022** (agentes de pequeno porte, com alterações), **nº 4/2023** (dosimetria e sanções), **nº 18/2024** (atuação do encarregado), **nº 19/2024** (transferências internacionais) e **nº 32/2026** (reconhecimento da União Europeia como organismo internacional com grau adequado de proteção para transferências internacionais). A inclusão dessas referências não significa que todas se apliquem a toda operação nem certifica conformidade.

Fonte oficial: [LGPD — texto compilado no Portal do Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) · [ANPD](https://www.gov.br/anpd/pt-br).

### 12.2 Estados Unidos

Os Estados Unidos não possuem uma única lei federal geral que cubra todo o tratamento de dados pessoais em todos os contextos. Podem ser relevantes leis federais setoriais e de proteção de grupos específicos, regras da Federal Trade Commission e leis estaduais, dependendo do serviço e das atividades realizadas.

Referências que devem ser avaliadas quando os critérios legais forem atendidos:
- **COPPA** — Children's Online Privacy Protection Act e regra da FTC, para serviços direcionados a menores de 13 anos ou que tenham conhecimento real de coleta de informações pessoais dessa faixa etária.
- **CCPA**, conforme alterada pela **CPRA**, para empresas que atendam aos critérios legais de atividade e porte/volume de dados na Califórnia.
- **Leis estaduais abrangentes de privacidade**, incluindo as normas de estados que tenham aprovado legislação própria, com vigência, limites e direitos que variam por estado.
- **Leis federais setoriais**, como a **FTC Act** e, somente se a atividade e a entidade estiverem no âmbito regulado, **COPPA**, **HIPAA**, **GLBA**, **FCRA** e outras normas pertinentes.
- **Regras estaduais e federais sobre segurança, notificações de incidentes, consumidores, publicidade, menores e inteligência artificial**, conforme o produto, público e localidade.

Fontes oficiais: [FTC — COPPA](https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa) · [California Attorney General — CCPA](https://oag.ca.gov/privacy/ccpa) · [California Privacy Protection Agency](https://cppa.ca.gov/) · [FTC Act](https://www.ftc.gov/legal-library/browse/statutes/federal-trade-commission-act) · [U.S. Department of Health and Human Services — HIPAA](https://www.hhs.gov/hipaa/index.html) · [Consumer Financial Protection Bureau](https://www.consumerfinance.gov/).

### 12.3 União Europeia e Espaço Econômico Europeu

Quando houver incidência territorial, avaliar o **Regulamento Geral sobre a Proteção de Dados — GDPR (Regulamento UE 2016/679)**, as regras nacionais complementares, a legislação de privacidade em comunicações eletrônicas (incluindo a Diretiva ePrivacy e sua implementação nacional), as regras de consumo e segurança digital e o **Regulamento de Inteligência Artificial — AI Act (Regulamento UE 2024/1689)**, conforme o papel e o risco do sistema. O AI Act tem aplicação escalonada; é necessário conferir as datas e obrigações aplicáveis no momento do lançamento.

Fontes oficiais: [Comissão Europeia — quadro jurídico de proteção de dados](https://commission.europa.eu/law/law-topic/data-protection/legal-framework-eu-data-protection_en) · [EUR-Lex — GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [EUR-Lex — AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).

### 12.4 Reino Unido

Avaliar o **UK GDPR**, o **Data Protection Act 2018**, as regras de privacidade e comunicações eletrônicas (PECR) e demais normas de consumo, segurança e serviços digitais que possam alcançar o produto.

Fontes oficiais: [legislação britânica — Data Protection Act 2018](https://www.legislation.gov.uk/ukpga/2018/12/contents) · [ICO — guia de proteção de dados](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/).

### 12.5 Outros países e regiões

Conforme a disponibilidade do serviço e os critérios de aplicação, o inventário jurídico deve avaliar, entre outras, as seguintes referências — sem limitar-se a elas:

- **Canadá:** PIPEDA e leis provinciais, como a legislação de privacidade de Quebec.
- **México:** legislação federal de proteção de dados pessoais aplicável a particulares.
- **Argentina:** Lei 25.326 de proteção de dados pessoais.
- **Chile:** Lei 19.628 e alterações, incluindo a Lei 21.719, observadas suas regras de vigência.
- **Colômbia:** Lei 1581/2012 e regulamentação.
- **Uruguai:** Lei 18.331 e regulamentação.
- **Austrália:** Privacy Act 1988 e Australian Privacy Principles.
- **Nova Zelândia:** Privacy Act 2020.
- **Japão:** Act on the Protection of Personal Information (APPI).
- **Coreia do Sul:** Personal Information Protection Act (PIPA).
- **China:** Personal Information Protection Law (PIPL), Data Security Law e Cybersecurity Law, conforme o tratamento e a presença no mercado.
- **Índia:** Digital Personal Data Protection Act 2023 e regras aplicáveis, considerando sua entrada em vigor e implementação.
- **Singapura:** Personal Data Protection Act (PDPA).
- **África do Sul:** Protection of Personal Information Act (POPIA).
- **Suíça:** Federal Act on Data Protection (FADP).
- **Turquia:** Personal Data Protection Law No. 6698 (KVKK).
- **Israel:** Protection of Privacy Law e regulamentos aplicáveis.
- **Demais países:** leis locais de dados pessoais, privacidade, cibersegurança, consumidores, publicidade, crianças, transferência internacional e inteligência artificial, quando aplicáveis.

Para ampliar e revisar o inventário por país, consulte também o [DLA Piper — Data Protection Laws of the World](https://www.dlapiperdataprotection.com/), como ferramenta comparativa secundária. Confirme sempre a redação, a vigência e a interpretação em fontes oficiais do país e com assessoria jurídica local.

### 12.6 Critério de aplicabilidade e atualização

Antes de disponibilizar o DG IA em um território, o responsável deve avaliar: (a) quem oferece e controla o serviço; (b) se há estabelecimento, oferta direcionada ou monitoramento de pessoas naquele território; (c) quais dados são tratados e para quais finalidades; (d) se há dados de crianças, dados sensíveis ou setores regulados; (e) quais fornecedores e transferências internacionais estão envolvidos; e (f) quais obrigações de aviso, consentimento, direitos, segurança, retenção, incidentes e representação local são exigidas.

A lista deverá ser revisada antes de cada nova expansão territorial e sempre que houver alteração legal relevante. Não se declara que o DG IA cumpre todas as leis do mundo, que está aprovado por autoridades estrangeiras ou que uma simples menção legal substitui a implementação técnica e a avaliação jurídica.

## 12.7 Referências adicionais: União Europeia, Reino Unido e Canadá

- **União Europeia — GDPR (Regulamento (UE) 2016/679):** estabelece regras de proteção de dados pessoais. Pode alcançar organizações fora da UE quando se enquadram nos critérios territoriais do artigo 3º, como oferecer bens ou serviços a pessoas na UE ou monitorar seu comportamento na UE. [Texto oficial no EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/) · [explicação oficial da Comissão Europeia sobre o âmbito de aplicação](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/application-gdpr_en).
- **Reino Unido — UK GDPR e Data Protection Act 2018:** formam parte do quadro britânico de proteção de dados; a aplicação depende dos vínculos territoriais e das atividades abrangidas. [Orientação oficial GOV.UK](https://www.gov.uk/data-protection) · [Data Protection Act 2018](https://www.legislation.gov.uk/ukpga/2018/12/contents).
- **Canadá — PIPEDA (Personal Information Protection and Electronic Documents Act):** lei federal aplicável a determinadas organizações privadas e atividades comerciais, incluindo situações interprovinciais ou internacionais; a incidência deve ser analisada considerando também leis provinciais. [Office of the Privacy Commissioner of Canada](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/).

A presença destas referências não significa que todas se aplicam ao DG IA, nem que o serviço esteja em conformidade com elas. A análise deve considerar o controlador, os usuários atendidos, a atividade, os fluxos de dados e a legislação local vigente.

## 13. Funcionamento multiplataforma

As obrigações decorrem do tratamento de dados e das leis aplicáveis, não do nome ou da versão do sistema operacional. A política e os controles devem abranger Android, Windows, Linux, macOS e web. Cada versão precisa ser testada para permissões, armazenamento local, exclusão de dados, atualizações e comunicação com o backend. Não é possível garantir conformidade em versões futuras ou sistemas não testados.

## 14. Pontos que ainda exigem decisão e validação do controlador

- Identificar publicamente o controlador e disponibilizar um canal de privacidade funcional.
- Definir finalidade e base legal de cada fluxo, inclusive login Google, histórico sincronizado, áudio, anexos e provedores de IA.
- Definir prazos de retenção e rotinas reais de eliminação para dados locais, Durable Objects, registros operacionais e cópias de segurança.
- Confirmar contratos, subprocessadores, localização dos dados e mecanismos legais de transferência internacional.
- Avaliar público, faixas etárias e regras de proteção de crianças e adolescentes nos territórios atendidos.
- Mapear leis federais, estaduais, regionais e setoriais de cada mercado antes de oferecer ou promover o serviço nele.
- Testar solicitações de acesso, correção e exclusão de ponta a ponta em cada cliente e no servidor.
- Submeter política, produto, segurança e expansão internacional a revisão jurídica especializada.

## 15. Referência brasileira e fontes internacionais

- **Brasil — Lei nº 13.709/2018 (LGPD):** [texto compilado oficial](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm).
- **ANPD:** [portal oficial](https://www.gov.br/anpd/pt-br).
- **União Europeia — GDPR:** [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj).
- **União Europeia — AI Act:** [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).
- **Reino Unido — Data Protection Act 2018:** [legislation.gov.uk](https://www.legislation.gov.uk/ukpga/2018/12/contents).
- **Estados Unidos — COPPA:** [FTC](https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa).
- **Estados Unidos — Califórnia CCPA/CPRA:** [California Attorney General](https://oag.ca.gov/privacy/ccpa) e [California Privacy Protection Agency](https://cppa.ca.gov/).
- **Comparação internacional:** [DLA Piper — Data Protection Laws of the World](https://www.dlapiperdataprotection.com/).

As fontes comparativas auxiliam a localizar normas, mas não substituem o texto oficial, a análise de vigência ou a avaliação jurídica local. A inclusão destas referências não constitui certificação, aprovação governamental ou garantia de conformidade.

## Checklist antes do lançamento público

- [ ] Preencher controlador, contato de privacidade e encarregado, quando aplicável.
- [ ] Mapear e testar todos os dados enviados ao Worker e a cada fornecedor.
- [ ] Definir bases legais e prazos de retenção por finalidade.
- [ ] Implementar e testar solicitações de acesso, correção e exclusão.
- [ ] Revisar cookies, transferências internacionais, segurança e dados de crianças/adolescentes.
- [ ] Avaliar a legislação aplicável em cada país, estado ou região em que o serviço será oferecido.
- [ ] Testar a exclusão de dados locais e sincronizados em Android, Windows, Linux, macOS e web.
- [ ] Submeter política e produto a revisão jurídica e de segurança.


## 16. Inventário internacional por jurisdição

A lista detalhada com quatro referências legais selecionadas por cada jurisdição solicitada está em [Mapa internacional de referências legais](MAPA-LEGAL-INTERNACIONAL.md). Ela diferencia leis gerais, setoriais, estaduais/provinciais e normas com vigência escalonada. A seleção é informativa e não representa todas as leis existentes nem afirma que todas se aplicam ao DG IA.


## 17. Verificação de identidade, biometria e medidas de conta

O DG IA não estabelece, nesta política, coleta obrigatória e universal de reconhecimento facial, impressão digital ou CPF/documento nacional. Esses dados não devem ser solicitados por padrão. Antes de qualquer recurso de verificação de identidade, o controlador deverá documentar finalidade específica, necessidade, proporcionalidade, base legal, retenção, segurança, fornecedores, transferências internacionais e alternativas menos invasivas. Dados biométricos usados para identificar uma pessoa podem receber proteção reforçada em diversas jurisdições.

Se uma verificação de idade ou identidade vier a ser necessária em um mercado específico, deverá ser implementada somente após análise jurídica e técnica local, com coleta mínima, transparência, controles de acesso, prazo de eliminação e alternativa adequada quando disponível. Não reutilizar os dados para publicidade, perfilamento ou treinamento de modelos sem fundamento separado e informação clara.

A conta não será desativada automaticamente e sem revisão apenas por uma detecção ou denúncia. Medidas de segurança devem ser proporcionais ao risco, documentadas e acompanhadas de aviso e canal de contestação quando isso não comprometer investigação, segurança ou obrigação legal. Suspensão emergencial pode ser temporária e sujeita a revisão.
