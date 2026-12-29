<!-- Caminho relativo: docs/tickets/ui-interface.md -->

# UI — Fase de interface: micro-tickets (primeira leva)

Fase de UI/UX do [ADR 0007](../adr/0007-fase-de-prancha-de-engenharia.md), conduzida
como trabalho de design com a interface do AutoCAD como referência. Esta primeira leva
cobre só o que **não depende** do mecanismo de KV:
[spec 08](../specs/08-linha-de-comando.md) na parte de resolução e
[spec 09](../specs/09-seguranca-do-webview.md). O componente da linha de comando que
edita o desenho, a retirada da barra do upstream e a [spec 10](../specs/10-desenho-basico.md)
entram depois do ADR 0008.

## Bloco A — Segurança do webview (spec 09)

### MT-UI-01: Ligar a CSP e servir a mesma política no Vite

- **Objetivo:** CSP declarada em `tauri.conf.json` conforme a lista de exceções da spec
  09, servida igual pelo servidor de desenvolvimento e dos E2E.
- **Arquivos no escopo:** `src-tauri/tauri.conf.json`, `vite.config.ts`,
  `src/lib/config/security.spec.ts` (novo), `docs/specs/09-seguranca-do-webview.md` (lista
  de exceções medida).
- **Critério de aceite:** S1, S2 e S5 — `pnpm test -- security` verde; `pnpm test:e2e`
  verde sob a CSP.
- **Fora de escopo:** S3, S3b, S6 (próximo ticket) e S4.
- **Depende de:** nenhum.
- **Resultado (2026-12-29):** S1, S2, S5 e S7 (novo) na spec 09. A CSP está ligada no
  `tauri.conf.json`, sem `'unsafe-inline'` nem `'unsafe-eval'`. Medição (spike
  descartada, depois o ciclo com vermelho): o app só não abria pelo script inline de
  partida do SvelteKit, que `scripts/partida-externa.mjs` leva para `_app/` depois do
  `vite build`; os três `<style>` que o upstream injeta são de partes desligadas, e
  bloqueados não mudam a tela (captura com e sem a política); o estilo em atributo do
  anunciador de rotas foi para `base.css`. Exceção nova: `ipc:` e
  `http://ipc.localhost` em `connect-src`, a ponte do Tauri, a confirmar no S4. O
  `vite preview` do SvelteKit não serve `build/`, e por isso os E2E passaram a rodar
  sobre `build/` com `scripts/servir-build.mjs` (o `pnpm preview`), com a política no
  cabeçalho; o `vite dev` a manda em Report-Only. **Achado:** o upstream ia à internet
  buscar `fonts.json` em `mlightcad.gitlab.io` ao abrir desenho com texto; agora é
  bloqueado, e o texto sai igual com a fonte embutida (as fontes próprias são o
  MT-UI-07). Arquivos além do escopo previsto: `scripts/csp.mjs`,
  `scripts/partida-externa.mjs`, `scripts/servir-build.mjs` (com testes), `package.json`,
  `src/app.html`, `base.css`, `e2e/security.e2e.ts`. A suíte E2E inteira passa sob a
  política; ela ainda não falha sozinha numa violação (isso é o S3, no MT-UI-02).

### MT-UI-02: E2E que falha em violação de CSP

- **Objetivo:** toda a suíte E2E falha ao capturar `securitypolicyviolation`; um teste
  próprio prova que script inline e recurso remoto são bloqueados; recurso remoto em
  arquivo aberto é contado na área de mensagens.
- **Arquivos no escopo:** `e2e/fixtures.ts` ou equivalente de setup (novo),
  `e2e/security.e2e.ts` (novo), fixture sintética com imagem remota, serviço de mensagens.
- **Critério de aceite:** S3, S3b, S6 — `pnpm test:e2e` verde.
- **Fora de escopo:** S4.
- **Depende de:** MT-UI-01.
- **Resultado (2026-12-29):** S3, S3b, S6a e S6b na spec 09. `e2e/fixtures.ts` dá a
  toda a suíte um `test` que reprova qualquer violação de CSP, pelo evento no documento
  e pelo console (que pega os workers); os testes que a provocam declaram
  `violacoesEsperadas`. Ligada, a guarda reprovou 81 testes: cada página registrava
  cinco violações. Duas causas: (1) a busca de `fonts.json` em `mlightcad.gitlab.io`,
  que vinha da configuração do próprio NeoCAD (`baseUrl`, contra o ADR 0010) e agora
  aponta para o app, com `static/cad-data/fonts/fonts.json` vazio (o texto sai igual);
  (2) três `<style>` do upstream e o estilo em atributo do anunciador do SvelteKit, que
  entraram por hash (`style-src-elem`, e `style-src-attr` com `'unsafe-hashes'`), com o
  motivo na lista de exceções. **O S6 foi dividido:** medido, o upstream não busca o
  arquivo de uma `IMAGE` nem segue links; ficaram o S6a (fixture sintética
  `image-remota.dxf`, sem pedido para fora do app) e o S6b (todo bloqueio vira aviso com
  a contagem, `services/bloqueios-csp.ts`). O S3b prova que script inline não roda e
  imagem remota não carrega.

### MT-UI-03: Conferir a CSP no app empacotado

- **Objetivo:** roteiro S4 executado em Linux e Windows com `make dist-test`.
- **Arquivos no escopo:** `docs/CURRENT-STATE.md` (registro).
- **Critério de aceite:** S4 registrado no handoff para as duas plataformas.
- **Fora de escopo:** correções — cada violação vira ticket.
- **Depende de:** MT-UI-02.

## Bloco B — Resolução de comandos (spec 08)

### MT-UI-04: Resolvedor de comandos bilíngue

- **Objetivo:** módulo puro que carrega `08-comandos-autocad.tsv` e resolve texto
  digitado em comando: nome inglês, nome português, apelido, prefixos `_` e `-`,
  normalização de caixa e acento, distinção entre "ainda não disponível" e "comando
  desconhecido", sugestões por prefixo.
- **Arquivos no escopo:** `src/lib/commands/resolver.ts` (novo),
  `src/lib/commands/resolver.spec.ts` (novo), carga da tabela no build.
- **Critério de aceite:** C1 (resolução), C2, C3, C4, C5 e C9 — `pnpm test -- command-line`
  verde, com teste parametrizado sobre as 225 linhas e o teste de colisão.
- **Fora de escopo:** componente visual, despacho para o kernel, palavras-chave de opção.
- **Depende de:** nenhum.
- **Resultado (2026-11-02):** `src/lib/command-line/resolver.ts` (`lerTabela`,
  `normalizar`, `ResolvedorDeComandos.resolver` e `.sugerir`, `mensagemDaResolucao`) e
  `catalogo.ts`, que embute a tabela no bundle com `?raw`, sem copiá-la. A pasta é
  `command-line/`, e não `commands/`, para que `pnpm test command-line` ache os testes.
  Decisões: com `_`, só o nome em inglês vale, sem apelido (`_L` é desconhecido, como diz
  o C3); prefixo repetido ou sozinho é desconhecido; a variante sem diálogo vem como
  `semDialogo`, e cabe ao comando dizer se ela existe. A colisão (C4) é verificada ao
  montar o resolvedor, que recusa o catálogo. Provas: `resolver.spec.ts` (todas as 225
  linhas em C1; 634 textos e nenhuma colisão em C4) e `catalogo.spec.ts`, vistos falhar
  antes, com 244 e 1 asserções. O catálogo ainda não é importado pelo app: entra com o
  MT-UI-05 e o MT-KV-14. Achado: no pnpm 11, `pnpm test -- X` passa o `--` ao Vitest, que
  então roda a suíte inteira; o filtro é `pnpm test X`.

### MT-UI-05: Catálogo de comandos bilíngue

- **Objetivo:** `Ajuda > Comandos CAD` mostra, para cada comando, inglês, português,
  apelido e disponibilidade, a partir do resolvedor.
- **Arquivos no escopo:** `src/lib/config/cad-command-catalog.ts` e o teste dele,
  `src/lib/components/workspace/HelpCommandsDialog.svelte`.
- **Critério de aceite:** C11 — `pnpm test -- cad-command-catalog` verde; `pnpm check`.
- **Fora de escopo:** despacho.
- **Depende de:** MT-UI-04.
- **Resultado (2026-11-02):** feito com o MT-KV-13b, sob o ADR 0011.
  `buildCadCommandCatalog(tabela, implementados)` lista os 218 comandos da tabela com
  inglês, português, apelidos e disponibilidade; os disponíveis vêm primeiro em cada
  categoria. O diálogo `Ajuda > Comandos CAD` mostra os três nomes e "disponível" ou
  "ainda não disponível", filtra por qualquer deles e ficou mais largo, com quebra de
  linha nas etiquetas. Provas: `cad-command-catalog.spec.ts` (C11), vistos falhar antes.

## Depois do ADR 0008

Componente da linha de comando (C1b, C6–C8, C10, C12), retirada da barra do upstream, e
os comandos de desenho básicos da spec 10.

## Planejados para depois de a interface amadurecer

Ideias do mantenedor (2026-11-01), sem data: entram quando a interface estiver
confortável, prática e bonita o bastante para ser mostrada.

### MT-UI-06: Vitrine do NeoCAD no repositório e no GitHub Pages

- **Objetivo:** quem chega ao repositório ou ao site entende em segundos o que o NeoCAD
  faz e o vê em uso: README com capturas, e uma página no GitHub Pages com capturas e
  vídeos curtos (abrir, desenhar, editar, salvar).
- **Arquivos no escopo:** `README.md`, `docs/site/` (novo), um workflow de publicação do
  Pages.
- **Critério de aceite:** a página publica pelo workflow; as capturas e os vídeos saem
  de roteiros Playwright versionados, para serem refeitos a cada versão sem trabalho
  manual; nenhuma imagem mostra desenho que não seja sintético ou público.
- **Fora de escopo:** domínio próprio, analytics, qualquer coleta de dados.
- **Depende de:** a fase de UI/UX ter a linha de comando própria e a tela sem o upstream
  (MT-KV-13, MT-KV-14).

### MT-UI-08: Modo de vírgula decimal

- **Objetivo:** configuração explícita que troca a entrada e a saída de números para
  vírgula decimal e ponto e vírgula entre coordenadas (`1,5;2`); o padrão continua o do
  AutoCAD, e o ponto e vírgula também separa coordenadas nele.
- **Arquivos no escopo:** `src/lib/command-line/pontos.ts` e o teste dele; o lugar da
  configuração e da formatação de saída, a definir ao abrir.
- **Critério de aceite:** critérios EARS escritos na spec 10 antes de implementar,
  partindo da decisão já registrada lá; `pnpm test command-line`.
- **Fora de escopo:** formato dos números gravados no DXF, que não muda.
- **Depende de:** MT-KV-14b.
- **Resultado (2026-11-04):** critérios D7–D10 na spec 10. O modo mora em
  `pontos.ts` (`definirModoDecimal`): cada modo aceita só o seu decimal; o ponto e
  vírgula separa coordenadas nos dois, e misturar `,` e `;` é inválido. A saída segue o
  modo (`formatarNumero`, `formatarPonto`, os formatos na mensagem de inválido do
  `LINE` e dos prompts de ponto, o valor atual entre `< >` do `FILLET` e do `CHAMFER`).
  A chave fica em `Exibir > Vírgula decimal` (`menuitemcheckbox`), gravada em
  `localStorage` por `services/preferencias.ts`; sem gravação ou com erro de leitura,
  vale o padrão. Muda de propósito: `1;2` passou a ser ponto também no modo padrão (D7).
  Provas vistas falhar antes por asserção: `pontos-decimal.spec.ts` e
  `preferencias.spec.ts` (escritos pelo GLM-5.2 a partir só dos critérios), os casos
  novos em `linha.spec.ts` e `concordar.spec.ts`, e o e2e "Exibir > Vírgula decimal…".
  A barra de status ainda não mostra coordenadas; quando mostrar, segue o modo.

### MT-UI-07: Fontes próprias e pacotes de insumos para baixar

- **Objetivo:** fontes de traço próprias, derivadas da Hershey (ADR 0010), parecidas com
  as mais usadas no AutoCAD (`txt`, `simplex`, `romans`, `isocp`). O instalador traz só as
  mais usadas; o resto (fontes, tipos de linha, hachuras, blocos) fica em pacotes que o
  usuário baixa da página do projeto e instala no NeoCAD.
- **Arquivos no escopo:** a definir no ADR que revisa o ADR 0010.
- **Critério de aceite:** ADR aceito antes de implementar, cobrindo a licença das
  derivadas, o formato do pacote, a verificação de integridade (hash publicado) e o
  funcionamento sem rede. O ADR 0010 hoje proíbe baixar fonte durante o desenho; baixar
  pacotes por ação do usuário é outra coisa e precisa estar escrito.
- **Fora de escopo:** fontes TrueType de terceiros sem licença de redistribuição.
- **Depende de:** fase KP (estilos de texto, tipos de linha, hachura).

## Bloco C — A casca do aplicativo, como no AutoCAD ([spec 11](../specs/11-interface-do-aplicativo.md))

Ordem pensada para que cada passo já se use: abrir no desenho, depois a barra de menus,
o tema, a barra de status, a barra de ferramentas e, por último, a faixa de opções.

### MT-UI-09: Abrir no Desenho1, com a aba Início

- **Objetivo:** o aplicativo abre direto na área de desenho com `Desenho1` vazio; a tela
  inicial vira a aba `Início`; `Arquivo > Novo` dá `DesenhoN`.
- **Arquivos no escopo:** `src/routes/+page.svelte`, `src/lib/components/workspace/`
  (abas de arquivo, `AppTopMenu.svelte`, `HomeScreen.svelte`, `types.ts`), um módulo
  pequeno para o nome do próximo desenho e o teste dele, `e2e/home.e2e.ts`, e os e2e que
  hoje assumem a tela inicial ao abrir.
- **Critério de aceite:** spec 11, I1–I4.
- **Fora de escopo:** vários desenhos abertos; o comando digitado `NEW`; a barra de menus
  completa (MT-UI-10).
- **Depende de:** nenhum.
- **Resultado (2026-11-04):** o app abre na área de desenho com `Desenho1` vazio
  (criado quando a tela do kernel fica pronta); abas `Início` e do desenho
  (`FileTabs.svelte`, `role=tablist`), sem fechar; `Arquivo > Novo` dá `DesenhoN`
  (`services/desenhos.ts`). A marca de alterado acende em edição, desfazer e refazer e
  apaga ao abrir, criar e gravar; com ela, `Novo` e `Abrir` (menu, recentes, arrastar)
  pedem confirmação antes, e recusar não muda nada (critério estendido ao `Abrir` na
  spec, para não perder o desenho em silêncio). Defeitos achados pelos testes e
  corrigidos: a tela do kernel aparecia por cima da aba `Início` (`visibility: visible`
  vencia o `hidden` herdado; agora `inherit`); um `Desenho1` atrasado podia tomar o
  lugar de um arquivo aberto antes dele (contagem de trocas); e o Salvar logo depois da
  leitura nativa saía com o nome do desenho anterior (a leitura do kernel já nomeia a
  aba). Os e2e passam a abrir arquivos por `Arquivo > Abrir`, e o de altura do canvas
  espera a barra de progresso sumir. Caso de borda sem tratamento: `Novo` enquanto um
  arquivo ainda abre. A área de desenho ficou com 270 px de 720 na janela de teste: a
  casca atual come espaço demais, assunto do MT-UI-10 em diante.

### MT-UI-10: Barra de menus clássica

- **Objetivo:** os onze menus do AutoCAD em português, na ordem dele; cada item que o
  NeoCAD faz chama o comando como se fosse digitado (com o eco na linha de comando), e o
  que ainda não existe fica fora do menu.
- **Arquivos no escopo:** `AppTopMenu.svelte` (ou um componente novo de menus), a tabela
  de itens com os nomes oficiais, e2e.
- **Critério de aceite:** critérios EARS na spec 11 antes de implementar.
- **Fora de escopo:** faixa de opções; atalhos de teclado novos.
- **Depende de:** MT-UI-09.
- **Resultado (2026-12-29):** critérios I13–I16 na spec 11. A barra mostra, na ordem
  do AutoCAD, só os menus com item: `Arquivo`, `Editar`, `Exibir`, `Desenhar`,
  `Modificar`, `Janela`, `Ajuda` (`Inserir`, `Formatar`, `Ferramentas` e `Cotar` entram
  com o primeiro item). `Desenhar` e `Modificar` saem do registro de comandos pela
  tabela `src/lib/command-line/menus.ts`; um teste de unidade obriga todo comando
  registrado a ter item, e só eles. O item começa o comando como `_<NOME>` na linha, com
  o eco, cancelando o que estiver em curso, e leva da aba `Início` à do desenho.
  `Arquivo > Abrir desenho CAD` virou `Abrir...`; `Janela` lista `Início` e o desenho,
  com o mostrado marcado, no lugar dos antigos "Integração do viewer", "Canvas CAD" e
  "Sobre" (este segue em `Ajuda`). Rótulos: "Rotacionar", "Chanfro" e "Deslocamento"
  confirmados na ajuda oficial em português; os demais são o nome oficial do comando;
  "Concordância" fica a confirmar.

### MT-UI-11: Tema escuro por padrão

- **Objetivo:** interface cinza-escura e fundo de desenho escuro ao abrir, com o claro em
  `Exibir`, lembrado entre sessões como o modo decimal.
- **Arquivos no escopo:** estilos globais, `services/preferencias.ts`, `+page.svelte`.
- **Critério de aceite:** critérios EARS na spec 11; contraste conferido (WCAG AA no texto).
- **Fora de escopo:** temas personalizados.
- **Depende de:** MT-UI-09.
- **Resultado (2026-12-29):** critérios I17–I20 na spec 11. A interface passou do
  azul-escuro para cinzas neutros, como o tema escuro do AutoCAD, e o fundo do desenho
  para `rgb(33, 40, 48)`, o do espaço-modelo dele. `Exibir > Alternar fundo do canvas`
  virou `Exibir > Tema claro` (com ✓), que troca interface e desenho juntos e fica
  gravado em `neocad.tema`, como o modo decimal; gravado estranho ou ilegível cai no
  escuro. As cores ficaram em variáveis de `tokens.css`, uma tabela por tema, no
  atributo `data-tema` do `html` (já `escuro` no `app.html`, sem piscar no padrão); as
  cores fixas de `workspace.css`, `components.css`, `layout.css`, `base.css`,
  `CommandLine.svelte` e `ViewerScreen.svelte` passaram às variáveis. O botão primário
  deixou o degradê pela cor sólida, para o contraste ser medível. O contraste é medido
  no e2e (`e2e/contraste.ts`): menus, itens, abas, linha de comando sobre o desenho e a
  tela `Início`, nos dois temas, todos ≥ 4,5:1 (o menor, a aba `Início` inativa, 5,4 no
  escuro). Uma mutação de prova (eco da linha em `#a0a8b2` no claro) deixou o teste
  vermelho com 2,23. Testes ajustados à mudança declarada: o I7 procura `Tema claro` no
  lugar de `Alternar fundo do canvas`; o teste do fundo do upstream espera `0x212830`.

### MT-UI-12: Barra de status com coordenadas

- **Objetivo:** coordenadas do cursor no espaço mostrado, no decimal do modo (spec 10,
  D9), e as alternâncias que o NeoCAD já tem (prendimento).
- **Arquivos no escopo:** componente novo de barra de status, `tela-do-kernel.ts`
  (aviso do cursor), e2e.
- **Critério de aceite:** critérios EARS na spec 11.
- **Fora de escopo:** grade, ortogonal e polar, que ainda não existem.
- **Depende de:** MT-UI-09.
- **Resultado (2026-12-29):** critérios I21–I23 na spec 11. A barra de status
  (`StatusBar.svelte`) divide a faixa de baixo com as abas de espaço, à direita, como no
  AutoCAD desde 2015, sem passar de 24 px. Mostra as coordenadas do cursor no espaço
  mostrado, com 4 casas (`formatarCoordenadas` em `pontos.ts`; `x, y` ou `x; y` com
  vírgula decimal; o que arredonda a zero sai sem sinal), e guarda a última quando o
  cursor sai. O botão `Snap ao objeto` (nome e F3 confirmados na ajuda oficial em
  português) começa ligado; desligado, `TelaDoKernel.definirSnap` tira o marcador e o
  clique dá o ponto sob o cursor. F3 vale com o foco em qualquer lugar, menos com a aba
  `Início` ou um diálogo à mostra. A escolha vale na sessão. O contraste do I20 passou a
  medir também a barra. O AutoCAD ecoa a troca do F3 na linha de comando; o texto em
  português não foi confirmado e o eco ficou de fora.

### MT-UI-13: Barra de ferramentas Desenhar e Modificar

- **Objetivo:** botões com ícones próprios para os comandos que existem, chamando-os como
  a linha de comando; dica com o nome do comando.
- **Arquivos no escopo:** componente novo, ícones SVG em `static/` ou `src/lib/`, e2e.
- **Critério de aceite:** critérios EARS na spec 11; ícones com licença do projeto.
- **Fora de escopo:** barras flutuantes e personalizáveis.
- **Depende de:** MT-UI-10.
- **Resultado (2026-12-29):** critérios I24–I26 na spec 11. `ToolBar.svelte` fica numa
  linha de 28 px entre a barra de menus e as abas de arquivo, com os grupos `Desenhar` e
  `Modificar` saídos de `menus.ts`, a mesma tabela dos menus: um comando novo ganha menu
  e botão juntos. Os 12 ícones são SVG de traço desenhados para o projeto (GPL-3.0), em
  `icones.ts`, e herdam a cor do tema; a dica é `Rótulo (COMANDO)`. O clique usa o mesmo
  caminho do menu (`runMenuCommand`). A área de desenho perdeu 28 px de altura; os
  critérios de altura (I5, I9) continuam passando.

### MT-UI-14: Faixa de opções e alternância com os menus

- **Objetivo:** abas `Início`, `Inserir`, `Anotar`, `Exibir` com os painéis do AutoCAD
  (Desenhar, Modificar, Camadas…), só com o que existe; alternar entre faixa e menus.
- **Arquivos no escopo:** `Ribbon.svelte` (novo), `BotaoDeComando.svelte` (novo, comum
  à barra de ferramentas), `ToolBar.svelte`, `AppTopMenu.svelte`, `+page.svelte`,
  `services/preferencias.ts`, e2e.
- **Critério de aceite:** critérios EARS na spec 11 antes de implementar.
- **Fora de escopo:** painéis que dependem de KP.
- **Depende de:** MT-UI-13.
- **Resultado (2026-12-29):** critérios I27–I29 na spec 11. `Exibir > Faixa de opções`
  troca a barra de ferramentas pela faixa, no mesmo lugar, e fica gravado em
  `neocad.disposicao` (gravado estranho cai na clássica). Decisão declarada na spec: a
  barra de menus fica nas duas disposições, porque o NeoCAD não tem o menu do aplicativo
  do AutoCAD, onde mora o `Arquivo` com a faixa. A faixa tem as abas `Início` (painéis
  `Desenhar` e `Modificar`, com o botão de comando comum à barra de ferramentas) e
  `Exibir` (`Navegar` e `Interface`, que chamam o mesmo que o menu `Exibir`, com as
  marcas concordando); `Inserir` e `Anotar` ficam de fora até haver painel. A faixa
  mede 66 px (teto 72) e o texto dela passa no contraste do I20. Sem navegação por
  setas entre as abas da faixa: as abas são botões com `Tab`.

### MT-UI-15: Casca compacta: a área de desenho ocupa a janela

- **Objetivo:** sai o cabeçalho "Canvas CAD" (título e botões acima do desenho); menus,
  abas e botões ficam compactos, com pouco espaço vertical; a área de desenho fica com
  quase toda a altura da janela. Hoje: 270 px de 720 no teste, 224 px no app empacotado.
- **Arquivos no escopo:** `ViewerScreen.svelte`, `ViewerToolbar.svelte` (o que ela faz
  vai para os menus), estilos em `src/lib/styles/`, e2e.
- **Critério de aceite:** critérios EARS na spec 11 antes de implementar, com a altura
  mínima da área de desenho medida no e2e numa janela de 1280×720.
- **Fora de escopo:** tema (MT-UI-11); a linha de comando flutuante (MT-UI-16).
- **Depende de:** MT-UI-09.
- **Resultado (2026-11-28):** critérios I5–I8 na spec 11. Na janela de 1280×720 a área
  de desenho foi de 270 para 574 px de altura e ocupa a largura toda. A barra do topo
  ficou numa linha só (a regra que a empilhava abaixo de 1360 px saiu), com menus de
  texto simples; os itens dos menus abertos viraram linhas de ~24 px, e
  `Vírgula decimal` mostra ✓ quando ligada. Saíram o cabeçalho "Canvas CAD" com os
  botões (`ViewerToolbar.svelte` removido; tudo já estava nos menus), o nome repetido
  do desenho na barra (fica na aba), as margens e bordas em volta e o segundo botão
  "Mensagens", que flutuava sobre a linha de comando. O progresso da carga flutua sobre
  o desenho. Defeito achado e corrigido: abrir um arquivo antes de o upstream terminar
  de montar falhava com "Viewer CAD ainda não foi inicializado." e deixava a carga
  parada em 0%; o botão da tela inicial escondia isso por ficar desabilitado até o
  upstream montar, e o menu não espera. Agora `openDocument` espera a montagem em
  curso; um e2e atrasa de propósito o pedaço do upstream e prova. Testes ajustados à
  casca nova: o "Fundo escuro" e os títulos `minimal.dxf` e do DWG saíram (agora o
  canvas do upstream e a aba), e o `FILLET` ajusta a vista antes de clicar, porque o
  desenho maior empurrou o ponto para fora da tela.

### MT-UI-16: Linha de comando flutuante, com histórico sob demanda

- **Objetivo:** a linha de comando flutua sobre a parte de baixo da área de desenho,
  semitransparente; o histórico só aparece pelo botão da linha, e, ao confirmar um
  comando, mostra por alguns instantes só as linhas daquele comando.
- **Arquivos no escopo:** `CommandLine.svelte`, `ViewerScreen.svelte`, e2e da linha.
- **Critério de aceite:** critérios EARS na spec 11 (e o que mudar da spec 08) antes de
  implementar; os e2e da linha de comando seguem passando.
- **Fora de escopo:** arrastar a linha para outro lugar; entrada dinâmica junto ao
  cursor.
- **Junto:** as abas de espaço (`Model`, `Prancha A1`…) hoje ficam sobre o canto do
  desenho, por cima do ícone de eixos; no AutoCAD elas ficam numa faixa abaixo da área
  de desenho. Com a linha flutuando, a faixa vai para baixo.
- **Depende de:** MT-UI-15.
- **Resultado (2026-12-29):** critérios I9–I12 na spec 11; specs 07 e 08 ajustadas. A
  linha de comando flutua semitransparente sobre a parte de baixo do desenho (até 60rem
  de largura, centrada); o histórico fica guardado inteiro, mas só aparece pelo botão
  `Histórico` da linha ou, ao confirmar uma entrada, com as linhas daquele comando,
  enquanto ele está em curso e por 5 s depois. As abas de espaço saíram de cima do
  canto do desenho e foram para uma faixa de 24 px abaixo dele, sempre presente na aba
  do desenho (com `Model` também no desenho novo), onde depois entra a barra de status.
  Na janela de 1280×720 o desenho foi de 574 para 642 px de altura. Achado e corrigido:
  o selo de mensagens não lidas (20 px) fazia a barra de menus crescer 0,375 px ao chegar
  a primeira mensagem; a barra tem altura fixa e o selo ficou menor. Testes ajustados:
  com o desenho maior, pontos clicados caíam fora da tela ou embaixo da linha; os
  ajudantes de clique (`e2e/vista.ts`, comum aos dois arquivos) afastam a vista com a
  roda, como faria quem usa, sem mudar nenhuma asserção.

### MT-UI-17: Digitar em qualquer lugar vai para a linha de comando

- **Objetivo:** com o foco fora de um campo de texto, a primeira tecla de texto começa a
  entrada na linha de comando, como no AutoCAD; atalhos com `Ctrl` e as teclas que a
  tela já usa (`Esc`, `Delete`) continuam como estão.
- **Arquivos no escopo:** `CommandLine.svelte` ou a página, e2e da linha.
- **Critério de aceite:** critérios EARS na spec 08 antes de implementar.
- **Fora de escopo:** atalhos de teclado novos.
- **Depende de:** MT-UI-09.
- **Resultado (2026-12-29):** critérios C13–C15 na spec 08. Com a aba do desenho à
  mostra, sem diálogo aberto e o foco fora de campo de texto, uma tecla de texto sem
  `Ctrl`, `Alt` ou `Meta` entra no fim da linha e leva o foco para ela; `Enter` e
  `Espaço` fora de um controle (botão, link, aba, item de menu) agem como na linha, o
  que permite encerrar uma `LINE` feita com cliques sem voltar à linha. `Delete` e `Esc`
  seguem como estavam. Achado no teste: logo depois de clicar na aba `Início` a tela do
  desenho ainda conta como visível (a visibilidade muda ao fim da transição), e a letra
  ia para a linha; a condição passou a ser o `aria-hidden` da tela, que muda na hora. O
  texto da ajuda `Comandos CAD` deixou de dizer "abaixo do desenho".
