# Portfólio comercial de Bruno Vieira Santos

Vitrine de sites institucionais, landing pages, catálogos digitais, agentes de IA, sistemas sob medida e reformulação de sites. HTML, CSS e módulos JavaScript, sem dependências de execução ou build.

## Visualizar localmente

Na pasta do projeto, execute `python -m http.server 4178 --bind 127.0.0.1` e abra `http://127.0.0.1:4178/`. Use HTTP: abrir diretamente por `file://` pode bloquear os módulos JavaScript. Conteúdo e links continuam disponíveis sem JavaScript.

## Organização

- `index.html`: conteúdo, serviços, projetos, perguntas frequentes e contatos.
- `assets/css/style.css`: fontes locais, identidade visual e responsividade.
- `assets/js/main.mjs`: navegação e carregamento independente da experiência visual.
- `assets/js/experience.mjs`: entrada da marca, profundidade discreta da vitrine, transições de capítulos, progresso de leitura, seção ativa e estados de falha das prévias. Não bloqueia o conteúdo.
- `assets/js/premium/`: módulos do Premium Web Starter; a navegação usa PremiumNavigation. HeroReveal da primeira versão foi preservado, mas não é inicializado.
- `assets/img/`: capturas locais dos projetos e retrato otimizado.
- `assets/fonts/`: Bricolage Grotesque e Manrope, com licenças SIL Open Font License incluídas.

Os projetos são apresentados como exemplos de soluções; o site não atribui métricas comerciais, depoimentos ou relações de contratação não documentadas. O Bruno Santos Dev é meu portfólio pessoal de desenvolvedor, publicado em domínio próprio. A fotografia original `foto de perfil.jpg` foi preservada.

## Validação de navegador

Requer Node.js 20+ e Playwright/Chromium disponíveis no ambiente de desenvolvimento. Execute `node tests/browser.cjs`. Se o módulo estiver fora do projeto, informe seu caminho em `PLAYWRIGHT_MODULE_PATH`; para um Chromium existente, use `PLAYWRIGHT_EXECUTABLE_PATH`. O teste usa um servidor temporário, valida navegação e contatos sem enviar mensagens e não instala dependências.

Cobertura: menu móvel e Escape, retorno de foco, clique externo, fechamento por âncora, quatro larguras de tela, indicador de leitura, seção ativa, movimento reduzido inclusive ao vivo, FAQ, seis projetos, contatos contextuais, imagens locais e conteúdo sem JavaScript.

As fontes são servidas localmente. A família Bricolage Grotesque usa a instância 600, necessária aos títulos, para reduzir o download. O hero possui variantes responsivas; as imagens abaixo da primeira tela continuam sob demanda. O movimento não usa loader, porcentagem de carga ou espera artificial. O título e os contatos permanecem visíveis durante o carregamento.

O domínio de publicação não foi fixado: canonical, sitemap e imagem social com URL absoluta devem ser definidos quando o endereço definitivo for confirmado. Nenhum deploy é necessário para a prévia local.
