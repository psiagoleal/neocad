<!-- Caminho relativo: docs/tickets/kv-kernel-e-o-que-se-ve.md -->

# KV — O kernel é o que se vê: micro-tickets

Fase KV do [ADR 0007](../adr/0007-fase-de-prancha-de-engenharia.md), aceita contra a
[spec 07](../specs/07-kernel-e-o-que-se-ve.md).

## Por que a fase começa por medir

O mecanismo — espelhar o kernel no modelo do upstream ou desenhar a partir do kernel —
é decisão de arquitetura, e a skill `micro-ticket-planner` não deixa abrir ticket que
dependa de decisão não registrada. Por isso o primeiro bloco **prova o defeito e mede as
duas opções**; os tickets de implementação são escritos depois do ADR 0008.

## Bloco A — Prova e medida

### MT-KV-01: E2E que prova a perda da linha desenhada pelo upstream

- **Objetivo:** E2E que desenha uma linha pela barra de comandos atual, salva, reabre e
  confere a linha — **falhando hoje**, pelo motivo certo (spec 07, V4; achado C4).
- **Arquivos no escopo:** `e2e/kernel-view.e2e.ts` (novo).
- **Critério de aceite:** o teste falha, e a saída citada no handoff mostra a ausência da
  linha no arquivo reaberto; fica marcado `test.fail()` até KV fechar, para não quebrar a
  CI.
- **Fora de escopo:** corrigir.
- **Depende de:** nenhum.

### MT-KV-02: Gerador de desenho sintético grande

- **Objetivo:** script que gera DXF sintético com N entidades das primitivas modeladas,
  distribuídas em camadas e em dois layouts, para medir abertura e edição sem arquivo de
  terceiros (spec 00, T10).
- **Arquivos no escopo:** `scripts/gerar-dxf-sintetico.mjs` (novo).
- **Critério de aceite:** gera 100 mil entidades; o arquivo abre no NeoCAD e o kernel
  informa a contagem exata.
- **Fora de escopo:** entidades não modeladas.
- **Depende de:** nenhum.

### MT-KV-03: Spike — espelhar o kernel no modelo do upstream

- **Objetivo:** protótipo descartável que aplica ao `data-model` do upstream cada mudança
  do kernel (criar, alterar, remover, desfazer) e mede: tempo de abertura e de refletir uma
  edição no desenho de 100 mil entidades, e quantos tipos do kernel o upstream representa
  fielmente.
- **Arquivos no escopo:** ramo de spike, fora de `master`; relatório em
  `docs/spikes/kv-espelhamento.md` (novo).
- **Critério de aceite:** relatório com os números contra as metas da spec 07 e a lista
  do que não fecha.
- **Fora de escopo:** código de produção.
- **Depende de:** MT-KV-02.

### MT-KV-04: Spike — desenhar a partir do kernel

- **Objetivo:** protótipo descartável de desenho 2D direto do kernel (linhas, arcos,
  círculos, polilinhas, texto simples) sobre o mesmo canvas, com pan e zoom, medindo os
  mesmos números do MT-KV-03.
- **Arquivos no escopo:** ramo de spike; relatório em `docs/spikes/kv-render-kernel.md`
  (novo).
- **Critério de aceite:** relatório com os mesmos números e o custo estimado de chegar à
  paridade visual com o upstream nas entidades modeladas.
- **Fora de escopo:** código de produção; seleção e alças (K5).
- **Depende de:** MT-KV-02.

### MT-KV-05: ADR 0008 — mecanismo de KV

- **Objetivo:** ADR que escolhe o mecanismo com base nos dois relatórios e fixa os
  não-funcionais definitivos na spec 00.
- **Arquivos no escopo:** `docs/adr/0008-*.md`, `docs/adr/README.md`,
  `docs/specs/00-transversal.md`, `docs/specs/07-kernel-e-o-que-se-ve.md`.
- **Critério de aceite:** ADR aceito pelo mantenedor; spec 07 com os não-funcionais em
  EARS e prova.
- **Fora de escopo:** implementar.
- **Depende de:** MT-KV-03, MT-KV-04.

## Bloco B — Implementação

Escrito depois do [ADR 0008](../adr/0008-tela-desenhada-a-partir-do-kernel.md): a tela é
desenhada a partir do kernel, pela GPU (WebGL2) com reserva em canvas 2D; o kernel
prepara a geometria para a tela e o TypeScript só a repassa. Os não-funcionais são N1–N5
da [spec 00](../specs/00-transversal.md).

Ordem: a fachada (06) e a prova de desempenho (07) primeiro, para que o desenhista nasça
contra um teste que falha; depois o preparo no kernel (08), a escolha da camada da GPU
(09) e o desenhista (10 a 12); por fim o upstream reduzido (13), os comandos (14) e a
verificação por fabricante (15).

### MT-KV-06: Fachada informa o que cada operação mudou e consulta pelo id

- **Objetivo:** toda operação de edição da fachada devolve os ids criados, alterados e
  removidos, inclusive desfazer e refazer; a fachada ganha a consulta de entidades por uma
  lista de ids.
- **Arquivos no escopo:** `kernel/neocad-wasm/src/`, `src/lib/services/cad-document.ts`,
  `src/lib/services/cad-document.spec.ts`.
- **Critério de aceite:** `cargo test --manifest-path kernel/Cargo.toml -p neocad-wasm` e
  `pnpm test -- cad-document` cobrindo criar, mover, apagar, desfazer e refazer; tempo da
  consulta de um id no desenho de 100 mil entidades medido e citado no handoff.
- **Fora de escopo:** desenhar.
- **Depende de:** MT-KV-05.

### MT-KV-07: Prova local de desempenho (N1–N3)

- **Objetivo:** E2E que gera o desenho sintético de 100 mil entidades, abre, edita e faz
  pan e zoom, e confere N1, N2 e N3 contra a tela própria. Pulado sem
  `NEOCAD_SINTETICO_N`, como o teste de escala do MT-KV-02.
- **Arquivos no escopo:** `e2e/desempenho.e2e.ts` (novo).
- **Critério de aceite:** com `NEOCAD_SINTETICO_N=100000`, o teste falha hoje pelo motivo
  certo (a tela própria ainda não existe) e a saída é citada no handoff; na CI fica
  pulado.
- **Fora de escopo:** desenhista.
- **Depende de:** MT-KV-05.

### MT-KV-08: Preparo para a tela no kernel

- **Objetivo:** o kernel transforma as entidades modeladas em blocos contínuos de
  `Float32Array` por espaço e camada (segmentos de reta, com arcos, círculos e polilinhas
  divididos pelo erro de corda da vista), mantém o índice espacial para o recorte pela
  vista e atualiza só o que os ids da operação indicam.
- **Arquivos no escopo:** módulo novo em `kernel/neocad-geometry/src/` (segmentação) e em
  `kernel/neocad-wasm/src/` (blocos e índice), `src/lib/services/cad-document.ts`.
- **Critério de aceite:** `cargo test` com erro de corda dentro da tolerância do ADR 0006
  para arco e círculo; tempo de preparar as 100 mil entidades e de atualizar uma medido e
  citado no handoff.
- **Fora de escopo:** texto (MT-KV-11); desenhar.
- **Depende de:** MT-KV-06.

### MT-KV-09: Escolher a camada da GPU — WebGL2 em TypeScript ou `wgpu` em Rust

- **Objetivo:** protótipo descartável das duas camadas sobre os blocos do MT-KV-08,
  medindo abertura, edição, pan e zoom (N1–N3), tamanho do WASM e esforço do texto.
- **Arquivos no escopo:** ramo de spike; relatório em `docs/spikes/kv-camada-gpu.md`
  (novo).
- **Critério de aceite:** relatório com os números e a escolha, citada no MT-KV-10.
- **Fora de escopo:** código de produção.
- **Depende de:** MT-KV-08.
- **Resultado:** [WebGL2 em TypeScript](../spikes/kv-camada-gpu.md); `wgpu` levaria o
  `.wasm` a 2 042 252 bytes sem ganho medido.

### MT-KV-10: Desenhista pela GPU com reserva em canvas 2D

- **Objetivo:** desenhar retas, arcos, círculos e polilinhas do kernel, nos dois espaços,
  com pan e zoom pela matriz da vista; cair sozinho no canvas 2D sem WebGL2.
- **Arquivos no escopo:** `src/lib/render/` (novo), `src/lib/viewer/neocad-viewer.ts`,
  `e2e/kernel-document.e2e.ts`, `e2e/kernel-view.e2e.ts`.
- **Critério de aceite:** spec 07, V1 (sem texto); spec 00, N1, N3 e N4, com o
  MT-KV-07 passando localmente e o resultado citado no PR.
- **Fora de escopo:** texto; edição.
- **Depende de:** MT-KV-07, MT-KV-09.
- **Resultado (2026-11-01):** `src/lib/render/` (vista, cor, WebGL2, canvas 2D e o
  controlador) e `KernelScreen.svelte`; o kernel ganhou `screenExtents` e
  `screenEntityCount`. V1 sem texto (modelo e cada layout, por abas) e N4 provados em
  `e2e/kernel-view.e2e.ts`. Com Chrome em janela na RTX 3070, 100 mil entidades, três
  rodadas: N1 3,57 / 3,79 / 4,10 s (meta 5 s); N3 16,7 ms nas três (meta 33,3 ms). A
  medida achou um defeito: a camada de carregamento do upstream (`z-index: 9999`)
  cobria a tela própria e engolia o mouse até o upstream terminar; a área do upstream
  passou a ter camada de empilhamento própria, abaixo da tela. O teste de N3 recusa
  renderizador em software. A reserva sem WebGL2 vale só para a tela própria: sem
  WebGL2 na página, o upstream não monta e a abertura não habilita, até o MT-KV-13.

### MT-KV-11: Texto do kernel na tela

- **Objetivo:** posição dos glifos calculada no kernel, desenho pelo caminho da GPU e
  pelo de reserva.
- **Arquivos no escopo:** a definir no MT-KV-09, conforme a camada escolhida.
- **Critério de aceite:** spec 07, V1 completo; N1 e N3 mantidos; em
  `e2e/desempenho.e2e.ts`, a espera de N1 volta a ser `contagem.modelo` (hoje desconta
  os textos).
- **Fora de escopo:** MTEXT e estilos de texto (fase KP).
- **Depende de:** MT-KV-10.
- **Resultado (2026-11-01):** fonte de traço Hershey Roman Simplex embutida em
  `neocad-geometry` ([ADR 0010](../adr/0010-texto-da-tela-em-fonte-de-traco.md)), com
  acentos compostos e os códigos `%%`; o texto vira segmentos no bloco da camada, então o
  desenhista não mudou. Provas: `stroke_font` e `tela` em `cargo test`; V1 com texto em
  `e2e/kernel-view.e2e.ts` (fixture `with-text.dxf`), visto falhar com o texto desligado
  (1 em vez de 3); amostra conferida em captura. Com Chrome em janela na RTX 3070, 100
  mil entidades e a espera de N1 de volta a `contagem.modelo`: N1 2,79 / 2,89 / 2,92 s,
  N2 12,9–15,4 ms, N3 16,7 ms. `.wasm` 479 595 bytes (+14 872).

### MT-KV-12: Refletir edição, desfazer e refazer

- **Objetivo:** a tela atualiza só o que os ids da operação indicam.
- **Arquivos no escopo:** `src/lib/render/`, `e2e/kernel-view.e2e.ts`.
- **Critério de aceite:** spec 07, V2 e V3; spec 00, N2, pelo MT-KV-07.
- **Fora de escopo:** comandos digitados.
- **Depende de:** MT-KV-10.
- **Resultado (2026-11-01):** a tela já buscava só os blocos que `updateScreen` aponta;
  faltavam a sonda (`src/lib/services/sonda.ts`, ligada em `+page.svelte` e sempre
  presente no build dos testes E2E) e o atributo `data-caixa`. V2 e V3 provados em
  `e2e/kernel-view.e2e.ts`; a sonda fica fora do build de produção (conferido em
  `build/`). N2 com Chrome em janela na RTX 3070, 100 mil entidades: 11,3 / 14,3 /
  11,2 ms (meta 100 ms). O escopo passou de `src/lib/render/` para incluir a sonda, a
  página e `playwright.config.ts`.

### MT-KV-13: Upstream só para o que o kernel não modela

Fatiado em 2026-11-01, ao escrever o aceite: são três objetivos com riscos diferentes, e
tirar a barra do upstream antes da linha de comando própria (MT-KV-14) deixaria o usuário
sem nenhum comando de desenho. A API do upstream dá o necessário: `AcTrView2d.removeEntity`
tira entidades da cena dele, e `center`/`zoomTo` permitem seguir a vista da tela própria.

### MT-KV-13a: Upstream desenha só o não modelado, abaixo da tela e na mesma vista

- **Objetivo:** com o DXF lido pelo kernel, o upstream tira da cena dele as entidades que
  o kernel modela e desenha o resto numa camada abaixo da tela própria, que passa a ter
  fundo transparente; pan e zoom da tela própria movem a vista do upstream junto.
- **Arquivos no escopo:** `src/lib/viewer/neocad-viewer.ts`,
  `src/lib/render/tela-do-kernel.ts`, `src/routes/+page.svelte`,
  `e2e/kernel-view.e2e.ts`.
- **Critério de aceite:** com `with-unsupported.dxf`, a entidade não modelada aparece e
  acompanha pan e zoom (conferido pela vista do upstream exposta em atributo); as
  modeladas não são desenhadas duas vezes; N1 e N3 mantidos.
- **Fora de escopo:** edição; barra de comandos.
- **Depende de:** MT-KV-12.
- **Resultado (2026-11-01):** o kernel diz quais tipos DXF a tela dele desenha
  (`SCREEN_ENTITY_TYPES` em `tela.rs`: LINE, CIRCLE, ARC, LWPOLYLINE, POLYLINE e TEXT;
  `screenEntityTypes` na fachada; `CadDocument.getScreenEntityTypes`). Durante a abertura,
  o adaptador do upstream não entrega à cena dele as entidades desses tipos; depois da
  abertura o filtro sai, para o que a barra do upstream desenhar continuar aparecendo até
  o MT-KV-13b. O nome do tipo vem do upstream (`dxfTypeName`): a SOLID, por exemplo, é
  `TRACE` lá, e por isso a lista é do que o kernel desenha, não do que ele recusa.
  A tela própria fica transparente no espaço-modelo e avisa a vista a cada quadro; o
  adaptador põe o centro e mede o zoom 1 antes de aplicar a escala, porque a câmera do
  upstream não fala em pixels, e reaplica quando o upstream muda a vista sozinho
  (`viewChanged`, `viewResize`). O fundo inicial do upstream passou ao do tema escuro.
  Provas: `cada_tipo_da_lista_vira_tracos_e_o_resto_fica_fora` (Rust),
  `vista-do-upstream.spec.ts`, `canvas2d.spec.ts` (fundo transparente),
  `cad-document-sessao.spec.ts` e o e2e "o upstream desenha só o que o kernel não modela"
  (visto falhar antes: `data-entidades` do upstream ausente). Vista conferida em captura:
  os vértices da SOLID caem sobre a LINE antes e depois de pan e zoom. RTX 3070, 100 mil
  entidades: N1 2,88 s, N2 12,3 ms, N3 16,7 ms. Fora do escopo do ticket, tocados:
  `tela.rs`, `lib.rs` da fachada, `cad-document.ts`, `desenhista.ts`, `webgl2.ts`,
  `canvas2d.ts` e `ViewerDropzone.svelte` (o atributo `data-tela="upstream"`).
  Limites: um `INSERT` segue inteiro com o upstream (o kernel não modela referência de
  bloco), inclusive as linhas do bloco; num layout, o upstream fica escondido sob a tela
  opaca.

### MT-KV-13b: Barra de comandos e edição do upstream saem (V5)

- **Objetivo:** a barra de comandos e todo comando de edição do upstream deixam de ser
  oferecidos; o catálogo lista só comando que edita pelo kernel.
- **Arquivos no escopo:** `src/lib/viewer/neocad-viewer.ts`,
  `src/lib/services/cad-commands.ts`, `e2e/kernel-view.e2e.ts` (o V4 passa a usar a
  linha de comando própria).
- **Critério de aceite:** spec 07, V5 (`pnpm test -- cad-command-catalog`).
- **Fora de escopo:** linha de comando própria.
- **Depende de:** MT-KV-14b (concluído).
- **Resultado (2026-11-02):** feito junto com o MT-UI-05, sob o
  [ADR 0011](../adr/0011-catalogo-de-comandos-da-linha-propria.md), que substitui o item 1
  do ADR 0001 (aceito pelo mantenedor antes de implementar). `desligarComandosDoUpstream`
  esconde a barra (`AcApSettingManager.isShowCommandLine`) e torna o
  `sendStringToExecute` do upstream inerte; por ele passavam a barra e a tecla Delete solta
  no documento, que disparava o `erase` do upstream. Saíram do adaptador
  `listCommandDescriptors` e `executeCommand`. O registro dos comandos implementados é
  `src/lib/command-line/comandos.ts`. Achado e corrigido nas capturas: desde o MT-KV-13a,
  a cor 7 do upstream (a SOLID de `with-unsupported.dxf`) saía preta no tema escuro,
  porque ele só desenha a cor 7 em branco sobre fundo exatamente preto;
  `aplicarFundoDoUpstream` põe o fundo do tema e faz o renderizador contar o fundo como
  preto para a cor 7, com recurso ao preto puro se o renderizador mudar. Provas:
  `neocad-viewer.spec.ts` (desligar e fundo), `cad-command-catalog.spec.ts` (V5) e o e2e
  "a barra de comandos do upstream não é oferecida (V5)", visto falhar com a função
  desfeita. O V4 já usava a linha própria desde o MT-KV-14b.

### MT-KV-13c: Aviso das entidades que a tela não exibe (V6)

- **Objetivo:** quando o caminho de exibição recusa uma entidade do kernel, a área de
  mensagens informa o tipo e a quantidade das não exibidas.
- **Arquivos no escopo:** `src/lib/render/tela-do-kernel.ts`, teste de unidade novo.
- **Critério de aceite:** spec 07, V6.
- **Fora de escopo:** desenhar as recusadas.
- **Depende de:** MT-KV-10.
- **Resultado (2026-11-01):** a tela do kernel guarda as entidades que não viram
  segmentos e `Screen::refused` as conta por tipo DXF, por espaço, só em camada visível
  (`screenRefused` na fachada, `CadDocument.getScreenRefused`). Hoje são a janela de
  layout e o texto sem traço. A `TelaDoKernel` avisa por `avisarCom` ao mostrar o espaço
  e quando uma edição muda a contagem, sem repetir o mesmo aviso; a página manda o aviso
  à área de mensagens. Provas: `o_que_nao_vira_traco_e_contado_por_tipo_e_espaco` e
  `a_janela_de_layout_lida_e_contada_como_nao_desenhada` (Rust), `tela-do-kernel.spec.ts`
  (recusa simulada, a prova da spec), `cad-document-sessao.spec.ts` e o e2e V6 com a
  fixture nova `with-viewport.dxf`, todos vistos falhar antes. A primeira versão somava
  14 914 bytes ao `.wasm` por trazer dois mapas de tipo novo; reaproveitando o mapa que a
  tela já usava e contando num vetor, ficou em +5 719 (485 816 bytes). N1 2,83 s, N2
  12,2 ms, N3 16,7 ms. Fora da lista do ticket, tocados: `tela.rs`, `lib.rs` da fachada,
  `cad-document.ts` e `+page.svelte`.

### MT-KV-14: Comandos de edição pelo kernel na linha de comando própria

Fatiado em 2026-11-02, ao escrever o aceite: o ticket pedia o motor de comandos, a entrada
de pontos, o componente visível, a seleção na tela e os comandos de edição do K3 de uma
vez. São cinco objetivos, cada um com prova própria. O `LINE` ganhou critérios na
[spec 10](../specs/10-desenho-basico.md) (D1–D6).

### MT-KV-14a: Motor de comandos, entrada de pontos e LINE

- **Objetivo:** módulo puro que recebe o texto confirmado e conduz o comando em curso por
  prompts, com o `LINE` como primeiro comando, despachado pelo `CadDocument`.
- **Arquivos no escopo:** `src/lib/command-line/motor.ts`, `pontos.ts`, `linha.ts` e os
  testes deles.
- **Critério de aceite:** spec 10, D1–D6; spec 08, C1b, C8 e C10 para o `LINE`, e a parte
  de C7 que não depende de tecla — `pnpm test command-line`.
- **Fora de escopo:** componente visual, teclas, clique na tela, outros comandos.
- **Depende de:** MT-UI-04.
- **Resultado (2026-11-02):** `pontos.ts` (`x,y`, `@dx,dy`, `d<a`, `@d<a`; ponto decimal),
  `motor.ts` (`MotorDeComandos`: prompt "Comando:", eco no histórico, resolução pela
  tabela da spec 08, texto ao comando em curso, inválida repete o prompt, recusa do
  kernel vira "O kernel recusou: <motivo>." e o comando continua, `Esc` encerra com
  "_Cancelado_", vazio repete o último iniciado; `lerOpcao` para C8) e `linha.ts` (D1–D6,
  com os prompts da versão em português do AutoCAD). A regra da camada corrente saiu da
  sonda para `camada.ts`, usada pelos dois. O `Desfazer` do LINE desfaz o passo quando a
  pilha está como o LINE a deixou e, se outra ação entrou depois, apaga a reta. O C6 já
  está no motor; a prova por tecla fica com o MT-KV-14b. Provas: `pontos.spec.ts`,
  `motor.spec.ts` e `linha.spec.ts` (46 casos, 27 vistos falhar por asserção; os 19 que
  passaram com o esboço são recusas), sobre `documento-falso.ts`.

### MT-KV-14b: Linha de comando visível, ligada ao motor (V4)

- **Objetivo:** a linha de comando própria, abaixo da tela, com prompt, histórico de
  mensagens, sugestões e as teclas `Enter`, `Espaço`, `Esc` e setas; `L` desenha pelo
  kernel e a tela reflete.
- **Arquivos no escopo:** `src/lib/components/workspace/CommandLine.svelte` (novo),
  `src/routes/+page.svelte`, `e2e/kernel-view.e2e.ts`, `e2e/command-line.e2e.ts` (novo).
- **Critério de aceite:** spec 07, V4 com a linha própria (sai o `test.fail()`); spec 08,
  C6, C7 e C12.
- **Fora de escopo:** tirar a barra do upstream (MT-KV-13b); clique na tela.
- **Depende de:** MT-KV-14a.
- **Resultado (2026-11-02):** `CommandLine.svelte`, abaixo do canvas: prompt, histórico
  (`role="log"`), sugestões (`role="listbox"`, nome em inglês, em português e apelidos)
  e as teclas `Enter`, `Espaço` (confirma, como no AutoCAD), `Esc` e setas. A página passa
  o documento do kernel e, depois de cada edição, relê o histórico do menu e a tela. O
  motor ganhou `sugerir`, que não sugere comando com outro em curso. O contrato que os
  testes observam está na spec 08. Provas: o V4 de `kernel-view.e2e.ts` desenha com `L` e
  passa sem `test.fail()`; `command-line.e2e.ts` cobre C5, C6, C7, C9 e C12 (0,8 ms do
  evento à lista). Os e2e falharam antes contra um esboço só com o contrato; o localizador
  da sugestão foi estreitado para `/^LINE LINHA/` porque `/LINE/` casava com outras
  opções. Pendências visuais: o botão flutuante "Mensagens" cobre o canto direito da
  linha, e a barra do upstream continua acima do canvas até o MT-KV-13b.

### MT-KV-14c: Seleção na tela própria

Fatiado em 2026-11-02: o `ERASE` foi para o MT-KV-14f, porque a seleção sozinha já tem
prova própria (kernel, tela e desempenho).

- **Objetivo:** selecionar entidades do kernel por clique, janela e cruzada na tela
  própria, com destaque, consultando o kernel por espaço.
- **Arquivos no escopo:** `kernel/neocad-wasm/src/tela.rs` e `lib.rs` (consultas da
  seleção e segmentos do destaque), `src/lib/services/cad-document.ts`,
  `src/lib/render/tela-do-kernel.ts`, `src/lib/render/selecao.ts` (novo),
  `e2e/kernel-view.e2e.ts`, `e2e/command-line.e2e.ts`, `e2e/desempenho.e2e.ts`.
- **Critério de aceite:** spec 10, S1–S6.
- **Fora de escopo:** `ERASE` e edição; grips; seleção por cerca ou laço.
- **Depende de:** MT-KV-14b.
- **Resultado (2026-11-02):** o kernel ganhou, na tela, `pick` (traço a até r do ponto,
  do mais perto ao mais longe), `select_area` (janela: todos os segmentos dentro;
  cruzada: algum segmento toca a área, por Liang–Barsky) e `segments_of` (destaque), por
  espaço e só em camada visível; na fachada, `screenPick`, `screenSelect` e
  `screenSegmentsOf`; no serviço, `pickOnScreen`, `selectOnScreen` e
  `getScreenSegmentsOf`. `src/lib/render/selecao.ts` guarda as regras (clique, `Shift`,
  janela de dois cliques, direção define janela ou cruzada); a `TelaDoKernel` liga ao
  mouse, desenha o destaque e o retângulo da janela por último e expõe `data-selecao`;
  `Esc` fora de campo e na linha de comando sem comando esvazia. Achados: (1) o
  `getEntitiesById` do serviço recusava a entidade inexistente, porque a fachada a manda
  como `undefined`, e não `null` — corrigido, com teste que reproduz; (2) o índice
  espacial era refeito inteiro na primeira consulta depois de cada edição, e o primeiro
  clique depois de uma linha nova levava 197 ms: agora é feito ao preparar a tela, e as
  entidades mexidas são conferidas à parte até 1 024 (`STALE_LIMIT`), quando o índice é
  refeito. Medidas (RTX 3070, 100 mil): clique 3,9–10 ms, janela pequena 3,5–16 ms; N1
  subiu para 3,05–3,10 s (o índice feito na abertura), N2 12 ms, N3 16,7 ms. Lacuna: a
  janela em volta do desenho inteiro (~90 mil) leva ~290 ms, quase tudo em ids indo e
  voltando entre kernel e tela; fica `test.fail()` e vira o MT-KV-14g. `.wasm` 503 179
  bytes (+17 363). Os e2e da seleção foram vistos falhar com o clique desligado.

### MT-KV-14g: Seleção mantida no kernel (S6 para seleção grande)

- **Objetivo:** a seleção passa a morar no kernel; a tela recebe só a contagem e os
  segmentos do destaque, e os ids só quando um comando os pede. Com isso, a janela em
  volta do desenho inteiro com 100 mil entidades fica em até 100 ms.
- **Arquivos no escopo:** `kernel/neocad-wasm/src/tela.rs` e `lib.rs`,
  `src/lib/services/cad-document.ts`, `src/lib/render/selecao.ts`,
  `src/lib/render/tela-do-kernel.ts`, `e2e/desempenho.e2e.ts` (sai o `test.fail()`).
- **Critério de aceite:** spec 10, S6, incluindo a janela em volta do desenho inteiro.
- **Fora de escopo:** novas formas de seleção.
- **Depende de:** MT-KV-14c.
- **Medida antes (2026-11-03, 90 001 selecionadas, ~350 ms):** a área no kernel com os
  ids indo à tela, 146 ms; os ids no conjunto da tela, ~19 ms; o destaque com os ids
  voltando ao kernel, 135 ms; o envio do destaque à placa, 46 ms. No nativo, o kernel
  sozinho leva 29 ms na área e 38 ms no destaque (100 mil, com círculos).
- **Desenho:** o kernel guarda o conjunto selecionado (de início, com a ordem de
  entrada; ver o resultado), aplica o
  clique e a janela (pondo ou tirando) e devolve só a contagem; monta o destaque; e, a
  cada edição, tira o que deixou de estar desenhado (S4). A tela guarda só a janela
  aberta e a contagem. Os ids vão à tela só quando um comando os pede (ERASE, MOVE…) e
  na lista de todas (`todas()`), que segue pela consulta de área sem mexer na seleção.
  Sai `screenSegmentsOf`, que só servia ao destaque.
- **Resultado (2026-11-03):** janela em volta do desenho inteiro (90 001 selecionadas)
  em ~70 ms, contra ~350 ms antes; o S6 grande perdeu o `test.fail()`. Em três passos:
  (1) a seleção mora no kernel (`select_area_into`, `change_selection`, `selection`,
  `selection_count`, poda no `update`) e a tela guarda só a janela e a contagem;
  (2) o destaque não copia segmentos: o kernel dá, por camada, as faixas (primeiro
  vértice e contagem) do bloco que a placa já tem (`selection_ranges`), e o WebGL2 as
  redesenha com `WEBGL_multi_draw` (uma chamada por faixa sem a extensão); o Canvas2D
  faz o mesmo na CPU; (3) a área ficou mais barata: a entidade cuja caixa está dentro
  da área entra sem buscar nem percorrer segmentos (o texto, de caixa estimada, segue
  conferido traço a traço), e o índice espacial, com muitos achados, marca as posições
  em vez de ordenar. Decisões no caminho: a seleção vive num espaço só (pôr noutro
  esvazia a do anterior, como já fazia a tela) e os ids vêm em ordem de id, não de
  entrada, o que nenhum comando usa; isso devolveu ~9 KB do `.wasm`. Defeito achado e
  corrigido: trocar o fundo apagava o destaque com a seleção ainda viva. Provas, vistas
  falhar antes por asserção: `tela.rs` (seleção num espaço só, faixas do bloco, poda na
  edição), `lib.rs` (fachada), `cad-document-sessao.spec.ts`, `canvas2d.spec.ts`,
  `tela-do-kernel.spec.ts` e `selecao.spec.ts`; e2e novo "o destaque aparece na cor da
  seleção e acompanha a movida", que lê os pixels e falha com o destaque desligado; e
  "com muitas selecionadas as faixas saem do bloco inteiro", que falha com as faixas
  quebradas. Com poucas selecionadas (`FEW_SELECTED`, 64), as faixas pulam a camada sem
  nenhuma delas e param na última, o que devolveu o clique a 6–11 ms (tinha ido a
  12–26 ms percorrendo a camada inteira). O `.wasm` foi a 523 992 bytes (+11 368).
  Crítica do GLM-5.2 não rodou: o gateway estava fora da rede (impedimento aberto).

### MT-KV-14f: ERASE e a tecla Delete

- **Objetivo:** `ERASE` / `APAGAR` / `E` apaga a seleção num só passo de desfazer, com
  prompt de seleção quando não há nada selecionado; `Delete` faz o mesmo.
- **Arquivos no escopo:** fachada e serviço (apagar vários de uma vez),
  `src/lib/command-line/` (`apagar.ts`, motor, registro),
  `CommandLine.svelte`, `e2e/command-line.e2e.ts`.
- **Critério de aceite:** spec 10, E1–E3.
- **Fora de escopo:** opções do prompt de seleção (`L`, `TODOS`…).
- **Depende de:** MT-KV-14c.
- **Resultado (2026-11-02):** `removeEntities` na fachada (uma edição só; se uma não
  existe, nada é apagado) e `CadDocument.eraseEntities`. O motor ganhou `iniciar`, para o
  comando que já tem o que precisa responder sem prompt, e o contexto dos comandos passou
  a ver a seleção da tela. `apagar.ts`: com seleção, apaga e encerra; sem ela, pede
  "Selecione objetos:" e apaga o selecionado ao confirmar o vazio. `ERASE` entrou no
  registro e aparece disponível no catálogo. A `CommandLine` trata `Delete` fora de campo
  de texto, sem comando e com seleção, como `_ERASE`. Provas: Rust
  (`apagar_varias_e_um_so_passo_e_nada_se_uma_falta`), `apagar.spec.ts`,
  `cad-document-sessao.spec.ts` e os e2e E1–E3, todos vistos falhar antes. `.wasm`
  504 234 bytes (+1 055).

### MT-KV-14d: Comandos de edição do K3 pela linha (V5b)

Fatiado em 2026-11-02: dez comandos com prompts e riscos diferentes. Cada fatia escreve
os critérios dos seus comandos na spec 10 antes de implementar; o V5b (recusa do kernel
no histórico) já está no motor e vale para todas.

### MT-KV-14d1: MOVE e COPY

- **Objetivo:** `MOVE` / `MOVER` / `M` e `COPY` / `COPIAR` / `CO` sobre a seleção, com
  ponto base e segundo ponto, pelo kernel.
- **Arquivos no escopo:** `src/lib/command-line/` (`mover.ts`, `copiar.ts`, a etapa de
  seleção comum, motor, registro) e os testes; `e2e/command-line.e2e.ts`.
- **Critério de aceite:** spec 10, M1–M4.
- **Fora de escopo:** opção `Deslocamento` do ponto base; `Matriz` do `COPY`.
- **Depende de:** MT-KV-14f.
- **Resultado (2026-11-02):** `selecao-etapa.ts` (`sobreASelecao`: segue com a seleção ou
  pede "Selecione objetos:"; sem nada, encerra sem mudar; ao terminar, esvazia a
  seleção), `pontos-do-prompt.ts` (ponto ou a mensagem do esperado, comum aos comandos),
  `mover.ts` e `copiar.ts`, registrados em `comandos.ts`. O `COPY` desfaz a última cópia
  como o LINE desfaz a última reta (desfaz o passo se a pilha está como ele a deixou;
  senão, apaga as cópias) e mantém `Sair`/`Desfazer` depois da primeira cópia, mesmo
  desfeita — defeito pego pelo teste antes do commit. Provas: `mover.spec.ts` (8 casos,
  7 vistos falhar por asserção; o de M4 o esboço já cumpria) e o e2e "MOVE e COPY sobre a
  seleção", visto falhar antes do registro. O kernel não mudou: `moveEntities` e
  `copyEntities` já existiam.

### MT-KV-14d2: ROTATE, MIRROR e SCALE

- **Objetivo:** `ROTATE` / `ROTAC` / `RO`, `MIRROR` / `ESPELHAR` / `MI` e `SCALE` /
  `ESCALA` / `SC` sobre a seleção, pelo kernel, cada um num só passo de desfazer.
- **Arquivos no escopo:** fachada e serviço (espelhar mantendo as originais numa edição
  só), `src/lib/command-line/` (`girar.ts`, `espelhar.ts`, `escalar.ts`, `pontos.ts`,
  registro) e os testes; `e2e/command-line.e2e.ts`.
- **Critério de aceite:** spec 10, R1–R4.
- **Fora de escopo:** opções `Copiar` e `Referência`.
- **Depende de:** MT-KV-14d1.
- **Resultado (2026-11-02):** a fachada ganhou `mirrorCopyEntities` (copia e espelha a
  cópia na mesma edição: as originais ficam e o `U` desfaz tudo), e o serviço
  `mirrorCopyEntities`. `pontos.ts` ganhou `lerNumero`. `girar.ts` (graus anti-horários
  ou um ponto, valendo a direção da base), `espelhar.ts` (`Não` por padrão, `Sim` espelha
  as originais; pontos iguais recusados) e `escalar.ts` (fator maior que zero), todos
  sobre a etapa de seleção comum e registrados. Provas: Rust
  (`espelhar_com_copia_mantem_a_original_num_so_passo`), `transformar.spec.ts`,
  `cad-document-sessao.spec.ts` e o e2e "ROTATE, MIRROR e SCALE", vistos falhar antes.
  `.wasm` 505 711 bytes (+1 477).

### MT-KV-14d3: OFFSET

- **Objetivo:** `OFFSET` / `DESLOCAMENTO` / `O` pela linha: distância, objeto escolhido
  pelo clique na tela, lado digitado; repete até `Sair`.
- **Arquivos no escopo:** `src/lib/command-line/` (`deslocar.ts`, aviso de seleção no
  motor, registro), `src/lib/render/tela-do-kernel.ts` (avisar quando a seleção muda),
  `CommandLine.svelte`, `ViewerScreen.svelte`, `+page.svelte` e os testes.
- **Critério de aceite:** spec 10, O1–O4.
- **Fora de escopo:** opções `Através`, `Apagar`, `Camada`, `Múltiplo`; ponto do lado
  pelo clique (MT-KV-14h).
- **Depende de:** MT-KV-14d1.
- **Resultado (2026-11-02):** o motor ganhou `selecaoMudou()`, que entrega a seleção ao
  comando em curso que tenha `aoSelecionar`; a `TelaDoKernel`, `aoMudarSelecao`, chamado
  só quando um clique muda a seleção; a página conta essas mudanças e a `CommandLine`
  repassa ao motor. `deslocar.ts`: distância maior que zero, objeto pelo clique (sem
  `Enter`), lado digitado, uma paralela por passo, `Desfazer` e `Sair`; o objeto sai
  antes da chamada ao kernel, para a recusa voltar ao pedido de objeto. Provas:
  `deslocar.spec.ts`, o caso novo em `tela-do-kernel.spec.ts` e o e2e "OFFSET: o objeto é
  escolhido pelo clique", vistos falhar antes. Kernel inalterado (`offsetEntity` já
  existia).

### MT-KV-14d4: TRIM e EXTEND

- **Objetivo:** `TRIM` / `APARAR` / `TR` e `EXTEND` / `ESTENDER` / `EX` com arestas pela
  seleção e objeto pelo clique, que vai ao comando com o ponto clicado (modo de escolha
  da tela, que passa a servir também ao `OFFSET`).
- **Arquivos no escopo:** `src/lib/command-line/` (`aparar.ts`, motor, `deslocar.ts`,
  registro), `src/lib/render/tela-do-kernel.ts`, `CommandLine.svelte`,
  `ViewerScreen.svelte`, `+page.svelte` e os testes.
- **Critério de aceite:** spec 10, T1–T4 (e O1 continua valendo).
- **Fora de escopo:** modo rápido, cerca, projeção.
- **Depende de:** MT-KV-14d3.
- **Resultado (2026-11-02):** a tela ganhou o modo de escolha (`definirEscolha`): com ele
  ligado, o clique vai ao comando com o que está sob ele, o ponto e o raio, e não mexe na
  seleção; e `todas()`, as entidades do espaço mostrado. O motor ganhou `querEscolha` e
  `escolher`, e a `CommandLine` liga e desliga o modo a cada passo. Isso substituiu o
  aviso de seleção do MT-KV-14d3 (o `OFFSET` passou a usar a escolha), para não ficarem
  dois mecanismos. `aparar.ts`: `TRIM` e `EXTEND` numa forma comum (arestas pela
  seleção ou todas; objeto pelo clique, repetido; `Desfazer` só do que é dele). Provas:
  `aparar.spec.ts`, `deslocar.spec.ts` e `tela-do-kernel.spec.ts` atualizados, e o e2e
  "TRIM e EXTEND", vistos falhar antes. O e2e passou uma vez sem o `EXTEND` registrado,
  porque o vazio repetia o `LINE` e o clique o selecionava; ganhou a verificação do
  prompt e da seleção vazia, e então falhou sem o comando e passou com ele. Kernel
  inalterado.

### MT-KV-14d5: FILLET e CHAMFER

- **Objetivo:** `FILLET` / `CONCORD` / `F` e `CHAMFER` / `CHANFRO` / `CHA`, com os dois
  objetos pelo clique e raio e distâncias que valem para a sessão.
- **Arquivos no escopo:** `src/lib/command-line/` (`concordar.ts`, registro) e os testes;
  `e2e/command-line.e2e.ts`.
- **Critério de aceite:** spec 10, F1–F4.
- **Fora de escopo:** opções `Polilinha`, `Aparar`, `Múltiplo`, `Ângulo` e `mÉtodo`.
- **Depende de:** MT-KV-14d4.
- **Resultado (2026-11-02):** `concordar.ts`: `FILLET` e `CHAMFER` numa forma comum (dois
  objetos pelo modo de escolha, opção `Raio` ou `Distância` com valores da sessão,
  guardados pela fábrica de cada comando). Com eles, os dez comandos de edição do K3
  estão na linha de comando, e o V5b ganhou prova de ponta a ponta: concordar duas
  retas paralelas mostra "O kernel recusou:" no histórico e não muda a tela (visto
  falhar com a mensagem desligada no motor). Achado: o documento falso do MT-KV-14a
  recusava reta de comprimento zero, mas o kernel (como o AutoCAD) a aceita; a recusa
  inventada saiu, e o teste do LINE passou a simular a recusa explicitamente. Provas:
  `concordar.spec.ts` (7 casos, vistos falhar) e os e2e "FILLET e CHAMFER" e V5b.
  Kernel inalterado.

### MT-KV-14h: Pontos pelo clique na tela

- **Objetivo:** quando um prompt pede ponto, o clique na tela própria o entrega ao
  comando, com prendimento aos pontos notáveis do kernel e marcador sob o cursor.
- **Arquivos no escopo:** `kernel/neocad-wasm/src/tela.rs` e `lib.rs` (prendimento pelo
  índice da tela, por espaço), `src/lib/services/cad-document.ts`,
  `src/lib/render/tela-do-kernel.ts`, `src/lib/command-line/` (motor, etapa de seleção e
  os comandos que pedem ponto), `CommandLine.svelte`, `ViewerScreen.svelte`,
  `+page.svelte`, os testes e `e2e/desempenho.e2e.ts`.
- **Critério de aceite:** spec 10, P1–P4.
- **Fora de escopo:** rastreamento polar, ortogonal, entrada dinâmica; modos
  perpendicular, tangente e mais próximo.
- **Depende de:** MT-KV-14d5.
- **Resultado (2026-11-02):** o kernel ganhou `Screen::snap` (e `screenSnap` na fachada,
  `snapOnScreen` no serviço): prendimento por espaço, só entre entidades desenhadas em
  camada visível, pelas candidatas do índice da tela. A primeira versão passou nos
  testes de unidade, mas o P4 a reprovou: com o desenho todo enquadrado, os 10 pixels
  de alcance valiam ~520 unidades, e a interseção entre milhares de candidatas levou
  5,5 s num movimento. Agora entram só as que têm o traço (ou o centro) ao alcance, e as
  32 mais perto (`SNAP_LIMIT`): pior movimento 13,4 ms, mediana 0,15 ms. A tela ganhou o
  modo de ponto (`definirPonto`), com marcador amarelo e `data-clique` e
  `data-prendimento`; os modos de seleção, escolha e ponto se excluem. Os comandos dizem
  quando querem ponto (`querPonto`), a etapa de seleção passou a repassar ponto e escolha
  ao comando de dentro, e a `CommandLine` entra com o ponto clicado como texto
  (`formatarPonto`, sem perder precisão). Provas: Rust (prendimento por espaço, desenho
  denso), fachada, serviço, `tela-do-kernel.spec.ts`, `pontos-clique.spec.ts`, os e2e
  "LINE pelos cliques" e P4, vistos falhar antes. Pendências de aparência: um marcador
  por modo e a linha elástica até o cursor. `.wasm` 512 624 bytes (+6 913).

### MT-KV-14e: Edição sobre entidade não modelada (V7)

- **Objetivo:** o clique em entidade que só o upstream desenha responde, no histórico da
  linha de comando, "<tipo>: entidade ainda não editável.", sem mudar a seleção nem o
  documento, tanto no modo de seleção quanto num pedido de objeto.
- **Arquivos no escopo:** `src/lib/viewer/neocad-viewer.ts` (o tipo sob o ponto),
  `src/lib/render/tela-do-kernel.ts`, `src/lib/command-line/motor.ts`,
  `CommandLine.svelte`, `ViewerScreen.svelte`, `+page.svelte`, os testes e
  `e2e/command-line.e2e.ts`.
- **Critério de aceite:** spec 07, V7, com o detalhe escrito lá.
- **Fora de escopo:** editar essas entidades; avisar na janela.
- **Depende de:** MT-KV-14h.
- **Resultado (2026-11-02):** o adaptador ganhou `tipoSob` / `tipoNaoModeladoSob` (o
  `pick` da vista do upstream e o `dxfTypeName` pelo `blockTable.getEntityById`); a
  tela, `consultarNaoModelado` e `aoNaoEditavel`: quando o clique não pega entidade do
  kernel e o upstream está por baixo (espaço-modelo), ela pergunta o tipo; no modo de
  seleção avisa e não abre janela, e no de escolha manda o tipo junto (`naoEditavel`),
  que o motor responde sem chamar o comando. A mensagem vai ao histórico da linha de
  comando. Provas: `neocad-viewer.spec.ts`, `tela-do-kernel.spec.ts`,
  `deslocar.spec.ts` e o e2e V7 com `with-unsupported.dxf` (visto falhar com a consulta
  desligada); a SOLID aparece como `TRACE`, como previsto. A suíte completa mostrou uma
  intermitência antiga nos testes de clique: o canvas muda de tamanho quando a barra de
  progresso do upstream some, e um clique calculado antes errava o alvo; os auxiliares
  `abrir` e `clicarNoDesenho` passaram a esperar a carga, e três rodadas seguidas
  passaram.

### MT-KV-15: Verificação na NVIDIA

- **Objetivo:** roteiro manual que abre o desenho sintético, faz pan, zoom e uma edição
  no app empacotado, em Linux e Windows, na placa NVIDIA do mantenedor. O registro diz
  que AMD e Intel são presumidas compatíveis, por o código usar só WebGL2 e canvas 2D, e
  pede relato de quem as tiver.
- **Arquivos no escopo:** `docs/verificacao-gpu.md` (novo).
- **Critério de aceite:** spec 00, N5: registro da NVIDIA nos dois sistemas, incluindo
  o WebKitGTK no Linux.
- **Fora de escopo:** correções que o roteiro revelar, e relatos futuros de AMD ou Intel
  (viram tickets).
- **Depende de:** MT-KV-12.
- **Fatiado (2026-11-04):** o mantenedor tem só Linux com NVIDIA. Este ticket fica com o
  Linux (WebKitGTK); o Windows vai para o MT-KV-15b. Roteiro em
  [`docs/verificacao-gpu.md`](../verificacao-gpu.md), com bloco de resultado a preencher.

- **Resultado (2026-11-04):** rodado pelo mantenedor na RTX 3070 (driver 595.99.02,
  Wayland, WebKitGTK 2.52.6): caminho `webgl2`; pan, zoom, reta com desfazer e janela
  e cruzada sem problema. A abertura dos 100 mil levou ~7 s (meta N1: 5 s; 3,3 s no
  Chromium dos e2e), ~3 s deles antes de a porcentagem aparecer: vira o MT-KV-17.
  Registro em [`docs/verificacao-gpu.md`](../verificacao-gpu.md#resultados-registrados).

### MT-KV-17: Abertura do desenho grande no app empacotado (N1 no WebKitGTK)

- **Objetivo:** saber onde vão os ~7 s de abertura dos 100 mil no app empacotado
  (Linux, WebKitGTK), contra 3,3 s no Chromium, e trazer para até 5 s. Os ~3 s antes
  da porcentagem apontam para a leitura do arquivo (diálogo e passagem dos ~14 MB pelo
  IPC do Tauri), antes do kernel.
- **Arquivos no escopo:** a definir pela medida (`src/lib/services/cad-file.ts` e o lado
  Tauri da leitura são os primeiros suspeitos).
- **Critério de aceite:** medida por etapa registrada no ticket; spec 00, N1 (até 5 s)
  no app empacotado, conferido pelo mantenedor.
- **Fora de escopo:** o tempo do upstream ao desenhar o não modelado.
- **Depende de:** nenhum.
- **Medida (2026-12-29):** marcas `neocad:abertura:<etapa>` (`performance.mark`, em
  `services/tempos-de-abertura.ts`), lidas pelo teste N1 e por um roteiro em WebKitGTK
  2 (o motor do Tauri no Linux) sob Xvfb, soltando o sintético de 100 mil. Em ms desde
  a escolha:

  | Etapa                          | Chromium, antes | WebKitGTK, antes | Chromium, depois | WebKitGTK, depois |
  | ------------------------------ | --------------- | ---------------- | ---------------- | ----------------- |
  | arquivo lido                   | ~35             | ~40–100          | ~30              | ~45               |
  | DXF lido no kernel (`openDxf`) | ~2 040          | ~3 500           | ~490             | ~500              |
  | tela com o desenho (N1)        | ~2 530          | ~4 200           | ~990             | ~1 190            |
  | upstream terminou              | ~5 900          | ~7 900           | ~4 270           | ~4 880            |

  **A hipótese do ticket estava errada:** os ~3 s antes da porcentagem não eram a
  leitura do arquivo, e sim a montagem do documento no kernel, que roda antes de o
  upstream começar. Nativamente, `build_document` levava 2,03 s dos 2,3 s: cada
  entidade inserida passava por `BlockRecord::push_entity`, que procura duplicata com
  `Vec::contains`, e a montagem crescia com o quadrado do número de entidades.

- **Resultado (2026-12-29):** a inserção de entidade recém-criada usa
  `push_new_entity`, sem a procura (o id vem de slot vago da arena e os blocos só
  guardam entidades vivas). Teste `inserir_entidades_custa_tempo_linear`: vermelho com
  4× entidades custando 15,9× (229 ms → 3,63 s); verde depois. `build_document` nativo:
  2,03 s → 23 ms. O teste N1 passou a registrar as etapas. Falta: o mantenedor conferir
  o N1 no app empacotado (a leitura pelo diálogo e pelo IPC do Tauri não é medível
  aqui, e a CSP do MT-UI-01 ainda não foi vista no app, MT-UI-03).

### MT-KV-15b: Verificação na NVIDIA, Windows

- **Objetivo:** o mesmo roteiro de [`docs/verificacao-gpu.md`](../verificacao-gpu.md) no
  Windows (WebView2), com o resultado registrado lá.
- **Arquivos no escopo:** `docs/verificacao-gpu.md`.
- **Critério de aceite:** spec 00, N5, parte Windows: linha na tabela de resultados.
- **Fora de escopo:** correções que o roteiro revelar (viram tickets).
- **Depende de:** máquina Windows com NVIDIA, que o mantenedor não tem.

### MT-KV-16: Aplicar o orçamento de tamanho (ADR 0009)

- **Objetivo:** o build de release falha com o `.wasm` do kernel acima de 600 000 bytes
  ou com o total de `build/` acima do registro versionado.
- **Arquivos no escopo:** `scripts/build-kernel.mjs`, script novo de conferência do
  total em `scripts/`, registro do total (arquivo novo), `package.json`,
  `docs/specs/06-fachada-wasm.md` (W5).
- **Critério de aceite:** com o registro um byte abaixo da medida, `pnpm build` falha
  com mensagem que cita os dois números; com o registro igual, passa. O teto do kernel
  conferido do mesmo jeito.
- **Fora de escopo:** reduzir o upstream.
- **Depende de:** ADR 0009 aceito.
- **Resultado (2026-11-01):** `scripts/size-budget.json` guarda o teto (600 000) e o
  registro do total (12 921 011, folga 262 144, conforme a revisão do ADR);
  `scripts/size-budget.mjs` confere, chamado no fim do `pnpm build` e pelo build do
  kernel. Visto falhar com o registro abaixo da medida e o teto um byte abaixo dela.
