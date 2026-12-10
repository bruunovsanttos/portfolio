# Portfólio comercial de Bruno Vieira Santos

Vitrine de sites institucionais, landing pages, catálogos digitais, agentes de IA, sistemas sob medida e reformulação de sites. HTML, CSS e módulos JavaScript, sem dependências de execução ou build.

## Visualizar localmente

Na pasta do projeto, execute `python -m http.server 4178 --bind 127.0.0.1` e abra [http://127.0.0.1:4178/](http://127.0.0.1:4178/). No Windows, use `py` se o comando `python` não estiver disponível.

Use HTTP para carregar os módulos JavaScript. Sem JavaScript, os conteúdos, a navegação e os links continuam disponíveis.

## Organização

- `index.html`: conteúdo, serviços, projetos, perguntas frequentes e contatos.
- `assets/css/`: estilos de base, direção editorial, tokens e componentes de ação.
- `assets/js/main.mjs`: inicialização do carrossel, navegação e carregamento da experiência visual.
- `assets/js/project-carousel.mjs`: alternância de Ateliê Rosé e Bruno Dev a cada 5 segundos. Os dois projetos ficam visíveis quando a preferência por movimento reduzido está ativa.
- `assets/js/experience.mjs`: entradas, transições entre seções, progresso de leitura, seção ativa e estados de falha das capturas.
- `assets/js/premium/`: componentes do Premium Web Starter, incluindo PremiumNavigation.
- `assets/img/`: capturas locais dos projetos e retrato otimizado. A fotografia original `foto de perfil.jpg` também permanece no projeto.
- `assets/fonts/` e `assets/icons/`: fontes locais, favicon, ícones Lucide e respectivas licenças.

Os projetos são exemplos de soluções; o site não atribui métricas, depoimentos ou relações comerciais não documentadas. Bruno Santos Dev é o portfólio pessoal de desenvolvedor, publicado em domínio próprio.

## Validação de navegador

Requer Node.js 20+ e Playwright/Chromium disponíveis no ambiente de desenvolvimento. Execute `node tests/browser.cjs`. Se o módulo estiver fora do projeto, informe seu caminho em `PLAYWRIGHT_MODULE_PATH`. Para um Chromium existente, use `PLAYWRIGHT_EXECUTABLE_PATH`.

O teste usa um servidor temporário e cobre o menu móvel, teclado, quatro larguras de tela, progresso de leitura, seção ativa, movimento reduzido, FAQ, projetos, contatos contextuais, imagens e navegação sem JavaScript. O teste de contatos verifica os destinos sem enviar mensagens.

O domínio de publicação não foi fixado. URL canônica, sitemap e imagem social absoluta podem ser definidos quando o endereço definitivo for confirmado.
