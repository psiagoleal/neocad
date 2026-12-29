<!-- Caminho relativo: docs/handoff-arquivo.md -->

# Arquivo do handoff

> Histórico do [`CURRENT-STATE.md`](./CURRENT-STATE.md), **append-only**. Consulte sob
> demanda para entender por que algo foi decidido; não é preciso ler para retomar o
> trabalho.

## Índice

- [Rodada de 2026-11-28: casca compacta](#rodada-de-2026-11-28-casca-compacta) — MT-UI-15
- [Rodada de 2026-11-04: seleção no kernel, vírgula decimal e Desenho1](#rodada-de-2026-11-04-seleção-no-kernel-vírgula-decimal-e-desenho1) — MT-KV-14g, MT-UI-08, MT-KV-15, MT-UI-09
- [Rodada de 2026-11-02: seleção e edição na tela](#rodada-de-2026-11-02-seleção-e-edição-na-tela) — MT-KV-14c, 14d1–14d5, 14f, 14h, 14e
- [Rodada de 2026-11-02: upstream sem comandos](#rodada-de-2026-11-02-upstream-sem-comandos) — MT-KV-13b, MT-UI-05
- [Rodada de 2026-11-02: linha de comando visível](#rodada-de-2026-11-02-linha-de-comando-visível) — MT-KV-14b
- [Rodada de 2026-11-02: motor de comandos e LINE](#rodada-de-2026-11-02-motor-de-comandos-e-line) — MT-KV-14a
- [Rodada de 2026-11-02: resolvedor de comandos](#rodada-de-2026-11-02-resolvedor-de-comandos) — MT-UI-04
- [Rodada de 2026-11-01: aviso do que a tela não exibe](#rodada-de-2026-11-01-aviso-do-que-a-tela-não-exibe) — MT-KV-13c
- [Rodada de 2026-11-01: upstream por baixo](#rodada-de-2026-11-01-upstream-por-baixo) — MT-KV-13a
- [Rodada de 2026-11-01: texto na tela](#rodada-de-2026-11-01-texto-na-tela) — MT-KV-11
- [Rodada de 2026-11-01: a tela acompanha a edição](#rodada-de-2026-11-01-a-tela-acompanha-a-edição) —
  MT-KV-12: sonda, `data-caixa`, V2, V3 e N2.
- [Rodada de 2026-11-01: orçamento e tela própria](#rodada-de-2026-11-01-orçamento-e-tela-própria) —
  ADR 0009 aceito, MT-KV-16 e MT-KV-10 (tela em WebGL2 e canvas 2D).
- [Rodada de 2026-10-31: camada da GPU](#rodada-de-2026-10-31-camada-da-gpu) — MT-KV-09
  (WebGL2 em TypeScript), ADR 0009 proposto e o ADR 0008 aceito.
- [Rodada de 2026-10-30: KV, prova e medida](#rodada-de-2026-10-30-kv-prova-e-medida) —
  MT-KV-01 a 04: a perda provada, o gerador sintético e os dois spikes.
- [Rodada de 2026-10-30: K3 fechada](#rodada-de-2026-10-30-k3-fechada) — MT-K3-12 (Rust e
  TypeScript); CI de `e92a6bf` verde nos 8 jobs.
- [Rodada de 2026-10-29: K3, aparar e concordar](#rodada-de-2026-10-29-k3-aparar-e-concordar) —
  MT-K3-10, MT-K3-11 e a correção da tabela da spec 05.
- [Rodada de 2026-10-29: review e reorganização](#rodada-de-2026-10-29-review-e-reorganização) —
  review, ADR 0007, specs, plano, higiene HG-01..06 e MT-K3-13.
- [Rodadas até 2026-09-25](#rodadas-até-2026-09-25) — fases K1, K2, KL e o início de K3,
  movidas como estavam em 2026-10-29 (MT-HG-02).

## Rodada de 2026-11-28: casca compacta

### Último turno

- **Data:** 2026-11-28
- **Branch:** `feat/kernel-cad-k3` · PR em rascunho
  [#2](https://github.com/psiagoleal/neocad/pull/2)
- **Commit:** `46593cb` (MT-UI-15); antes, `e8db593` (resultado do MT-KV-15)
- **Estado da árvore:** limpa após o commit · **DoD:** ver a mensagem do commit
  (`make kernel-check`, `pnpm build` com o orçamento, `pnpm lint`, `pnpm check`,
  `pnpm test`)

### Metas cumpridas neste turno

- **MT-UI-15:** casca compacta. Na janela de 1280×720 a área de desenho foi de 270
  para 574 px de altura: barra de menus numa linha só, menus de texto com itens de
  ~24 px, sem o cabeçalho "Canvas CAD", sem margens em volta, um só botão "Mensagens",
  progresso flutuando sobre o desenho. Critérios I5–I8 na spec 11.
- Corrigido: abrir um arquivo antes de o upstream terminar de montar falhava ("Viewer
  CAD ainda não foi inicializado.") e deixava a carga em 0%; o botão da tela inicial
  escondia a corrida. `openDocument` agora espera a montagem em curso.
- Sem gateway hoje (fim de semana): testes e revisão feitos por mim.
- A rodada anterior (MT-KV-14g, MT-UI-08, MT-KV-15, spec 11, MT-UI-09) está no
  [arquivo](handoff-arquivo.md#rodada-de-2026-11-04-seleção-no-kernel-vírgula-decimal-e-desenho1).

## Rodada de 2026-11-04: seleção no kernel, vírgula decimal e Desenho1

Commit `94f03df`.

- **MT-KV-14g:** a seleção mora no kernel (`select_area_into`, `change_selection`,
  `selection`, `selection_count`, poda a cada edição); a tela guarda só a janela aberta e
  a contagem. O destaque não copia segmentos: o kernel dá as faixas (primeiro vértice e
  contagem) dos blocos que a placa já tem, redesenhadas com `WEBGL_multi_draw` (ou na CPU,
  no canvas 2D). A área aceita direto a entidade com caixa dentro, e o índice espacial
  deixou de ordenar achados grandes. **S6 com 90 001 selecionadas: ~350 → 69 ms**, sem
  `test.fail()`; clique 6–11 ms. Mudanças de comportamento: a seleção vive num espaço só
  e os ids vêm em ordem de id. Corrigido: trocar o tema apagava o destaque com a seleção
  viva. `.wasm` 523 992 bytes (+11 368). Parte 1 em `9dd4617`; parte 2 em `5fc46a6`.
- Crítica do GLM-5.2 sobre o MT-KV-14g (2026-11-04, duas rodadas por metade do diff):
  só um comentário desatualizado se confirmou, corrigido; o resto não resistiu à leitura.
- **MT-UI-08:** `Exibir > Vírgula decimal` troca a entrada e a saída para `1,5;2`,
  lembrado entre sessões; o ponto e vírgula também separa coordenadas no modo padrão.
  Critérios D7–D10 na spec 10. Testes de unidade escritos pelo GLM-5.2 só a partir dos
  critérios (os `qwen3-coder` do gateway estavam sem instância saudável).
- **MT-KV-15:** rodado pelo mantenedor no Linux (RTX 3070, WebKitGTK): `webgl2`, pan,
  zoom, edição e seleção sem problema; a abertura dos 100 mil levou ~7 s (meta 5 s),
  que virou o MT-KV-17. O Windows virou o MT-KV-15b (sem máquina).
- Do uso do app empacotado: área de desenho com 224 px de altura; linha de comando
  deve flutuar com histórico sob demanda; digitar em qualquer lugar deve ir para a
  linha. Viraram MT-UI-15, 16 e 17, na frente dos menus.
- **Spec 11 e casca do aplicativo** (decisões de 2026-11-04): abrir no `Desenho1`, aba
  `Início`, barra de menus clássica primeiro e faixa de opções depois, tema escuro,
  aparência própria. Tickets MT-UI-09 a 14.
- **MT-UI-09:** o app abre no `Desenho1`; `Arquivo > Novo` e `Abrir` pedem confirmação
  com alterações. Três defeitos achados pelos testes e corrigidos (ver o ticket).

## Rodada de 2026-11-02: seleção e edição na tela

Commit `39e225d`.

- **MT-KV-14c fatiado** (commit `75a9f37`): 14c é a seleção; o `ERASE` foi para o 14f.
  Critérios S1–S6 e E1–E3 na spec 10.
- **MT-KV-14c:** clique, janela e cruzada na tela própria, com destaque, consultando o
  kernel por espaço (`pickOnScreen`, `selectOnScreen`, `getScreenSegmentsOf`).
  `data-selecao` exposto. O índice espacial passou a ser feito ao preparar a tela e
  atualizado aos poucos depois das edições (clique: 197 → 4–10 ms com 100 mil).
- Corrigido: `getEntitiesById` recusava entidade apagada (`undefined` da fachada).
- Lacuna registrada: janela em volta do desenho inteiro (~90 mil) leva ~290 ms; fica
  `test.fail()` até o MT-KV-14g (seleção mantida no kernel).
- **MT-KV-14f:** `ERASE` / `APAGAR` / `E` apaga a seleção num só passo de desfazer, com
  prompt "Selecione objetos:" quando não há seleção; `Delete` fora de campo faz o mesmo.
  A fachada ganhou `removeEntities` (tudo ou nada).
- **MT-KV-14d fatiado** em 14d1–14d5 (commit `b431fc8`); **MT-KV-14d1:** `MOVE` e
  `COPY` sobre a seleção, com a etapa "Selecione objetos:" comum aos comandos de edição.
- **MT-KV-14d2:** `ROTATE`, `MIRROR` (mantém as originais por padrão, num só passo, pelo
  novo `mirrorCopyEntities`) e `SCALE` pela linha.
- **MT-KV-14d3:** `OFFSET` pela linha, com o objeto escolhido pelo clique; o motor passou
  a receber da tela o aviso de seleção. Aberto o MT-KV-14h (pontos pelo clique na tela).
- **MT-KV-14d4:** `TRIM` e `EXTEND`; a tela ganhou o modo de escolha (o clique vai ao
  comando com o ponto e não seleciona), que também passou a servir ao `OFFSET`.
- **MT-KV-14d5:** `FILLET` e `CHAMFER`. Os dez comandos de edição do K3 estão na linha
  de comando; V5b provado de ponta a ponta.
- **MT-KV-14h:** pontos pelo clique, com prendimento pelo kernel (por espaço, só o que
  está perto) e marcador; o `LINE` se desenha clicando. P4: pior movimento 13,4 ms com
  100 mil (margem pequena até 16 ms).
- **MT-KV-14e (V7):** clicar em entidade que só o upstream desenha responde "entidade
  ainda não editável" com o tipo. Os testes de clique passaram a esperar a carga do
  upstream (uma intermitência antiga de layout).

## Rodada de 2026-11-02: upstream sem comandos

Commit `8d868f6`.

- **Decisões do mantenedor:** a recusa do V5b fica no histórico da linha de comando; o
  modo de vírgula decimal vira o MT-UI-08 (commit `4946991`); o ADR 0011 substitui o item
  1 do ADR 0001 (catálogo).
- **MT-KV-13b + MT-UI-05:** o upstream não oferece mais comando algum (barra escondida,
  `sendStringToExecute` inerte). O catálogo `Ajuda > Comandos CAD` vem da tabela da spec
  08 e do registro `src/lib/command-line/comandos.ts`, bilíngue, com disponibilidade.
- Corrigida uma regressão do MT-KV-13a vista nas capturas: a cor 7 do upstream saía
  preta no tema escuro.

## Rodada de 2026-11-02: linha de comando visível

Commit `8ac0a83`.

- **MT-KV-14b:** linha de comando própria abaixo do canvas, ligada ao motor: prompt,
  histórico, sugestões bilíngues, `Enter`/`Espaço`/`Esc`/setas. `L` desenha pelo kernel,
  e o **V4 passa** (saiu o `test.fail()`). C5, C6, C7, C9 e C12 provados em
  `e2e/command-line.e2e.ts`.
- Decidido com o mantenedor: a recusa do V5b fica no histórico da linha de comando (spec
  07); o modo de vírgula decimal entra na spec 10 como decisão e vira o MT-UI-08.

## Rodada de 2026-11-02: motor de comandos e LINE

Commit `9e46d83`.

- **MT-KV-14 fatiado** em 14a–14e (commit `b38bbb8`): motor e LINE; linha visível e V4;
  seleção e ERASE; edição do K3 e V5b; V7. A spec 10 ganhou os critérios do LINE e da
  entrada de pontos (D1–D6), com ponto decimal e vírgula entre coordenadas, como no
  AutoCAD.
- **MT-KV-14a:** `src/lib/command-line/` tem o motor de comandos (prompts, eco, opção em
  português ou inglês, recusa do kernel como mensagem, `Esc`, vazio repete), a leitura de
  pontos e o `LINE`, todos testados sobre um documento falso. Ainda sem componente
  visível.

## Rodada de 2026-11-02: resolvedor de comandos

Commit `a54d1fa`.

- **MT-UI-04:** resolvedor de comandos bilíngue em `src/lib/command-line/` (C1–C5, C9 da
  spec 08): nome em inglês, em português e apelido, sem caixa nem acento, prefixos `_`
  e `-`, "ainda não disponível" × "comando desconhecido", sugestões nos dois idiomas. A
  tabela da spec entra no bundle com `?raw`. 225 linhas testadas; 634 textos, nenhuma
  colisão. Ainda não está ligado à interface.

## Rodada de 2026-11-01: aviso do que a tela não exibe

Commit `6e71b4c`.

- **MT-KV-13c (V6):** a tela do kernel conta, por espaço e tipo, o que não vira traço (hoje
  a janela de layout e o texto vazio, em camada visível) e avisa a área de mensagens ao
  mostrar o espaço e quando uma edição muda a contagem. Fixture nova `with-viewport.dxf`.
- O `.wasm` foi a 485 816 bytes (+5 719). A primeira versão somava 14 914; o custo vinha
  de dois mapas de tipo novo, e reaproveitar o mapa da tela resolveu. N1 2,83 s, N2
  12,2 ms, N3 16,7 ms.

## Rodada de 2026-11-01: upstream por baixo

Commit `94c0630`.

- **MT-KV-13a:** com o DXF lido pelo kernel, o upstream desenha por baixo só os tipos que a
  tela própria não desenha (SOLID, HATCH, INSERT, MTEXT…). O kernel informa a lista
  (`CadDocument.getScreenEntityTypes`); o adaptador filtra só durante a abertura, então o
  que a barra do upstream desenhar continua aparecendo. A tela própria fica transparente
  no espaço-modelo e a vista do upstream segue pan e zoom; nos layouts, ela fica opaca.
- Provado no e2e com `with-unsupported.dxf` (visto falhar antes) e conferido em captura.
  RTX 3070, 100 mil entidades: N1 2,88 s, N2 12,3 ms, N3 16,7 ms. `.wasm` 480 097 bytes.

## Rodada de 2026-11-01: texto na tela

Commit `607604c`.

- **MT-KV-11:** o texto do kernel aparece na tela, nos dois caminhos de desenho. A fonte
  é a Hershey Roman Simplex, embutida em `neocad-geometry`
  ([ADR 0010](adr/0010-texto-da-tela-em-fonte-de-traco.md)). O mantenedor escolheu a
  fonte e autorizou o download. O kernel compõe os acentos e entende `%%d`, `%%p`,
  `%%c`, `%%%` e `%%nnn`. O texto vira segmentos no bloco da camada, então o desenhista
  em TypeScript não mudou.
- **V1 com texto** provado em `e2e/kernel-view.e2e.ts` (`with-text.dxf`), visto falhar
  com o texto desligado. Uma amostra com acentos e texto girado foi conferida em
  captura.
- Com Chrome em janela na RTX 3070 e 100 mil entidades, a espera de N1 voltou a ser
  `contagem.modelo`: N1 2,79 / 2,89 / 2,92 s, N2 12,9–15,4 ms, N3 16,7 ms. O `.wasm`
  passou a 479 595 bytes (+14 872; teto 600 000).
- A rodada anterior (MT-KV-12) está no
  [arquivo](handoff-arquivo.md#rodada-de-2026-11-01-a-tela-acompanha-a-edição).

## Rodada de 2026-11-01: a tela acompanha a edição

- **Último turno:** `889be19` (MT-KV-12) e `0a78e09` (hash no handoff).

- **MT-KV-12:** a tela acompanha cada edição do kernel e o desfazer/refazer do menu
  `Editar`, buscando de novo só os blocos que a operação mudou. O canvas expõe também
  `data-caixa` (a caixa envolvente do espaço). V2 (criar, mover e apagar uma linha) e V3
  provados em `e2e/kernel-view.e2e.ts`.
- **Sonda** (`src/lib/services/sonda.ts`): `desenharLinha`, `mover` e `apagar`, na
  camada `0`. O build dos testes E2E sempre a traz (`playwright.config.ts`); o de
  produção não (conferido: nenhum arquivo de `build/` a contém).
- **N2** com Chrome em janela na RTX 3070, 100 mil entidades, três rodadas: 11,3 / 14,3 /
  11,2 ms (meta 100 ms). Na mesma rodada, N1 2,70–2,73 s e N3 16,7 ms.

## Rodada de 2026-11-01: orçamento e tela própria

- **Último turno:** `9ad5f27` (MT-KV-10 fechado); antes, `98a2626` e `8610d47`.

- **[ADR 0009](adr/0009-orcamento-de-tamanho-do-aplicativo.md) aceito**, com uma revisão
  antes de implementar: a catraca do total ganhou folga fixa de 256 KiB. Sem ela, o
  build variava dezenas de bytes entre execuções iguais (carimbo de versão do SvelteKit)
  e cada ticket de interface exigiria ADR; a folga escolhida foi do mantenedor.
- **MT-KV-16:** `scripts/size-budget.json` (teto 600 000; registro 12 921 011 + folga
  262 144) e `scripts/size-budget.mjs`, chamado no fim do `pnpm build` (`pnpm
size:check`) e pelo build do kernel. Testes em `scripts/size-budget.spec.mjs` (o
  Vitest agora inclui `scripts/**/*.spec.mjs`); visto falhar no build real com o
  registro abaixo da medida e com o teto um byte abaixo do `.wasm`.
- **MT-KV-10** (`98a2626` e `9ad5f27`): a tela própria desenha o DXF lido pelo
  kernel, em WebGL2 ou canvas 2D, com pan, zoom, enquadrar e uma aba por espaço. Depois
  do reinício (driver NVIDIA), medido em janela na RTX 3070, 100 mil entidades, três
  rodadas: N1 mediana 3,79 s (máx. 4,10 s; meta 5 s), N3 16,7 ms (meta 33,3 ms).
- A medida achou um defeito: a camada de carregamento do upstream (`z-index: 9999`)
  cobria a tela própria e engolia o mouse enquanto o upstream carregava. A área do
  upstream ganhou camada de empilhamento própria (`z-index: 0`), abaixo da tela.
- As falhas do run do mantenedor eram de ambiente: o shell não tinha `$DISPLAY`, e o
  Chrome em janela não abriu ("Missing X server or $DISPLAY").

## Rodada de 2026-10-31: camada da GPU

- **Último turno:** `9181f3c` (MT-KV-09, só documentação); CI verde nos 8 jobs.

- **MT-KV-09 (spike):** a camada da GPU é **WebGL2 em TypeScript**
  ([relatório](spikes/kv-camada-gpu.md)). Medido com janela na RTX 3070, 100 mil
  entidades: abrir 2,2 s (N1 ≤ 5 s; ~2 s são a leitura do DXF), uma linha nova até o
  quadro 7,5 ms (N2 ≤ 100 ms), pan e zoom no limite do monitor, 16,7 ms (N3 ≤ 33 ms).
  `wgpu` empata no desempenho e leva o `.wasm` de 463 233 a 2 042 252 bytes. Protótipo
  no ramo local `spike/kv-camada-gpu` (`d2413f7`), fora de `master`.
- **[ADR 0009](adr/0009-orcamento-de-tamanho-do-aplicativo.md) proposto:** teto do
  `.wasm` do kernel de 465 000 para 600 000 bytes, e catraca no total que o aplicativo
  baixa (hoje 12 921 011 bytes, 95% do upstream), que só desce quando o upstream sai.
  Aguarda o mantenedor; o MT-KV-16 o aplica.
- **MT-KV-08** (`fe35d0c`), **MT-KV-07** (`878a7da`) e **MT-KV-06** estão no
  [arquivo](handoff-arquivo.md#rodada-de-2026-10-30-kv-prova-e-medida).
- **[ADR 0008](adr/0008-tela-desenhada-a-partir-do-kernel.md) aceito pelo mantenedor**,
  com dois acréscimos pedidos por ele:
  - **GPU:** desenho por WebGL2, independente de fabricante (AMD, NVIDIA, Intel) pela
    camada do navegador, com reserva automática em canvas 2D; WebGPU fica para depois.
  - **Divisão de responsabilidade:** o kernel prepara a geometria para a tela (segmentos,
    texto, índice espacial, seleção) em blocos `Float32Array`; o TypeScript só os repassa
    à GPU com a matriz da vista. A camada da GPU (WebGL2 direto ou `wgpu` em Rust) se
    escolhe por medida no MT-KV-09; three.js descartado.
- Spec 00 com os não-funcionais N1–N5 em EARS (abrir ≤ 5 s, editar ≤ 100 ms, pan ≥ 30
  quadros/s, reserva 2D, APIs independentes de fabricante); spec 07 aponta para eles.
  Por decisão do mantenedor, a verificação é só na NVIDIA dele; AMD e Intel ficam
  presumidas compatíveis até haver relato em contrário.
- Bloco B de KV escrito: MT-KV-06 a 15. Crítica GLM-5.2 (duas execuções): uma correção
  incorporada (no Linux o WebGL do WebKitGTK passa pelo ANGLE); as demais refutadas — o
  MT-KV-07 falhar antes do desenhista é o teste-primeiro de propósito, as dependências
  citadas chegam por transitividade, e `wgpu` tem caminho WebGPU no navegador.
- KV, bloco A (MT-KV-01 a 04), está no
  [arquivo](handoff-arquivo.md#rodada-de-2026-10-30-kv-prova-e-medida).

## Rodada de 2026-10-30: KV, prova e medida

- **MT-KV-08** (`fe35d0c`): o kernel prepara a tela (spec 06, W8).
  - `neocad_geometry::tessellate` divide arco, círculo e polilinha com abaulamento pelo
    erro de corda: nenhuma corda se afasta do arco mais que o erro, e as pontas são
    exatas. O ADR 0006 não fixa erro de corda; quem o escolhe é a vista (≈ um pixel).
  - `neocad-wasm/src/tela.rs`: blocos `x1, y1, x2, y2` em `f32` por espaço e camada,
    **relativos a uma origem do espaço em `f64`** (em `f32` puro uma coordenada UTM
    perde 25 cm), índice espacial do recorte pela vista e atualização só dos ids da
    operação. A pilha ganhou `revision()`: se a tela perde uma operação, refaz tudo.
  - Fachada `prepareScreen`, `screenSpaces`, `screenOrigin`, `screenLayers`,
    `screenBlock`, `updateScreen`, `screenQuery`; serviço com os mesmos nomes em
    `CadDocument` (o bloco chega como o próprio `Float32Array`, sem cópia).
  - Medida (nativo, release, 100 mil entidades, 240 mil segmentos): preparar tudo
    52 ms; uma linha nova até o bloco refeito 6,4 ms
    (`cargo test -p neocad-wasm --lib --release -- --ignored --nocapture medida_da_tela`).
  - Teste-primeiro sem o gateway (fim de semana, por decisão do mantenedor): vermelho
    visto em asserção — 11 (segmentação), 1 (revisão), 12 (tela), 5 (fachada) e 9
    (serviço) — antes de cada implementação.

- **MT-KV-07** (`878a7da`): `e2e/desempenho.e2e.ts` mede N1 (abrir), N2 (refletir uma linha) e N3
  (mediana entre quadros no pan e zoom) contra a tela própria; pulado sem
  `NEOCAD_SINTETICO_N`, então a CI não o roda.
  - Vermelho visto com `VITE_NEOCAD_SONDA=1 NEOCAD_SINTETICO_N=100000 pnpm exec playwright
test desempenho`: os três falham em `locator('canvas[data-tela="kernel"]')` —
    `element(s) not found` (esperava `data-entidades="90000"`). É o motivo certo: a tela
    desenhada pelo kernel chega no MT-KV-10.
  - O que o teste observa ficou escrito na spec 07 ("O que os testes observam na tela"):
    atributos `data-caminho`, `data-entidades`, `data-quadros` e a sonda
    `window.__neocadSonda`, que só existe no build com `VITE_NEOCAD_SONDA=1`, porque
    ainda não há edição pela interface que passe pelo kernel.
  - Escrito sem o gateway: ele não respondeu (fora da VPN).

- **MT-KV-06:** cada edição, desfazer e refazer informa o que mudou, e a fachada busca
  entidades pelo id (spec 06, W6 e W7).
  - Onde: `neocad_transaction::Effect` e `CommandStack::last_effect`, deduzidos das
    mudanças que desfazem a operação (a pilha já as guardava); fachada `lastChange` e
    `entitiesById`; serviço `lastChange()` e `getEntitiesById()`.
  - Medida: buscar 1 id entre 100 mil leva ~174 ns em Rust nativo, release
    (`cargo test -p neocad-wasm --lib --release -- --ignored --nocapture medida_`). No
    navegador soma a travessia da ponte; não medido.
  - Teste-primeiro: rascunhos do `qwen3-coder:30b` só com o critério; erros mecânicos
    corrigidos (assinaturas inventadas, ids fora da closure, forma de `CadEntity`
    suposta). Vermelho visto nas asserções com esboços: 9 (pilha), 8 (fachada) e 10
    (serviço) testes falhando antes da implementação.

Commits `3e2e3e4` (MT-KV-01), `0d1b4ce` (MT-KV-02) e `bfc864f` (MT-KV-03/04, ADR 0008
proposto), todos verdes na CI nos 8 jobs (execução 41067898361 para o `bfc864f`).

- **Spikes de KV medidos** no desenho sintético de 100 mil entidades (protótipos nos ramos
  locais `spike/kv-espelhamento` e `spike/kv-render-kernel`, fora de `master`):
  - [espelhar no upstream](spikes/kv-espelhamento.md): abrir 8,9 s; cada edição ~2,2 s,
    gastos dentro do upstream; esvaziar o modelo dele não terminou em 13 min. Não fecha.
  - [desenhar do kernel](spikes/kv-render-kernel.md), canvas 2D com `Path2D` por camada:
    abrir ~2,8 s; edição 115–122 ms (meta 100 ms); pan 5–6 quadros/s.
  - Lacuna comum: a fachada não consulta entidade pelo id, e as operações não dizem o que
    mudaram.
- **[ADR 0008](adr/0008-tela-desenhada-a-partir-do-kernel.md) proposto:** a tela passa a
  ser desenhada do kernel; o upstream fica só com DWG e o não modelado, sem edição; meta
  nova de pan a 30 quadros/s. Crítica GLM-5.2: passa, com quatro lacunas de redação, todas
  incorporadas.
- Gerador: o espaço-papel recebia só polilinha e texto (`i % 20` alinhado com `i % 5`);
  agora conta por grupo de cinco. Teste novo visto falhando antes (`LINE em Prancha A1`,
  recebido 0).
- MT-KV-02: `scripts/gerar-dxf-sintetico.mjs` gera, a partir de uma semente, um DXF
  AC1015 com LINE, CIRCLE, ARC, LWPOLYLINE e TEXT em L camadas, 90% no espaço-modelo e 5%
  em cada um de dois layouts, e imprime a contagem esperada
  (`node scripts/gerar-dxf-sintetico.mjs --entidades 100000 --camadas 20 --saida x.dxf`).
  `e2e/dxf-sintetico.e2e.ts` confere contagem, texto e determinismo, e que o kernel abre
  2 000 entidades com a contagem exata e grava sem perda. **Medida:** com
  `NEOCAD_SINTETICO_N=100000`, a mensagem do kernel aparece **2,4 s** após escolher o
  arquivo (meta da spec 07: abrir em até 5 s). O desenho pelo upstream não foi medido; é
  trabalho dos spikes. Teste do `qwen3-coder:30b`, visto falhando no esboço vazio; uma
  premissa errada do pedido (o espaço-papel como perda ao salvar, que deixou de ser no
  MT-KL-09) foi trocada por "grava sem perda". Crítica GLM-5.2: 5 achados; 4 refutados
  (`$HANDSEED` confere, handles de `BLOCK` e de `BLOCK_RECORD` são distintos por norma,
  layouts usam `*Paper_Space`/`*Paper_Space0`); 1 corrigido (semente inválida virava 0).
- **Fase KV aberta.** MT-KV-01: `e2e/kernel-view.e2e.ts` desenha uma linha de (0,0) a
  (100,50) pela barra do upstream, salva, conta as `LINE` do DXF baixado e reabre. Sem o
  `test.fail()`, o teste falha na contagem, depois de todos os prompts do comando passarem:

  ```
  Expected: 2
  Received: 1
  > 92 | 	expect(contarLinhas(await readFile(destino, 'utf-8'))).toBe(2);
  ```

  A linha aparece na tela e não vai para o arquivo: a barra edita o modelo do upstream, e
  salvar grava o do kernel (achado C4). Na barra do upstream (`.ml-cli-text`) só entram nomes
  de comando e palavras-chave; os pontos entram nas duas caixas flutuantes junto ao cursor.
  O teste foi escrito pelo `qwen3-coder:30b`; quatro correções mecânicas (esperas que não
  esperavam, `await` faltando, `setTimeout` fora do teste, prompts não conferidos) estão
  declaradas no commit.

## Rodada de 2026-10-30: K3 fechada

- **Fase K3 fechada.** MT-K3-12, lado TypeScript (`e92a6bf`): `CadDocument` expõe as dez operações e as
  quatro consultas com tipos NeoCAD (`CadSnap`, `CadSnapMode`); toda chamada passa por um
  guarda que converte recusa do kernel em `CadKernelOperationError` (W3), mantém o
  `CadKernelContractError` nomeando o campo (W4) e, em `WebAssembly.RuntimeError`, marca o
  documento como não confiável (`isTrusted`), de modo que toda chamada seguinte falha, menos
  `toDxf` (W4b). Costura de teste `CadDocument.fromSession`. Regra ESLint
  `no-restricted-imports` (W1b) e teto de 465 000 bytes no `scripts/build-kernel.mjs` (W5),
  provado com teto artificial. 18 testes em `cad-document-sessao.spec.ts` escritos pelo
  `qwen3-coder:30b`, 17 vistos falhando antes; correções mecânicas declaradas no commit.
  Crítica GLM-5.2: cinco achados, todos refutados. Spec 06 vigente; a linha E6 da spec 05
  ganhou a prova que estava deslocada para E6b.
- MT-K3-12, parte Rust (`74169de`): `CadSession` ganhou as dez operações da spec 05 (`moveEntities`,
  `copyEntities`, `rotateEntities`, `mirrorEntities`, `scaleEntities`, `offsetEntity`,
  `trimEntity`, `extendEntity`, `filletEntities`, `chamferEntities`), cada uma uma ação
  nomeada no histórico, e as consultas `intersections`, `entitiesInBox`, `hitTest` e `snap`.
  20 testes de host escritos em contexto limpo (subagente Sonnet, porque o gateway estava
  fora do ar), 15 vistos falhando por asserção; os 5 de recusa já passavam com o corpo
  provisório, que só recusava. Oito correções mecânicas de clippy nos testes (`clippy --fix`).
  `.wasm` de release: **414 302 bytes** (limite W5: 465 000).
- MT-K3-10, MT-K3-11 e a rodada anterior (review, ADR 0007, specs, plano) estão no
  [arquivo](handoff-arquivo.md#rodada-de-2026-10-29-k3-aparar-e-concordar).
- CI do `e92a6bf` (execução 41050455077): verde nos 8 jobs.

## Rodada de 2026-10-29: K3, aparar e concordar

- MT-K3-11: concordância (`fillet`, entre reta e arco) e chanfro (`chamfer`, entre retas),
  com `commands::fillet`/`commands::chamfer` (as duas curvas alteradas no lugar; a junção
  entra como entidade nova). Spec 05 vigente inteira (E1–E13). 18 testes escritos pelo
  `qwen3-coder:30b` e vistos falhando antes; a 1ª leva veio inutilizável e foi refeita com
  auxiliares de asserção prontos. A crítica (GLM-5.2) achou um defeito real — concordância
  que envolve o arco tocava do lado errado — reproduzido em teste e corrigido; os demais
  achados foram refutados.
- `1200f95`: tabela da spec 05 realinhada ao Prettier (o CI do frontend tinha falhado por
  isso; agora rodo `pnpm lint` sempre que mexo em docs).
- MT-K3-10: aparar e estender (`trim`, `extend`) para reta, arco, circunferência e
  polilinha, e os comandos `commands::trim`/`commands::extend` no editor transacional
  (um passo de desfazer cada; o primeiro pedaço mantém o identificador da entidade).
  Spec 05 vigente até E9. Testes escritos em contexto limpo pelo `qwen3-coder:30b` do
  gateway, vistos falhando por asserção (16 de geometria, 5 de comando) antes da
  implementação; duas correções mecânicas declaradas (nome de variável que escondia o
  auxiliar; bytes de "antes" capturados depois da edição). Crítica por GLM-5.2 e qwen:
  todos os achados conferidos e refutados.

## Rodada de 2026-10-29: review e reorganização

Movida como estava quando o MT-K3-10 foi concluído.

### Metas cumpridas

- Review do repositório inteiro, com critérios declarados antes e crítica por modelo de
  outra família: [`docs/reviews/2026-10-29-review.md`](reviews/2026-10-29-review.md) —
  `45ef5d7`.
- Nome de desenho local retirado do repositório; o teste DWG lê `NEOCAD_REFERENCE_DWG` —
  `218b1ab`.
- Mensagens de 12 commits locais reescritas antes do primeiro envio (trailer de sessão
  proibido pelo §7); tabela de hashes no arquivo.
- [ADR 0007](adr/0007-fase-de-prancha-de-engenharia.md) aceito: fases **KV** (o kernel é o
  que se vê) e **KP** (prancha de engenharia) antes de K4 e K7–K9 — `7dda2b7`.
- Specs do projeto em [`docs/specs/`](specs/README.md), com provas conferidas e duas
  rodadas de crítica — `7dda2b7`.
- Plano em micro-tickets (HG, QP, K3, KV, UI) — `ee7d5b5`.
- MT-HG-01: ilhas do `AGENTS.md` com a stack e os comandos reais.
- MT-HG-02: este handoff, com o histórico movido para o arquivo.
- MT-HG-03: README descreve o NeoCAD de hoje; roteiro pelos ADRs 0003 e 0007; roteiros
  antigos marcados como históricos.
- MT-HG-04: mapa de arquitetura com as arestas reais e onde a GPL está de fato.
- MT-HG-05: `.codex/` ignorado; CHANGELOG com uma linha por mudança.
- MT-HG-06: cabeçalho de caminho relativo nos 15 arquivos que faltavam.
- MT-K3-13: escala recusa fator zero, negativo ou não finito; teste escrito em contexto
  limpo a partir do critério, visto falhando antes da correção.
- `make dist-test` verde: pacotes Linux e Windows (MinGW, só para teste) em `dist-test/`.

## Hashes reescritos em 2026-10-29

As mensagens de 12 commits locais de K3 foram reescritas antes do primeiro envio da branch,
para retirar o trailer de sessão que o AGENTS.md §7 proíbe. O conteúdo é idêntico; o texto
arquivado abaixo cita os hashes antigos.

| antigo    | novo      | assunto                                                |
| --------- | --------- | ------------------------------------------------------ |
| `f265191` | `e4bed47` | tolerância e predicado de orientação exato             |
| `ca6ecc9` | `0f5c4f7` | abaulamento de segmento na polilinha                   |
| `6531141` | `ef18696` | avaliação uniforme das curvas 2D                       |
| `6bf5b9f` | `3c42ddc` | interseção entre as primitivas 2D                      |
| `20dd48a` | `94418cb` | índice espacial e consulta por região                  |
| `d4e93f8` | `9572069` | teste de acerto e prendimento do cursor                |
| `a022221` | `1e551de` | mover, copiar, girar, espelhar e escalar               |
| `60fea48` | `4a305a2` | paralela com aparo do que fica perto demais            |
| `4ba41b9` | `06a9106` | atualizar o framework e desversionar os adaptadores    |
| `fc6953d` | `e00fc3a` | aplicar a atualização do framework e abrir o painel    |
| `e2547a7` | `a1456b6` | concluir a migração dos adaptadores                    |
| `6435135` | `218b1ab` | retirar do repositório o nome do desenho de referência |

---

## Rodadas até 2026-09-25

Texto do `CURRENT-STATE.md` como estava antes do arquivamento; só os níveis de título
foram rebaixados um degrau.

#### Estado Corrente (Handoff) — versão arquivada

> Opcional em projetos solo; recomendado em colaborações. Atualizado a cada commit.
> Não inclua segredos. Mantido conforme a skill `handoff-updater`.

### Último turno

- **Data:** 2026-09-08
- **Branch:** `feat/kernel-cad-k3`
- **Commit:** `a022221` (MT-K3-08) + MT-K3-09 neste turno

#### Fase K3 em curso

O ADR 0006 foi aceito e o bloco A dos micro-tickets de
`docs/tickets/k3-geometria-2d-edicao.md` está em execução. O kernel deixou de
apenas guardar geometria e passou a ter com que **decidir** sobre ela.

#### Fase K1 concluída

Os 17 micro-tickets de `docs/tickets/k1-modelo-documento-transacoes.md` estão
fechados. O NeoCAD tem **modelo de documento próprio em Rust**, exposto ao
frontend por WebAssembly, com **toda mutação do desenho passando por transação
reversível** e `Desfazer`/`Refazer` na interface.

Números: **238 testes** no kernel (incluindo 4 doctests `compile_fail` que
provam a restrição de mutação), **60** no frontend e **7** E2E. `kernel/` soma
cerca de 7 mil linhas em seis crates.

O upstream `@mlightcad` continua lendo o arquivo e desenhando — sua substituição
é K5 e K6. As duas representações convivem, e a concordância entre elas é
verificada em E2E.

#### Decisões estruturais do período

**ADR 0002 — relicenciamento para GPL-3.0-or-later.** Auditoria de dependências
identificou duas dependências de runtime GPL-3.0 no caminho crítico, ambas
embarcadas nos binários publicados: `@mlightcad/libredwg-web@0.7.1`
(LibreDWG/WASM, caminho **DWG**, via `cad-simple-viewer -> libredwg-converter`) e
`@mlightcad/dxf-json@1.2.0` (caminho **DXF**, via `data-model`, dependência
direta). Os binários já eram obra combinada sujeita à GPL-3.0 enquanto o projeto
anunciava MIT. `LICENSE`, `README.md`, `package.json`, `Cargo.toml` e
`src/lib/config/app.ts` foram atualizados.

**ADR 0003 — kernel CAD próprio e reutilizável.** O upstream passa a ser tratado
como parser e renderer substituível. Kernel em Rust, em workspace `kernel/`
independente, compilado para WASM no frontend e ligável nativamente ao backend
Tauri. Faseamento **K1–K9**, cobrindo 2D e **3D B-rep próprio** (NURBS, topologia,
booleanas, STEP/IGES) — o OpenCASCADE é referência de validação, não dependência.
Requisito de reuso em outros projetos: as dependências copyleft ficam confinadas à
crate `neocad-io`, preservando a possibilidade de licenciar o kernel de forma
independente. A fronteira do ADR 0001 permanece em vigor e passa a proteger também
o kernel próprio.

### Último turno anterior

- **Data:** 2026-06-03
- **Commit:** `6502246` (alinhamento à governança de IA + consolidação do CHANGELOG)

### Metas cumpridas / Em andamento / Próximo passo

- [x] Spike técnico do upstream `@mlightcad` documentado em
      `docs/upstream-capabilities-spike.md`; ADR 0001 **Accepted**.
- [x] Governança de agentes versionada no commit `d1e4dbd`.
- [x] **Frente 2 implementada:** catálogo de comandos derivado em runtime do command
      stack, exposto em `Ajuda > Comandos CAD` (diálogo filtrável por categoria).
      Verificado: `pnpm check` (0/0), `pnpm test` (13/13), `pnpm lint` verde.
- [x] **Bug do canvas em branco resolvido:** `.viewer-surface` colapsava para altura 0
      (caía na trilha `auto` do grid quando a barra de progresso estava ausente).
      `.viewer-frame` agora é flex em coluna. Diagnosticado com Playwright (cadeia de
      ancestrais) e protegido por `e2e/viewer-render.e2e.ts` + fixture `minimal.dxf`.
- [x] **Governança alinhada às novas regras de IA:** ADR 0001 com diretriz reescrita como
      restrição do projeto (sem se dirigir a agente); `CHANGELOG.md` consolidado como fonte
      canônica única (política dobrada no preâmbulo; `docs/changelog.md` removido); ênfase
      markdown normalizada ao prettier (`_`); referências pendentes ajustadas em
      `README.md` e `AGENTS.md`. Docs de planejamento verificados — já conformes.
- [x] **CI implantada** (`.github/workflows/ci.yml`): `check`/`lint`/`test`/`build`,
      `cargo fmt`/`check`/`clippy` em Linux e Windows, E2E Playwright, varredura de
      segredos e política de licenças. Fecha a lacuna do DoD (AGENTS.md §8), que
      exigia CI e nunca teve workflow.
- [x] **Workers do upstream desversionados:** ~9,7 MB de JS minificado de terceiros
      saíram do repositório. Agora derivados de `node_modules` por
      `scripts/sync-workers.mjs`; só o manifesto (versão + SHA-256) é versionado, e
      `pnpm workers:check` detecta divergência na CI.
- [x] **Licenciamento resolvido:** ADR 0002 (GPL-3.0-or-later) aplicado em todo o
      repositório; política de licenças verificada na CI.
- [x] **Rumo técnico definido:** ADR 0003 (kernel próprio em Rust/WASM).
- [x] **Roadmap realinhado ao ADR 0003.** As Frentes 1–3 passam a ser sequenciadas
      contra as fases do kernel; os comandos ausentes no upstream deixam de ser
      teto e viram especificação do kernel; a trilha FEM/CFD fica formalmente
      posterior a K8, com STEP (K9) como formato de intercâmbio.
- [x] **K1 quebrada em 17 micro-tickets:**
      `docs/tickets/k1-modelo-documento-transacoes.md`, em cinco blocos (fundação
      do workspace, modelo, transações, ponte com o frontend, interface).
- [x] **MT-K1-01 concluído:** workspace Rust `kernel/` criado com as seis crates
      do ADR 0003 compilando vazias, independente do workspace de `src-tauri/`
      (zero referências a Tauri nos metadados). Grafo de dependências conforme o
      ADR; lints de workspace impondo `missing_docs = deny` e `unsafe_code = deny`
      desde o início. `cargo test --all`, `cargo clippy -- -D warnings` e
      `cargo fmt --check` verdes; `neocad-wasm` já compila para
      `wasm32-unknown-unknown`.
- [x] **MT-K1-02 concluído:** job `kernel` na CI (Linux e Windows) com `fmt`,
      `check`, `clippy` e `test`, usando `working-directory: kernel` e deixando o
      `rust-toolchain.toml` resolver canal, componentes e alvos — sem action de
      toolchain. Alvos `kernel-*` no `Makefile`; `make kernel-check` reproduz a
      mesma sequência localmente e passa. O critério "job verde na primeira
      execução" só é confirmável após o push.
- [x] **MT-K1-03 concluído:** `EntityId` opaco (índice + geração, `NonZeroU32`) e
      `Arena<T>` geracional em `neocad-model`. Identificador obsoleto resolve para
      `None` em vez de alcançar o valor que ocupou o slot — é a propriedade que
      protege seleção, histórico e referências entre entidades. Reuso de slot em
      ordem crescente de índice e iteração por índice, para determinismo. Geração
      esgotada aposenta o slot (`Entry::Retired`) em vez de reemitir identificador
      já entregue. 23 testes + 1 doc-test; `make kernel-check` verde.
- [x] **MT-K1-04 concluído:** `LayerTable` com `LayerId` opaco distinto de
      `EntityId`, registro (nome, cor ACI/RGB, tipo de linha, espessura, off,
      frozen, locked), busca por nome ignorando caixa, camada `0` protegida
      contra remoção e renomeação, e iteração alfabética determinística. Camadas
      são referenciadas por id e não por nome — renomear é O(1) e não varre
      entidades, ao contrário do que o DXF força. 47 testes + 2 doc-tests.
- [x] **ADR 0004 registrado:** interface headless para agentes de IA (CLI como
      núcleo, MCP como fachada), com Frente 5 no roadmap. Acrescenta **leitura**
      nativa de DXF ao escopo de K2 — o ADR 0003 não a previa porque assumia o
      upstream como parser, premissa que não vale sem navegador.
- [x] **MT-K1-05 concluído:** `neocad-geometry` ganhou `Point2` e `Aabb`;
      `neocad-model` ganhou `Entity` (camada + `EntityColor` ByLayer/ByBlock/
      explícita) e `Geometry` com `Line`, `Circle`, `Arc`, `Polyline` e `Text`,
      cada uma com caixa envolvente. **A caixa do arco inclui os ângulos cardeais
      contidos na varredura** — a caixa dos dois extremos é insuficiente e erra
      justamente nos arcos que cruzam os eixos. 88 testes + 4 doc-tests.
- [x] **MT-K1-06 concluído:** `BlockTable` com `*Model_Space` como bloco raiz
      indestrutível e lista ordenada de entidades por bloco (a ordem é a de
      desenho); `TextStyleTable` com `Standard` protegido e resolução de altura
      efetiva — estilo de altura fixa sobrepõe a altura da entidade. Nomes
      iniciados por `*` são recusados na criação, o que torna o espaço-modelo
      inalcançável por colisão. 127 testes no kernel.
- [x] **Validação de nome unificada:** as três tabelas de símbolos passaram a
      compartilhar `crate::symbol_name` (`lib.rs`), em vez de triplicar as regras.
      Exigiu tocar `layer.rs`, fora do escopo declarado do MT-K1-06 — ver nota
      abaixo.
- [x] **MT-K1-07 concluído — bloco B fechado.** `Document` agrega arena e as três
      tabelas e passa a ser o dono das invariantes que **atravessam** estruturas,
      que nenhuma tabela isolada podia verificar: entidade só entra se sua camada
      existir; arena e lista do bloco são mantidas em sincronia; camada com
      entidades não pode ser removida (`LayerInUse`); remover bloco leva junto as
      entidades dele, para não deixar órfã inalcançável. Tabelas expostas só para
      leitura; o que cruza estruturas tem método próprio. 154 testes no kernel.
- [x] **MT-K1-08 concluído:** `Change` em `neocad-transaction`, com as quatro
      mutações atômicas (inserir, remover, substituir entidade; alterar registro
      de camada). `Change::apply` **devolve a mudança que a desfaz**, construída
      a partir do estado observado no momento da aplicação — é isso que torna a
      inversão exata em vez de apenas equivalente. 179 testes no kernel.
- [x] **Resolvida a questão de "igualdade estrutural"** levantada no MT-K1-03:
      `Document` passou a implementar `PartialEq` **semântica**, comparando o
      conteúdo observável e ignorando resíduo de alocação (slot vago deixado por
      remoção, ordem da lista de reuso). Comparar a representação bruta
      reprovaria desfazimentos corretos.
- [x] **MT-K1-09 concluído:** `Transaction` (grupo nomeado e **atômico** de
      mudanças — se uma falha, as anteriores são revertidas) e `CommandStack` com
      `undo`/`redo`, limite configurável, descarte do ramo de refazer e transação
      vazia que não ocupa passo de desfazer. A pilha guarda, para cada ação, a
      transação que a **desfaz**; desfazer é aplicá-la, o que já produz a que
      refaz — `undo` e `redo` são a mesma operação em sentidos opostos, e não
      dois caminhos a manter coerentes. **205 testes** no kernel.
- [x] **MT-K1-10 concluído — bloco C fechado.** A mutação do **desenho** só é
      possível por `Document::edit()`, que devolve um `DocumentEditor` e registra
      a inversa de cada operação. As vias diretas viraram `pub(crate)`, e as três
      que permitiam mutação **não registrada** (`entity_mut`, `layer_mut`,
      `move_entity_to_block`) foram removidas. Quatro doctests `compile_fail`
      provam que a restrição é verificada pelo compilador, não apenas
      documentada. `CommandStack::edit` fechou a lacuna do MT-K1-09: criar
      entidade nova agora é desfazível. **215 testes** no kernel.
- [x] **`Change` migrou para o `neocad-model`.** Era a condição para o
      fechamento: `pub(crate)` não cruza crates, então o primitivo de mudança
      precisa morar junto do documento para que o compilador possa exigir o
      registro. `neocad-transaction` o reexporta e continua dono de `Transaction`
      e `CommandStack` — o que é coerente com o ADR 0003, que atribui a essa
      crate "command stack transacional, undo/redo".
- [x] **MT-K1-11 concluído — bloco D aberto.** `CadSession` em `neocad-wasm`
      expõe criar documento, listar camadas e entidades, caixa envolvente,
      desenhar linha, apagar entidade, alterar camada, `undo`/`redo` e estado do
      histórico. `wasm-pack build --target web` gera o pacote; **`.wasm` de
      107 KB**, valor a acompanhar no MT-K1-12. Identificadores atravessam a
      ponte como texto decimal (`EntityId::to_bits`), e não número, porque um
      `u64` viraria `BigInt` em JS sem nenhum ganho. `kernel/neocad-wasm/pkg`
      está no `.gitignore`.
- [x] **Lógica separada da fronteira JS.** `JsError` só pode ser construído
      dentro do WebAssembly — instanciá-lo no host entra em pânico, e foi o que
      quebrou os primeiros testes. A lógica ficou em um bloco interno que devolve
      `String`, e os métodos `#[wasm_bindgen]` apenas convertem. A fachada
      inteira, inclusive os caminhos de erro, é exercitável por `cargo test` sem
      navegador.
- [x] **MT-K1-12 concluído:** `scripts/build-kernel.mjs` gera o pacote em
      `src/lib/kernel/pkg`, encadeado em `pnpm dev` (perfil dev, mais rápido) e
      `pnpm build` (release), no mesmo padrão do `workers:sync` — saída derivada,
      nunca versionada. O script confere pré-requisitos com mensagem acionável e
      **pula a recompilação quando a fonte não mudou**, comparando mtime; sem
      isso, todo `pnpm build` (inclusive o que o Playwright dispara antes do E2E)
      recompilaria o kernel inteiro. Reporta o tamanho a cada build: **106,2 KB**.
      CI ganhou o passo de toolchain WASM nos jobs `frontend` e `e2e` — o segundo
      porque o `webServer` do Playwright roda `pnpm build`.
- [x] **MT-K1-13 concluído:** contratos NeoCAD do documento em
      `src/lib/types/cad.ts` (`CadLayer`, `CadEntity`, `CadGeometry`, `CadBounds`,
      `CadColor`, `CadHistoryState`, com `CadLayerId`/`CadEntityId` **branded**
      para o compilador recusar a troca entre eles) e `cad-document.ts` como
      única porta de acesso ao kernel. Import dinâmico, para o `.wasm` não entrar
      no bundle inicial. **41 testes** no frontend.
- [x] **Conversores puros, testáveis sem navegador.** O pacote `--target web`
      busca o `.wasm` por `fetch`, que não resolve `file://` no Node — carregar o
      kernel no Vitest não é viável. Os conversores foram escritos como funções
      puras sobre a forma que o kernel produz, então a tradução inteira, com
      caminhos de erro, roda em `pnpm test`.
- [x] **MT-K1-14 concluído:** extração do documento do upstream para o kernel.
      `buildDocumentSnapshot` lê camadas e entidades e produz um retrato; o
      kernel ganhou `CadSession::load`, que reconstrói o documento inteiro em uma
      só travessia da ponte e zera o histórico. 60 testes no frontend, 238 no
      kernel.
- [x] **Detecção por forma, não por `type`.** As declarações do upstream expõem
      `entity.type` como `string` mas **não declaram os valores** que ele assume;
      depender de constantes não declaradas seria adivinhação, e uma renomeação
      silenciosa lá viraria perda de entidades aqui. A conversão reconhece pela
      presença dos acessores característicos — e por isso é exercitável com
      objetos sintéticos, sem navegador. Cuidado necessário: arco tem centro e
      raio como o círculo, e precisa ser testado **antes** dele.
- [x] **Nada interrompe a abertura.** Entidades que o kernel não modela (hachura,
      cota, referência de bloco) entram em `unsupported` e são contadas;
      entidades de camada inexistente são contadas e ignoradas pelo kernel. Um
      arquivo real não deixa de abrir por causa de uma entidade que não cabe
      ainda — e a contagem vira a medida de quanto falta cobrir.
- [x] **MT-K1-15 concluído — o kernel chegou à interface.** Menu `Editar` com
      `Desfazer`/`Refazer` ligados ao command stack, desabilitados conforme o
      estado real da pilha e com o rótulo nomeando a ação a desfazer. A rota cria o
      `CadDocument`, carrega o desenho no kernel quando o
      upstream ativa um documento, e relê o histórico do kernel a cada ação — sem
      manter cópia derivada, que seria a forma mais fácil de o menu passar a
      mentir.
- [x] **Critério pendente do MT-K1-14 fechado.** Verificado em navegador real
      abrindo `e2e/fixtures/minimal.dxf`: a mensagem
      `Kernel: 2 entidade(s) em 1 camada(s)` bate exatamente com o conteúdo do
      arquivo (LINE + CIRCLE na camada `0`). É a primeira vez que o kernel
      WebAssembly roda no navegador.
- [x] **E2E destravado nesta máquina.** Correção de diagnóstico anterior: o
      Playwright **funciona** aqui — há navegador válido em
      `~/.cache/ms-playwright` (build 1228). O que falha é o `playwright install`
      deste projeto: a versão 1.60.0 pede o build 1223 e o download é recusado no
      Ubuntu 26.04. Outros projetos rodam porque o build de que precisam já está
      em cache. O `playwright.config.ts` passou a usar o Chrome do sistema fora
      da CI, condicionalmente; na CI mantém-se o navegador do próprio Playwright.
- [x] **MT-K1-16 reescrito e concluído.** A versão original exigia UI que nenhum
      ticket do K1 constrói — alterar camada pela interface é a Frente 1. O
      ticket passou a cobrir o que o K1 entrega, em
      `e2e/kernel-document.e2e.ts`: a contagem do kernel bate exatamente com
      `minimal.dxf`; a nova fixture `with-unsupported.dxf` (uma `LINE` mais uma
      `SOLID`) confirma que entidade não modelada é reportada **sem impedir a
      abertura**; o menu `Editar` mostra as duas ações desabilitadas após a
      carga; e o canvas continua com altura real, protegendo o caminho que já
      funcionava. Suíte E2E passou de 3 para **7 testes**.
- [x] **Cobertura de interação com o histórico migrada** para o primeiro ticket
      da **Frente 1 em modo escrita**, que é quem entrega o painel capaz de
      produzir a transação. Registrado no próprio MT-K1-16.
- [x] **MT-K1-17 concluído — documentação alinhada.** `docs/architecture.md`
      reescrito: o kernel passa a ser descrito como camada própria e fonte de
      verdade, com diagrama de camadas incluindo as seis crates, fluxo de
      abertura mostrando a carga no kernel depois da ativação pelo upstream, e
      riscos atualizados (escala do kernel, duas representações vivas,
      compatibilidade com arquivos reais). `docs/api.md` reescrito com os
      contratos do documento, a fronteira única e as invariantes do kernel. O
      aviso provisório que apontava para o ADR 0003 saiu.
- [x] **Achado que eleva a prioridade de K2:** o parser DXF do upstream **falha ao
      abrir qualquer arquivo cuja seção `BLOCKS` contenha uma definição de bloco
      com entidades dentro**. Isolado por bissecção com arquivos sintéticos: a
      fixture de controle abre; somando `POLYLINE`/`VERTEX` antiga, abre; `INSERT`
      sem `BLOCKS`, abre; seção `BLOCKS` vazia, abre; bloco declarado sem
      conteúdo, abre; bloco **com uma `LINE` dentro**, **não abre**. O erro é
      engolido dentro do `dxf-parser-worker.js` e não chega ao console. O caminho
      DWG (LibreDWG) não é afetado.
- [x] **Repros viraram fixture pública:** `e2e/dxf-constructs.e2e.ts` com
      `legacy-polyline.dxf`, `block-reference.dxf` e `block-with-entities.dxf`.
      A última usa `test.fail()`, então a suíte **quebra no dia em que o defeito
      for corrigido** — que é quando queremos ser avisados. Todas sintéticas,
      derivadas de `minimal.dxf` mais construtos escritos à mão. Suíte E2E em 10
      testes.
- [x] **Correção de um exagero meu.** Eu havia escrito que "DXF de origem real
      não abre". Varredura de acervo real mediu o alcance: o defeito atinge ~11%
      dos DXF (59 de 528) — a minoria, mas a que concentra desenhos acabados com
      carimbo e simbologia. A maioria são exportações simples, sem blocos, e
      abrem. O defeito segue valendo correção; a urgência é menor do que afirmei.
- [x] **Validação contra quatro desenhos reais, com gabarito independente**
      (apurado com a mesma LibreDWG que o app usa):

      | degrau | gabarito | kernel recebeu | não modeladas | cobertura |
      |---|---|---|---|---|
      | silhueta | 936 | 484 | 309 | 85% |
      | faseamento | 1493 | **0** | 0 | **0%** |
      | fundação | 53 | 24 | 16 | 75% |
      | planta-perfil | 391 | 233 | 154 | 99% |

      Os 16 não modelados da fundação são exatamente os 16 `INSERT` do gabarito.
      A coluna de cobertura compara contra o **arquivo inteiro** e por isso
      engana; ver a medição por espaço logo abaixo.

- [x] **Degrau 2 explicado — não era defeito, nem nosso nem do upstream.** Medido
      contando entidades por `BLOCK_RECORD` na saída do `convert()`: o
      `*Model_Space` do faseamento tem **zero** entidades na própria LibreDWG, e
      1407 das 1493 estão em `*Paper_Space`. É um desenho montado no
      **espaço-papel**, prática comum em projeto executivo. As 86 restantes são
      `ATTRIB` pendurados em `INSERT`, que não figuram na lista de entidades de
      nenhum bloco. O erro 68 não tem relação. A hipótese de exceção abortando o
      laço de extração está descartada.
- [x] **A "lacuna de contagem" é o espaço-papel, entidade por entidade.** O
      snapshot do NeoCAD bate com `*Model_Space` em três degraus e erra por 1 no
      quarto — não há categoria silenciosa na extração, o laço é total. O que o
      gabarito contava a mais é exatamente `*Paper_Space`: 142, 1407, 13 e 4.

      | degrau | gabarito | `*Model_Space` | `*Paper_Space` | snapshot | cobertura real |
      |---|---|---|---|---|---|
      | silhueta | 936 | 794 | 142 | 793 | 61% (484/794) |
      | faseamento | 1493 | 0 | 1407 | 0 | — |
      | fundação | 53 | 40 | 13 | 40 | 60% (24/40) |
      | planta-perfil | 391 | 387 | 4 | 387 | 60% (233/387) |

      A cobertura real contra o espaço-modelo é **pior** do que os 85–99%
      anunciados, e a diferença é `INSERT`, `DIMENSION` e `HATCH` — lacunas de
      modelo já conhecidas e priorizáveis, não perda.

- [ ] **⚠️ Requisito superveniente, pendente de confirmação direta do usuário:**
      chegou por outra sessão do ecossistema que o NeoCAD precisa trabalhar com
      layouts como o AutoCAD, inclusive lendo os do AutoCAD, "pois é exatamente
      isto que gera os documentos". Se confirmado, **ler layout deixa de ser
      refinamento e vira condição do caso de uso principal**: em projeto de LT o
      entregável é a prancha composta no papel, não o desenho no modelo. Reordena
      o roadmap — hoje nem K2 nem K5 preveem layout. Registrado em
      `docs/tickets/k2-dxf-nativo.md`; a decisão de prioridade é do usuário.
- [x] **Dimensionado no acervo: 70% dos desenhos precisam de layout.** Varredura
      de 2.396 DWG (de 2.525; fora 83 falhas de parse e 46 acima de 80 MB),
      classificando cada entidade em modelo, papel ou bloco. Descontadas 407
      **bibliotecas de ferragens e símbolos** — arquivos cuja geometria vive toda
      em definição de bloco, e que não são desenhos —, sobram 1.989 desenhos:

      | grupo | nº | % | como o NeoCAD abre hoje |
      |---|---|---|---|
      | modelo vazio | 153 | 8% | mostrando **nada** |
      | ambos povoados | 1244 | 63% | **sem a folha** |
      | só espaço-modelo | 592 | 30% | corretamente |

      O corte por "espaço-modelo vazio" subestimava: são só 8%. Mas os 63% de
      "ambos" também dependem de layout — neles o modelo tem a geometria e o
      papel tem o carimbo e as viewports que compõem a prancha. **Somados, 70%.**
      Os exemplos de modelo vazio são entregáveis numerados (prancha A1, série de
      desenhos de estrutura), não rascunhos. Medido pelo que a LibreDWG entrega,
      então serve para "onde o desenho foi montado" e **não** como cobertura.

- [ ] **Achado que barateia a decisão:** no DXF as entidades de papel não estão
      em lugar separado — vivem na mesma seção `ENTITIES`, marcadas pelo código
      `67` (`1` = papel) e pelo `410` (aba de layout). Preservar o espaço de cada
      entidade em K2 custa dois códigos de grupo; descartá-lo obriga a reescrever
      o leitor depois. O caro é o resto: objetos `LAYOUT`, entidade `VIEWPORT`
      com escala e recorte, e a composição da prancha.
- [ ] **Lacuna de produto revelada: não lemos layout de espaço-papel.** A
      extração lê `blockTable.modelSpace` e nada mais. Um desenho montado no
      papel — como o degrau 2, e é prática comum — carrega **zero** entidades no
      kernel, e a mensagem diz "0 entidade(s)" sem explicar por quê. Merece
      ticket próprio: enumerar layouts, contar o que há em cada um e, no mínimo,
      **dizer ao usuário** que o conteúdo está no papel. Ler o papel de fato é
      escopo maior, porque envolve viewport e transformação de instância.
- [x] **A entidade que faltava era um `OLE2FRAME`.** No degrau 1 o
      `*Model_Space` tem 794 e o snapshot recebeu 793; o histograma por tipo
      mostra `OLE2FRAME=1`, objeto OLE embutido, único tipo do arquivo ausente do
      `createEntity` do `libredwg-converter`. Sem ramo no dispatch, ele devolve
      `null`, e `processEntities` faz `y && p.push(y)` — descartado sem contar.
      Os outros três degraus não têm tipo fora do dispatch. Os quatro desenhos
      ficam integralmente explicados.
- [ ] **Consequência a lembrar: nossa contagem de "não modelada" subestima.** O
      upstream descarta em silêncio o que não sabe converter, **antes** da nossa
      fronteira; só vemos o que ele converteu. A medida honesta do que um arquivo
      contém não é obtenível pela extração atual — é mais um argumento para a
      leitura nativa. K2 resolve isso no caminho DXF; no DWG persiste até K6.

- [x] **Defeito real corrigido: índice ACI não cabe em `u8`.** A paleta vai de 0
      a 256, e os extremos não são cores — `0` é ByBlock e `256` é ByLayer.
      `Color` ganhou variantes próprias para os dois, em vez de obrigar todo
      consumidor a lembrar da convenção. Achado por dado real: o degrau da
      fundação falhava com `invalid value: integer 256, expected u8` e não
      reportava nada ao usuário.
- [x] **Degradação graciosa confirmada em campo.** Polilinha de estilo antigo e
      `INSERT` não são modelados pelo kernel e foram reportados como "não
      suportada" **sem impedir a abertura** — o comportamento que o MT-K1-14
      pretendia, agora observado fora de teste sintético.
- [x] **K2 quebrada em 12 micro-tickets:** `docs/tickets/k2-dxf-nativo.md`, em
      quatro blocos — fundação do formato, leitura, escrita e chegada ao produto.
      O MT-K2-05 (ler seção `BLOCKS`) é o que justifica a fase: lê a fixture que o
      upstream não lê. O MT-K2-12 fecha o ciclo removendo o `test.fail()`.
- [x] **MT-K2-01 concluído — bloco A aberto.** `neocad-io/src/dxf/pairs.rs` lê o
      fluxo de pares código/valor e **tipa o valor pela faixa do código**, porque
      o DXF não declara tipo em lugar nenhum; deixar essa tabela fora da leitura
      obrigaria cada consumidor a reimplementá-la. Código fora das faixas
      conhecidas vira texto em vez de recusar o arquivo — extensão desconhecida
      não é motivo para não abrir um desenho. Erros são nomeados e carregam a
      **linha**: `TruncatedPair`, `InvalidCode`, `InvalidValue`. 19 testes;
      **258 testes** no kernel.
- [x] **Depois do primeiro erro o iterador se esgota.** Fluxo de pares que perdeu
      o sincronismo não sabe se a próxima linha é código ou valor; retomar
      produziria pares inventados, que é pior do que parar.
- [x] **Decodificação tolerante a Windows-1252.** DXF de origem real raramente é
      UTF-8 — as ferramentas gravam na página de código do sistema. A leitura
      tenta UTF-8 e cai para Windows-1252, preservando nomes de camada como
      `Fiação`, que de outro modo virariam lixo. `$DWGCODEPAGE` ainda não é
      consultada; quando for, `decode_line` é o único ponto a mudar.
- [x] **Valor vazio legítimo distinguido do arquivo truncado.** Texto em branco
      existe em arquivo real; o que o separa do par truncado é haver quebra de
      linha depois dele. Sem essa distinção, `  0\nSECTION\n  2\n` entregava um
      par com valor `""` em vez do erro nomeado que o critério de aceite exige.
- [x] **MT-K2-02 concluído — bloco A fechado.** `neocad-io/src/dxf/sections.rs`
      entrega cada seção com seus pares e sem os marcadores de moldura
      (`SECTION`, o nome e `ENDSEC`), na **ordem do arquivo** — o formato não
      manda ordem, e supor a canônica recusaria arquivo de ferramenta de
      terceiro. Seção que a especificação não define chega como
      `SectionKind::Other` em vez de interromper. 37 testes na crate;
      **277 testes** no kernel.
- [x] **A distinção que organiza os erros:** falha do fluxo de pares **encerra**,
      porque o leitor perdeu o sincronismo; `ENDSEC` ausente, nome ausente e par
      fora de seção são **locais** — relatados, e o percurso retoma na seção
      seguinte. É a diferença entre "não dá para ler este arquivo" e "esta parte
      está torta", e só a primeira justifica perder o desenho inteiro.
- [x] **Seção sem `ENDSEC` não leva a seguinte junto.** Quando um novo
      `0/SECTION` aparece dentro de uma seção aberta, o marcador fica pendente e
      é reaproveitado na próxima iteração. Sem isso, relatar o erro custaria a
      seção seguinte — o arquivo torto perderia mais do que a parte torta.
- [x] **Marcador é comparado aparado.** Gravador de origem real deixa espaço à
      direita (`SECTION  `); comparar sem aparar recusaria arquivo que todo mundo
      abre. Coberto por teste.
- [x] **MT-K2-03 concluído:** `neocad-io/src/dxf/tables.rs` lê a tabela de
      camadas da seção `TABLES` — nome, cor, tipo de linha, espessura e estados —
      ignorando as demais tabelas da seção. 57 testes na crate; **298 testes** no
      kernel.
- [x] **Os dois detalhes de formato que dado real cobra.** O código `62` carrega
      **duas** informações: o índice é o valor absoluto e o **sinal negativo
      significa camada desligada**; ler o sinal como parte da cor faria toda
      camada apagada de um desenho real virar cor inválida. E quando `62` e `420`
      vêm juntos, a **cor verdadeira vence** — o índice é a aproximação que o
      gravador deixa para quem só entende a paleta antiga, e preferi-la
      descartaria precisão que o arquivo tem.
- [x] **A camada `0` é atualizada, não recriada.** Todo DXF a define e toda
      `LayerTable` já nasce com ela; criar de novo seria recusa por nome
      duplicado em **todo arquivo real**. Nome repetido também atualiza em vez de
      recusar.
- [x] **Nada é descartado em silêncio.** `LayerTableReading` traz a tabela, as
      camadas que o modelo recusou com o motivo, e a **contagem por código de
      grupo** do que o registro de camada trazia e ainda não interpretamos.
      Códigos estruturais (handle, marcador de subclasse, dono) ficam fora da
      contagem para ela significar "atributo que falta ler", não ruído.
- [x] **Requisito de layout confirmado pelo usuário** em 2026-08-12: "extrema
      importância", com "total compatibilidade com AutoCAD". O bloco de layout
      entra **antes do MT-K2-04**, por decisão dele.
- [x] **ADR 0005 escrito, em `Proposed`:** layout de espaço-papel vira conceito de
      primeira classe do kernel, com nova fase **KL entre K2 e K3** — emenda ao
      ADR 0003 no mesmo espírito da que o ADR 0004 já fez a K2. As decisões
      técnicas que ele fixa: layout é **registro de bloco mais metadados**, como
      no AutoCAD, reaproveitando a `BlockTable` do K1; o espaço **não** vira
      atributo da entidade, porque o bloco dono já diz onde ela está e um campo
      paralelo seria segunda fonte de verdade; `LayoutTable` é a quarta tabela de
      símbolos e por isso dispara a extração de `SymbolTable<T>` que a dívida já
      previa; `Viewport` é entidade, com congelamento de camada por viewport.
      **Aguarda aceite.**
- [x] **KL quebrada em 14 micro-tickets:** `docs/tickets/kl-layouts-espaco-papel.md`,
      em quatro blocos. A ordem interna põe **o curto antes do certo**: o bloco A
      entrega exibição pelo upstream, que já sabe desenhar layout, para o usuário
      abrir suas pranchas sem esperar o modelo próprio — com o custo declarado de
      que os blocos seguintes reescrevem esse código de fronteira.
- [x] **Achado que encurta o caminho:** o upstream expõe `activeLayoutBtrId` com
      **leitura e escrita**, mais `activeLayout` e o dicionário
      `database.objects.layout`. A camada de desenho de terceiros já sabe exibir
      layout; o que falta é do nosso lado. Conhecido por inspeção do pacote, não
      por execução — confirmar em navegador é parte do MT-KL-01.
- [x] **ADR 0005 aceito pelo usuário** em 2026-08-12, com a ordem definida:
      **K2 inteira primeiro, KL depois** — o que o próprio ADR já fixava
      (K1 → K2 → KL → K3). Isso **aumenta** a importância de preservar o espaço
      na leitura de K2: como a KL vem depois, é a leitura de agora que precisa
      chegar lá sem ter jogado a informação fora.
- [x] **MT-K2-04 concluído:** `neocad-io/src/dxf/entities.rs` lê `LINE`,
      `CIRCLE`, `ARC`, `LWPOLYLINE`, `TEXT` e a polilinha de estilo antigo
      (`POLYLINE`/`VERTEX`/`SEQEND`), na ordem do arquivo, que é a ordem de
      desenho. Ângulos vêm em graus e são convertidos para radianos. 78 testes na
      crate; **320 testes** no kernel. As três fixtures sintéticas do E2E são
      lidas pelo kernel e conferidas — o critério de aceite do ticket.
- [x] **O espaço de cada entidade atravessa K2 sem se perder.** `EntitySpace` é
      `Model` ou `Paper(aba)`, resolvido pelo `410` (que nomeia a aba, e tem
      precedência) e pelo `67` (sinalizador antigo, sem nome). A aba literalmente
      chamada `Model` é espaço-modelo — tratá-la como papel mandaria o desenho
      inteiro para um layout inexistente. Cumpre a diretriz do ADR 0005 sem
      exigir `LayoutTable`, que é da KL.
- [x] **Camada citada e ausente é criada, como o AutoCAD faz.** Descartar a
      entidade perderia desenho por uma inconsistência que o próprio formato
      tolera. A criação é registrada em `created_layers`; nome que a tabela nem
      assim aceita vira entidade recusada, com tipo, camada e motivo.
- [x] **Geometria incompleta não vira entidade torta.** Círculo sem raio não
      passa como raio zero: entra na contagem de não interpretadas. Silêncio
      aqui produziria desenho errado, que é pior do que desenho faltando.
- [x] **MT-K2-05 concluído — o defeito que motivou a fase deixou de existir no
      kernel.** `neocad-io/src/dxf/blocks.rs` lê a seção `BLOCKS`, e a fixture
      `block-with-entities.dxf` — a que o parser do upstream **não abre** — é
      lida corretamente, com o bloco e a entidade dentro dele. 92 testes na
      crate; **335 testes** no kernel. Falta a troca na interface (MT-K2-12) para
      o usuário sentir.
- [x] **Cabeçalho e corpo do bloco separados por posição, não por código.** O
      `10`/`20` do cabeçalho é o ponto-base e o do corpo é da entidade; o `8`
      aparece nos dois. Separar por código faria um virar o outro. Tudo antes do
      primeiro registro `0` é cabeçalho.
- [x] **Referência externa guarda o caminho.** Bloco marcado como xref (bit `4`
      do código `70`) não tem conteúdo local — as entidades vivem no arquivo
      apontado. Guardar o caminho é o que impede a referência de sumir só porque
      o outro arquivo não está em mãos.
- [x] **Os espaços aparecem como blocos, e é assim que deve ser.** Arquivo real
      declara `*Model_Space` e `*Paper_Space` na `BLOCKS`. São entregues como
      definições comuns — fiel ao formato e ao ADR 0005, que modela layout
      exatamente como registro de bloco.
- [x] **MT-K2-06 concluído — bloco B fechado.** `neocad-io/src/dxf/report.rs` e
      o ponto de montagem `read_dxf` em `mod.rs`. Um arquivo com `HATCH`,
      `DIMENSION` e um `SPLICE` inventado abre, entrega as entidades válidas e
      reporta os três tipos com contagem. 110 testes na crate; **354 testes** no
      kernel.
- [x] **A ordem das seções deixou de importar.** As seções são colhidas antes de
      interpretadas e a `TABLES` é processada primeiro, para as entidades
      encontrarem suas camadas já criadas. Sem isso, arquivo que grava `ENTITIES`
      antes de `TABLES` — comum em ferramenta de terceiro — criaria toda camada
      por citação, perdendo cor, tipo de linha e estados.
- [x] **`DxfReport` junta tudo o que não coube:** tipos não representados com
      contagem, camadas criadas por citação, entidades e camadas recusadas,
      códigos de camada não lidos, seções ainda não consumidas com o tamanho, e
      as falhas locais de percurso. `unsupported_by_frequency()` ordena o que
      falta implementar — num acervo real o peso é muito desigual, e adivinhar a
      ordem custa trabalho no lugar errado.
- [x] **Seção não consumida não é sujeira do arquivo.** `is_clean()` ignora
      `skipped_sections`, senão todo DXF moderno pareceria problemático por causa
      da `OBJECTS`. Essa contagem, aliás, é hoje a **medida direta do que falta
      para a fase KL**: é lá que moram os objetos `LAYOUT`.
- [x] **Uma perda silenciosa fechada de véspera:** arquivo com duas seções
      `TABLES` — o que concatenação produz — fazia a segunda sobrescrever a
      primeira. Agora só a primeira é consumida e a outra entra em
      `skipped_sections`, para a perda **aparecer em vez de acontecer**.
- [ ] **Decisão registrada: a leitura ainda não monta um `Document`.** Montar
      exige pôr cada entidade num registro de bloco, e as de espaço-papel
      precisam dos blocos `*Paper_Space*`, que a `BlockTable` recusa criar —
      nomes com `*` são reservados. Abrir essa via é o **MT-KL-04**. A
      alternativa seria descartar as entidades de papel para montar o documento
      agora, e a diretriz do ADR 0005 proíbe. **Consequência para o MT-K2-09:** a
      ida e volta completa depende da KL; até lá só o espaço-modelo é comparável.
- [x] **MT-K2-07 concluído — bloco C aberto.** `neocad-io/src/dxf/writer/`
      grava `HEADER` e `TABLES`. A saída é **byte a byte idêntica** entre
      execuções, e — o que é o teste que importa — **entre duas tabelas de mesmo
      conteúdo montadas em ordens diferentes**. Isso só vale porque a iteração da
      `LayerTable` é alfabética desde o MT-K1-04. 134 testes na crate; **379
      testes** no kernel.
- [x] **Determinismo em três frentes, todas explícitas:** ordem (nada percorre
      estrutura de ordem indefinida), números (`formatar_real`, sem locale e sem
      notação científica) e identificadores (handles de contador monotônico, não
      de endereço ou ordem de alocação).
- [x] **`formatar_real` não perde e não usa expoente.** Usa a forma curta do Rust
      quando ela não traz `e`, e senão busca a menor precisão decimal que ainda
      round-trips. O limite do laço vai a **1074 casas** porque parar em 17 fazia
      `f64::MIN_POSITIVE` virar `0.0` — a mesma perda silenciosa que passamos
      dias caçando no conversor alheio. Valor patológico paga o laço; coordenada
      de desenho sai na primeira iteração. `-0.0` é normalizado, senão dois
      desenhos iguais gravariam bytes diferentes.
- [x] **A versão declarada mudou de `AC1015` para `AC1021` por causa de
      acentuação.** Achado ao inspecionar a saída: o piso funcional seria o
      AutoCAD 2000, mas até o `AC1018` o DXF **não é Unicode** — o texto vale
      pela página de código do `$DWGCODEPAGE`, e `Fiação` gravado em UTF-8
      chegaria torto a um leitor que segue a especificação. Do `AC1021` em diante
      o formato é UTF-8. Em desenho brasileiro nome acentuado é regra; custou
      compatibilidade com leitores anteriores a 2007, e é troca boa.
- [x] **Saem mais tabelas que a de camadas, e por necessidade.** Toda camada
      referencia um tipo de linha pelo nome e todo texto um estilo. Gravar só a
      `LAYER` deixaria essas referências penduradas, então `LTYPE`/`Continuous` e
      `STYLE`/`Standard` saem com uma entrada cada — o mínimo para o arquivo se
      sustentar sozinho.
- [x] **Escrita e leitura são verificadas uma contra a outra.** Um teste confere
      que nenhum código emitido pela escrita cai em `unread_layer_codes` da
      leitura: é o que impede os dois lados de se separarem em silêncio.
- [ ] **Aproximação assumida na escrita:** cor verdadeira sai com `420` exato
      mais um `62` de companhia no valor padrão `7`. O índice ACI **mais
      próximo** seria melhor para quem não lê `420`, mas exige a tabela da paleta,
      que o modelo não tem. O valor exato está no arquivo; falta a aproximação.
- [x] **MT-K2-08 concluído:** `writer/entities.rs` grava `BLOCKS` e `ENTITIES`.
      Os cinco tipos do modelo sobrevivem à ida e volta, conferidos um a um; a
      ordem de desenho é preservada, porque trocá-la muda o que fica por cima em
      desenho com hachura. `$EXTMIN`/`$EXTMAX` saem do espaço-modelo — a entidade
      de papel não entra, que a extensão é do desenho e não da prancha — e são
      **omitidos** quando não há desenho, em vez de declararem um retângulo que
      ninguém traçou. 152 testes na crate; **397 testes** no kernel.
- [x] **`DxfContents` é a forma que a escrita consome:** camadas, entidades com o
      seu espaço e definições de bloco. Existe porque o `Document` ainda não pode
      ser montado (blocos de espaço-papel são da KL), e é o que torna a ida e
      volta do MT-K2-09 exprimível.
- [x] **Os blocos de espaço saem sempre, e sem duplicar.** O formato exige
      `*Model_Space` e `*Paper_Space` mesmo vazios. Definição lida com um desses
      nomes **não** é descartada: suas entidades saem dentro do bloco
      correspondente, para o conteúdo não sumir por causa de um nome reservado.
- [x] **`BLOCK_RECORD` entrou nas tabelas.** Toda entidade pertence a um registro
      de bloco, e é essa tabela que declara quais existem; sem ela as entidades
      ficam sem dono declarado, e leitor estrito recusa. É também a estrutura
      sobre a qual o ADR 0005 modela layout — cada aba é um registro daqui.
- [x] **Herança de cor sai por omissão**, como no AutoCAD: um `62` em toda
      entidade engordaria o arquivo sem dizer nada. As quatro formas (`ByLayer`,
      `ByBlock`, índice e cor verdadeira) foram conferidas na ida e volta.
- [x] **A fixture que motivou a fase sobrevive à regravação.**
      `block-with-entities.dxf` é lida, gravada e relida com o bloco e a entidade
      intactos — e a segunda regravação é byte a byte igual à primeira.
- [ ] **Perda declarada, a repetir no MT-K2-09:** o modelo guarda ângulo em
      **radianos** e o formato grava **graus**. A conversão é exata só até o
      último bit, então arco de ângulo arbitrário não volta idêntico. É inerente
      à escolha do formato, e precisa estar escrito no teste de ida e volta em
      vez de ser descoberto depois.
- [x] **MT-K2-09 concluído — bloco C fechado.** `kernel/neocad-io/tests/round_trip.rs`,
      11 testes de integração sobre as cinco fixtures sintéticas.
      **408 testes** no kernel.
- [x] **A comparação é entre a primeira e a segunda gravação, não contra a
      origem.** A escrita normaliza o arquivo — ordena camadas, converte
      polilinha antiga em leve, acrescenta os blocos de espaço. Exigir igualdade
      contra o arquivo de origem cobraria fidelidade que nem o AutoCAD entrega. O
      que se exige é **ponto fixo**: depois da primeira normalização, a segunda
      gravação é byte a byte igual. É o que permite versionar um desenho sem que
      cada abertura produza diff.
- [x] **Camada resolvida por nome na comparação.** Comparar `Entity` direto
      enganaria: ela guarda `LayerId`, que é posição na arena, e duas leituras do
      mesmo desenho criam as camadas em ordens diferentes — a primeira na ordem
      do arquivo, a segunda na ordem alfabética em que a escrita as grava.
      Identificadores iguais significariam camadas diferentes.
- [x] **As perdas estão escritas, não descobertas depois.** Entidade não
      modelada (`SOLID`) e referência de bloco (`INSERT`) **não sobrevivem** à
      regravação; polilinha de estilo antigo vira `LWPOLYLINE`, o que é mudança
      de representação e não de geometria; o cabeçalho gravado é o nosso, e as
      variáveis do arquivo de origem não voltam; ângulo de arco perde o último
      bit na conversão radianos/graus. Cada uma tem teste próprio, nomeado
      `perda_declarada_*`.
- [x] **Desenho montado no papel atravessa com a aba** — o caso dos 8% do
      acervo. O espaço de cada entidade sobrevive à gravação, senão a prancha
      viraria desenho solto no espaço-modelo.
- [x] **MT-K2-10 concluído — bloco D aberto.** `CadSession` ganhou `openDxf`,
      `toDxf` e `saveLoss`. 29 testes na crate; **418 testes** no kernel.
      `pnpm check` verde (873 arquivos, 0 erros).
- [x] **⚠️ O `.wasm` triplicou, e o ticket mandava vigiar isso.** Foi de
      **106,2 KB** para **321,2 KB** ao entrar a leitura e a escrita DXF. Um
      perfil de release no workspace (`opt-level = "z"`, `lto`,
      `codegen-units = 1`) trouxe para **260,5 KB** — 19% de volta. Continua
      2,5× o tamanho anterior, o que é o preço honesto de um leitor e um gravador
      DXF próprios. `panic = "abort"` **não** foi adotado: economizaria mais e
      custaria as mensagens de pânico, que são o que resta para diagnosticar
      defeito do kernel dentro do navegador.
- [x] **`saveLoss()` existe para a perda aparecer antes de acontecer.** Diz o que
      uma gravação descartaria do arquivo aberto: entidades de tipo não modelado
      por tipo, layouts de espaço-papel com contagem, e blocos que são referência
      externa. É o que permite o MT-K2-11 avisar antes de `Salvar` sobrescrever
      um original — a diretriz do ADR 0005 exige, e sem este dado a interface não
      teria como cumprir.
- [x] **Defeito evitado no `Default`:** `SaveLossView` derivava `Default`, e
      `bool` padrão é `false` — uma sessão recém-criada anunciava perda que não
      existia. Escrito à mão. Aviso falso é o que ensina o usuário a ignorar o
      aviso verdadeiro.
- [x] **Só o espaço-modelo entra no documento.** As entidades de papel são lidas,
      contadas e relatadas, mas não têm onde morar até o MT-KL-04. Aparecem em
      `saveLoss` justamente para a interface poder dizer que a prancha existe e
      ainda não é exibida — o caso dos 8% do acervo.
- [ ] **Perda nova declarada:** o caminho de referência externa (xref) não
      atravessa o documento, porque `BlockRecord` não tem esse campo. A leitura o
      guarda, o documento o esquece, e a gravação emite bloco vazio. Contado em
      `saveLoss.xrefCount`.
- [ ] **Nota de licenciamento:** `neocad-wasm` passou a depender de `neocad-io`.
      Não contamina nada hoje — `neocad-io` não tem dependência copyleft, por ser
      implementação própria. Quando K6 trouxer a LibreDWG, a fachada herda a
      GPL junto; o que o ADR 0003 protege continua protegido, porque geometria,
      topologia, modelo e transações seguem limpas.
- [x] **MT-K2-11 concluído:** menu `Arquivo` com `Salvar` e `Salvar como...`,
      gravando pelo Tauri e por download no navegador. `pnpm check` (873
      arquivos, 0 erros), `pnpm lint`, `pnpm test` (**67**) e `pnpm test:e2e`
      (**10**) verdes; `cargo check` do `src-tauri` valida a capability.
- [x] **A capability de escrita não tem escopo de caminho, e é de propósito.**
      `fs:allow-write-file` concede apenas o **comando**; o acesso a um caminho é
      liberado em tempo de execução pelos diálogos de abrir e salvar, que
      registram o arquivo escolhido no escopo do sistema de arquivos —
      confirmado lendo o `tauri-plugin-dialog`, que chama `allow_file` no
      caminho escolhido. Dar escopo amplo aqui daria ao aplicativo poder de
      sobrescrever qualquer arquivo do usuário.
- [x] **A perda aparece antes de acontecer.** Sobrescrever o original com perda
      pede confirmação nomeando o que fica de fora; a mensagem depois da
      gravação repete a lista. Só pergunta no caminho que de fato destrói — no
      navegador a gravação é download, que não sobrescreve nada. É o risco que o
      ticket registrava desde o planejamento, e a diretriz do ADR 0005.
- [x] **Desenho aberto de `.dwg` é gravado como `.dxf`.** Escrita DWG depende de
      especificação fechada e está fora do projeto (ADR 0003); manter a extensão
      original faria o arquivo mentir sobre o próprio conteúdo.
- [ ] **Fonte do aviso ainda é a extração do upstream.** `saveLoss()` do kernel
      só se popula por `openDxf`, que a aplicação ainda não chama — a abertura
      passa pelo upstream até o MT-K2-12. Por isso a rota compõe o aviso com o
      `unsupportedCount` do retrato **mais** o que o kernel souber. O MT-K2-12
      colapsa as duas fontes numa só.
- [ ] **⚠️ `pnpm lint` já estava vermelho antes desta mudança.** 14 arquivos
      fora do formato do prettier — `AGENTS.md`, `skills/**` e `README` das
      skills —, todos de governança e nenhum tocado por mim. Verificado com
      `git stash`. **A CI está falhando no job `frontend` por isso.** Formatei
      apenas os arquivos deste ticket; o conserto dos 14 é `pnpm format` e merece
      commit próprio, para não misturar reformatação de governança com código.
- [x] **MT-K2-12 concluído — fase K2 encerrada.** A abertura de **DXF** passa
      pelo kernel: `readDxfWithKernel` lê os bytes antes e **independentemente**
      do upstream, que segue apenas desenhando. DWG continua no caminho antigo,
      pelo retrato extraído, até K6. `pnpm check`, `pnpm lint`, `pnpm test`
      (**67**) e `pnpm test:e2e` (**10**) verdes.
- [x] **O `test.fail()` saiu, e a asserção definitiva entrou.** O defeito que
      motivou a fase deixou de existir **na compreensão** do arquivo: o kernel lê
      `block-with-entities.dxf`, conta as 2 entidades e o bloco, e a aplicação
      fica com documento aberto e `Salvar` habilitado. O que **continua sem
      funcionar** é o traçado na tela, porque quem desenha ainda é o upstream até
      K5 — e o teste mede exatamente isso, nem mais nem menos.
- [x] **Arquivo que o upstream não abre continua sendo documento aqui.**
      `adoptKernelOnlyDocument` adota o desenho que só o kernel leu: contagens
      reais, camadas, e gravação funcionando. Antes, a aplicação ficava no estado
      "nada aberto" e descartava um documento que o kernel tinha em mãos.
- [x] **Duas melhorias que só apareceram quando os testes quebraram.** A
      polilinha de estilo antigo (`POLYLINE`/`VERTEX`/`SEQEND`) era **contada
      como não suportada** pela extração do upstream; a leitura nativa a monta
      como polilinha de verdade, e `legacy-polyline.dxf` passou a ser
      "compreendido por inteiro". E a mensagem ao usuário passou a vir do
      relatório do próprio kernel, que sabe mais — daí `não representada(s)` no
      lugar de `não suportada(s)`.
- [x] **Fonte única para o aviso de perda.** Com a leitura nativa, `lastLoadReport`
      é zerado e o aviso vem só do `saveLoss()` do kernel. Era a pendência que o
      MT-K2-11 deixou anotada.
- [ ] **Ressalva honesta sobre os quatro degraus:** são `.dwg`, e o caminho DWG
      **não foi tocado** por este ticket — segue pelo retrato do upstream. O
      critério "continuam abrindo sem perda de cobertura" está satisfeito por
      construção, não por nova medição; o E2E de DWG passa. Uma revalidação
      contra o acervo real cabe quando K6 mexer nesse caminho.
- [x] **MT-KL-01 concluído:** `buildLayoutList` em `neocad-viewer.ts` monta a
      lista de layouts, e `listLayouts()` a alimenta do documento aberto. O
      espaço-modelo entra como item entre os layouts, e é **sintetizado** quando o
      dicionário não o traz — sem isso, um arquivo assim deixaria o usuário sem
      aba nenhuma que mostrasse o desenho. Ordem determinística: modelo primeiro,
      depois por `tabOrder` com o nome como desempate. 10 testes de unidade sobre
      objetos sintéticos; **76 testes** no frontend.
- [x] **A API do upstream foi confirmada em navegador**, que era o ponto do
      ticket. Funcionam: `database.objects.layout.entries()`,
      `blockTable.modelSpace.objectId`, `blockTable.getIdAt(id)` e
      `record.newIterator().count` — este último substituiu a varredura manual,
      porque `hasNext()` não existe no iterador.
- [x] **⚠️ O BLOCO A DA FASE KL NÃO SE SUSTENTA NO CAMINHO DXF.** Apurado por
      leitura de código e por execução direta do parser, depois de uma primeira
      rodada de sondas em navegador que me levou a duas conclusões erradas.
      **Correção do que eu havia registrado:** o `410` **é** lido — a propriedade
      chama-se `layoutTabName`, e eu havia procurado por `layoutName`; e o
      dicionário de layouts **não** vem vazio — as entradas existem, e eram o meu
      próprio filtro que as descartava por vir sem identificador de bloco.

      O que está de fato estabelecido:

      1. O `dxf-json` lê os objetos `LAYOUT` (nome e ordem da aba) e lê `67` e
         `410` em cada entidade. Verificado chamando o parser direto sobre
         `e2e/fixtures/two-layouts.dxf`.
      2. O `dxf-json` **não** entrega o identificador do registro de bloco do
         layout — não existe `paperSpaceTableId` no objeto resultante.
      3. O conversor DXF do `data-model` acrescenta **toda** entidade ao
         `modelSpace`, e não consulta `isInPaperSpace` nem `layoutTabName` em
         lugar nenhum de `lib/`. O único filtro é por `ownerBlockRecordSoftId`,
         que entidade de seção `ENTITIES` não tem.

      **Conclusão:** no caminho DXF, trocar o `activeLayoutBtrId` apontaria para
      um registro de bloco de papel **vazio** — uma folha em branco. O bloco A não
      entrega o valor que prometia.

      **Assimetria que fica registrada:** no caminho **DWG** o quadro é outro. O
      conversor da LibreDWG povoa `*Paper_Space` — foi medido em 1407 entidades no
      degrau 2 —, então ali a troca de layout pode funcionar. Só que DXF é o que
      lemos nativamente e DWG é do upstream até K6, de modo que hoje: em DXF temos
      o dado e falta o renderizador; em DWG o upstream tem o dado e não o lemos.

- [x] **Fixture `two-layouts.dxf` acrescentada, e a leitura própria a lê certo:**
      2 entidades no espaço-modelo e duas pranchas nomeadas (`Prancha A1`,
      `Prancha A2`), relatório limpo, sobrevivendo à ida e volta. Entrou na lista
      do `round_trip.rs` — **12 testes** lá, **419** no kernel.
- [ ] **Nota de ambiente:** com o Chrome do usuário aberto, o `pnpm test:e2e` em
      paralelo esgota memória e derruba as páginas (`Page crashed`) — 29 processos
      Chrome e ~1,6 GB livres. Com `--workers=1` passa 10/10. Não é regressão; é
      contenção local, e a CI roda em máquina limpa.
- [x] **MT-KL-04 concluído — bloco B aberto.** `BlockTable::create_reserved` é a
      via `pub(crate)` que cria bloco de nome iniciado por asterisco. A via
      pública continua recusando, e um doctest `compile_fail,E0624` prova que a
      restrição é **do compilador**, não da documentação — mesmo padrão do
      MT-K1-10. 164 testes na crate do modelo; **427** no kernel.
- [x] **Ser reservado dispensa o asterisco, e só ele.** `validate_reserved` exige
      o prefixo, recusa nome que seja só o asterisco, e aplica ao restante as
      mesmas regras de qualquer símbolo — um `*Paper/Space` continua sendo nome
      que o formato não aceita. Duplicidade também continua valendo, então
      recriar o `*Model_Space` falha.
- [x] **Anotação de código morto com prazo declarado.** `create_reserved`,
      `validate_reserved` e `RESERVED_PREFIX` ainda não têm consumidor fora dos
      testes; o `#[allow(dead_code, reason = ...)]` diz que o consumidor é a
      `LayoutTable` do MT-KL-06. Antecipá-lo seria escrever a fase inteira num
      ticket só.
- [x] **MT-KL-05 concluído:** `SymbolTable<T>` em
      `neocad-model/src/symbol_table.rs` passou a ser a máquina única de índice
      por nome; `LayerTable`, `BlockTable` e `TextStyleTable` a envolvem. **−73
      linhas** líquidas, e as três tabelas deixaram de ter três cópias da mesma
      regra — três oportunidades de divergirem, que era o motivo da dívida.
- [x] **O critério severo foi cumprido: nenhum teste existente mudou.** 164
      testes e 13 doctests da crate do modelo passam sem uma linha alterada de
      asserção. A única edição dentro de módulo de teste foi o `use
crate::arena::Arena;` do `block.rs`, que mudou de posição — estava no meio
      do módulo e passou para o topo. **427 testes** no kernel.
- [x] **A tabela genérica guarda a mecânica, não a política.** Qual registro é
      protegido, o que cada erro significa e o que cabe num registro continuam de
      cada tabela: `SymbolError::Protected` é traduzido por um `From` para
      `DefaultLayerIsProtected`, `ModelSpaceIsProtected` ou
      `StandardStyleIsProtected`. Uma mensagem genérica diria menos a quem lê.
- [x] **O `SymbolRecord` pede o mínimo:** ler e escrever o nome. Cor, ponto-base
      e altura de texto não sobem para a genérica, e por isso ela não vira o
      lugar onde tudo acaba caindo.
- [x] **MT-KL-06 concluído:** `LayoutTable` é a quarta tabela de símbolos, com
      nome da aba, bloco associado, ordem e configuração de página. A aba `Model`
      existe em toda tabela e aponta para o `*Model_Space` — é a primeira aba, e
      não um modo à parte, como no AutoCAD. 177 testes na crate; **440** no
      kernel.
- [x] **Layout e bloco nascem e morrem juntos.** `Document::create_layout` cria
      os dois numa operação: layout sem bloco não tem onde guardar entidade, e
      `*Paper_Space` sem layout é conteúdo que a interface não sabe mostrar. Se o
      nome da aba colidir, o bloco recém-criado é desfeito — senão ficaria um
      bloco órfão que nada no documento alcança. E `remove_layout` leva junto o
      bloco **e as entidades dele**, pela mesma razão que `remove_block` já
      levava: entidade inalcançável não é desenhada, não é apagada, e pesa no
      arquivo.
- [x] **Duas ordens, ambas estáveis.** `iter()` é alfabética, herdada da tabela de
      símbolos; `in_tab_order()` segue a barra de abas, ordenando por `tab_order`
      com o nome como desempate. É da segunda que a escrita do arquivo vai tirar
      o determinismo.
- [x] **Escala de plotagem é razão, não número.** `1:100` é como o projetista a
      nomeia e como o carimbo a mostra; guardá-la já dividida perderia a
      distinção entre `1:3` e o decimal que o aproxima. `scale()` devolve `None`
      para denominador zero, em vez de deixar um infinito entrar no desenho.
- [x] **O `allow(dead_code)` do MT-KL-04 foi retirado.** A via reservada tem
      consumidor real agora — é a criação de layout —, e o prazo declarado
      naquele ticket venceu como previsto.
- [x] **MT-KL-07 concluído:** `Viewport` em `neocad-model/src/viewport.rs`, com
      janela no papel, vista no modelo, giro e recorte. 191 testes na crate;
      **454** no kernel; 79 no frontend. `.wasm` em **268,9 KB** (era 260,5).
- [x] **A escala da janela é derivada, não guardada.** É a razão entre a altura
      da janela no papel e a da vista no modelo. Um campo próprio seria segunda
      fonte de verdade, e prancha com escala declarada diferente da desenhada é
      pior que prancha sem escala — o erro só aparece quando alguém mede no
      papel impresso. Atravessa a ponte já calculada, e é **descartada na volta**
      pelo mesmo motivo.
- [x] **A convenção de giro está fixada por teste.** `twist` é o ângulo, em
      radianos e anti-horário, com que o conteúdo aparece girado na folha. Há
      teste de ida e volta com quatro ângulos e teste de **sinal** — sinal
      trocado gira a prancha para o lado errado, e o defeito passa despercebido
      até alguém plotar. O mapeamento do código `51` do DXF é do MT-KL-11.
- [x] **Acrescentar variante ao `Geometry` não é mudança local.** Quebrou os
      `match` exaustivos em `neocad-io` (escrita) e `neocad-wasm` (ponte), que
      por sua vez alcança os contratos TypeScript. Foi o custo honesto da
      mudança, não escopo esticado: deixar a ponte incapaz de representar a
      variante seria plantar uma armadilha para o MT-KL-11.
- [ ] **Limitação declarada da escrita de `VIEWPORT`:** o recorte por entidade
      não é gravado, porque o código `340` exige o handle da entidade que
      delimita e a escrita distribui handles ao percorrer, sem manter o mapa de
      entidade para handle. Uma janela recortada regravada hoje voltaria
      retangular. Nada no modelo produz esse recorte ainda; fechá-lo é trabalho
      do **MT-KL-12**.
- [x] **Desvio de escopo anotado:** o ticket declarava
      `neocad-model/src/geometry/viewport.rs`, mas não existe diretório
      `geometry/` — criar um para um único arquivo partiria as geometrias em duas
      convenções. Ficou em `src/viewport.rs`, plano como `layer.rs` e `layout.rs`.
- [x] **MT-KL-08 concluído — bloco B fechado.** Cada janela carrega o conjunto de
      camadas congeladas **nela**. É o recurso que faz a mesma camada aparecer
      numa prancha e não em outra; sem ele, planta e detalhe da mesma folha
      mostrariam exatamente o mesmo conteúdo. 201 testes na crate do modelo;
      **464** no kernel; 80 no frontend. `.wasm` em **274,4 KB**.
- [x] **É a primeira vez que visibilidade de camada deixa de ser global.**
      `Viewport::shows_layer` combina as duas, e a ordem importa: janela
      desligada não mostra nada; camada apagada ou congelada **no documento** não
      aparece em janela nenhuma; o congelamento por janela decide o resto. O
      método pede o registro além do identificador justamente porque a resposta
      não está inteira nem só na camada, nem só na janela.
- [x] **Remover camada limpa o congelamento em todas as janelas.** Congelar
      **não** é usar: a camada pode ser removida com o congelamento ainda
      apontando para ela. Como identificadores são reaproveitados, a referência
      pendurada faria uma camada nova herdar o congelamento de uma morta — a
      prancha esconderia conteúdo que ninguém mandou esconder, e o motivo estaria
      invisível na interface. A varredura é linear nas entidades, e vale: remover
      camada é raro, e um índice reverso teria de ser mantido coerente em toda
      edição de janela.
- [x] **Congelar não torna a camada indestrutível.** Teste próprio garante que a
      remoção passa — senão bastaria congelar para travar uma camada sem que
      ninguém entendesse por quê.
- [x] **O conjunto é ordenado, e não lista.** A mesma camada não se congela duas
      vezes, e a ordem estável é o que vai permitir gravar o arquivo de forma
      determinística.
- [ ] **Duas limitações de escrita, agora irmãs:** nem o recorte por entidade
      (código `340`) nem as camadas congeladas por janela (código `331`) são
      gravados, pelo mesmo motivo — os dois exigem o handle de algo que a escrita
      distribui ao percorrer, sem manter o mapa. Fechar ambos é do **MT-KL-12**.
- [x] **MT-KL-09 concluído — bloco C aberto, e a leitura finalmente monta um
      `Document`.** Era o que estava bloqueado desde o MT-K2-06: as entidades de
      papel não tinham bloco onde morar. Com o MT-KL-04 e o MT-KL-06 no lugar,
      `build_document` escolhe o bloco de destino de cada entidade — modelo para
      `*Model_Space`, papel para o bloco da aba. 164 testes na crate de I/O;
      **476** no kernel. `.wasm` em **281,3 KB**.
- [x] **A resolução `410`/`67` já existia desde o MT-K2-04; o que faltava era o
      destino.** O ticket dizia "escolher o bloco de destino", e é isso que
      passou a existir. Aba citada e não declarada é **criada**, porque a seção
      `OBJECTS` ainda não é consumida (MT-KL-10) e, até lá, é a citação que revela
      a aba — criar é a única alternativa a perder a entidade.
- [x] **Aba de nome impossível não custa o desenho.** Nome com barra é recusado
      pelo modelo; o conteúdo vai para a aba padrão e o nome recusado é relatado
      em `relocated_layouts`. Perder desenho por causa do nome da aba seria
      trocar um problema pequeno por um grande.
- [x] **`Layout1` é a aba de quem só tem o `67`.** O sinalizador diz que a
      entidade está no papel, e não em qual: o DXF antigo tem um só espaço-papel
      e não nomeia aba. `Layout1` é como o AutoCAD a chama, e usar outro nome
      faria a mesma prancha aparecer com nomes diferentes conforme a versão do
      arquivo de origem.
- [x] **O espaço-papel saiu da lista de perdas.** Até aqui as entidades de papel
      eram lidas e não tinham onde morar, então `saveLoss` as anunciava como
      perda. Agora entram em abas de verdade e são gravadas: o relatório continua
      **nomeando** as abas, porque a interface precisa dizer que o desenho está
      no papel, mas isso virou informação em vez de aviso de destruição. O que
      resta como perda é o que o modelo não representa e o caminho dos xrefs.
- [x] **A fachada WebAssembly deixou de duplicar a montagem.** `try_open_dxf`
      montava meio documento por conta própria — só o espaço-modelo. Agora chama
      `build_document`, e a lógica mora na crate que conhece a leitura.
- [x] **MT-KL-10 concluído:** `neocad-io/src/dxf/objects.rs` lê os objetos
      `LAYOUT` da seção `OBJECTS` — nome de aba, ordem, configuração de página e
      vínculo ao bloco. A aba deixou de nascer por citação: quando o arquivo a
      declara, ela vem com o papel que ele diz. 177 testes na crate de I/O;
      **489** no kernel.
- [x] **O achado do MT-KL-01 virou requisito de projeto do leitor.** Um objeto
      `LAYOUT` traz duas subclasses que **repetem** códigos: o `1` é nome da
      configuração numa e nome da aba na outra; o `70` é sinalizador de plotagem
      numa e de controle na outra. Ler o registro achatado faria a aba herdar o
      nome da configuração, quase sempre vazio — foi exatamente o que derrubou a
      minha fixture escrita à mão. O percurso acompanha o marcador `100` e
      recorta cada subclasse antes de interpretar.
- [x] **O vínculo com o bloco exigiu ler a `BLOCK_RECORD`.** O `330` de um layout
      aponta para um **handle**, e sem o mapa handle→nome o ponteiro não vira
      nada: a prancha existiria sem conteúdo. `read_block_record_names` lê só o
      handle e o nome — o resto do registro já vem pela `BLOCKS`, e duplicar
      abriria espaço para as duas leituras divergirem.
- [x] **Layout sem bloco correspondente é relatado, não descartado.** Continua na
      lista com `block_name` vazio e entra em `report.unresolved_layouts`. Perder
      a prancha porque o ponteiro está torto seria descartar o conteúdo por causa
      de um handle.
- [x] **A `OBJECTS` saiu de `skipped_sections`.** Era, desde o MT-K2-06, "a
      medida direta do que falta para a fase KL". Deixou de ser.
- [x] **Escala de plotagem chega como razão.** Os códigos `142`/`143` trazem
      numerador e denominador separados, e é assim que ficam guardados: `1:100`,
      e não `0,01`. Dividir na leitura perderia a distinção entre `1:3` e o
      decimal que o aproxima.
- [x] **MT-KL-11 concluído — bloco C fechado.** A leitura monta a janela do
      MT-KL-07: medidas no papel, vista no modelo, giro e camadas congeladas.
      187 testes na crate de I/O; **499** no kernel. `.wasm` em **293,4 KB**.
- [x] **O viewport de identificador `1` é a folha, e não vira janela.** Todo
      espaço-papel tem um; transformá-lo em entidade criaria uma moldura fantasma
      do tamanho da prancha em cima de tudo. É **compreendido e deliberadamente
      não modelado**, que é diferente de "não suportado" — por isso não entra na
      contagem de perdas.
- [x] **O giro só precisou de conversão de unidade.** O código `51` traz graus e
      o modelo guarda radianos, na mesma orientação anti-horária fixada no
      MT-KL-07. O teste de sinal que escrevi lá é o que transformou isso em
      verificação em vez de suposição.
- [x] **As camadas congeladas exigiram o mapa de handle da tabela de camadas**,
      pelo mesmo motivo que os layouts exigiram o dos blocos: o `331` aponta por
      handle. `read_table_handles` passou a servir às duas — a função do MT-KL-10
      foi generalizada em vez de copiada.
- [x] **Duas ausências ficam contadas, não caladas.** Recorte por entidade
      (código `340`) não resolve sem mapa de handle para entidade, então a janela
      sai retangular e `clipped_viewports` conta — prancha com recorte perdido
      mostra **mais** do que deveria. Handle de camada congelada que não resolve
      entra em `unresolved_frozen_layers`.
- [x] **Janela sem código `68` é tratada como ligada.** Mostrar algo que o
      usuário pode desligar é melhor do que esconder algo que ele não encontra.
- [x] **MT-KL-12 concluído — FASE KL FECHADA.** A escrita reproduz a seção
      `OBJECTS` com os objetos `LAYOUT`, os blocos de cada aba e o congelamento
      por janela. Abas, configuração de página e entidades de papel atravessam a
      ida e volta. 187 testes na crate de I/O e 18 no round-trip; **505** no
      kernel.
- [x] **A previsão de que as duas limitações irmãs cairiam juntas estava meio
      errada, e vale corrigir.** O congelamento (`331`) foi resolvido: camada tem
      **nome**, e nome é chave estável entre a tabela e a janela, então bastou a
      gravação registrar o handle de cada camada. O recorte (`340`) **não** foi:
      ele aponta para uma **entidade**, e o que a escrita recebe é uma lista de
      entidades sem identidade. Fechá-lo exige a escrita passar a receber o
      documento, com identificadores, em vez de uma lista solta — trabalho para
      quando a fachada parar de traduzir documento em lista.
- [x] **O teste de ponto fixo do MT-K2-09 provou o seu valor duas vezes.** Pegou
      a aba `Model` saindo duplicada — a escrita a grava sempre, e a leitura
      passou a trazê-la do arquivo — e depois o bloco de aba gravado duas vezes,
      uma pelo layout e outra pela seção `BLOCKS`. Handle repetido invalida o
      arquivo, e nenhum dos dois apareceria numa inspeção a olho.
- [x] **Bloco anônimo não é bloco de espaço.** `*U1` e `*D15` começam com
      asterisco e **são conteúdo de verdade** — hachura e cota vivem neles. O
      filtro exclui os blocos de espaço nominalmente, e não pelo prefixo, senão
      perderia desenho.
- [x] **PR #1 mesclado na `master` e versão 0.2.0 publicada em rascunho.** Os 41
      commits de K1, K2 e KL entraram de uma vez, com a CI verde nos oito jobs —
      incluindo o E2E, que em máquina limpa passa em paralelo. O título do PR foi
      corrigido: dizia só "K1" e cobria três fases.
- [x] **Pipeline de release cobre Linux e Windows** (`.github/workflows/release.yml`),
      disparada ao empurrar uma tag `v*` ou à mão contra uma tag já existente. O
      frontend é compilado uma vez e reaproveitado; o empacotamento é uma matriz
      sem `fail-fast`, para que toolchain quebrada numa plataforma não esconda um
      build bom na outra; a release nasce rascunho, porque publicar é decisão de
      quem revisa os binários.
- [x] **Windows agora é MSVC nativo, compilado em runner Windows.** A escolha se
      resume a _onde_ compilar: `cargo-xwin`, `llvm-rc`, os termos do SDK da
      Microsoft e a impossibilidade de gerar MSI são todos consequência de
      cross-compilar a partir de Linux, e nenhum existe num runner Windows. De
      quebra vem o `.pdb`, sem o qual um travamento no Windows é um endereço
      hexadecimal sem nome. O MinGW continua sendo o `make dist-test`, build
      local rápido.
- [x] **Release `v0.2.0` rearmada com os dois artefatos da mesma execução:**
      `NeoCAD_v0.2.0_linux-x64.zip` (binário, `.deb`, AppImage) e
      `NeoCAD_v0.2.0_windows-x64.zip` (`.exe`, instalador NSIS com as associações
      `.dwg`/`.dxf`, e o `.pdb`). O artefato MinGW foi removido e a nota de
      release, corrigida. **Falta a sua publicação:**
      `gh release edit v0.2.0 --draft=false --latest`.
- [x] **Alvos `make release-*` substituídos pela pipeline.** Saíram
      `release-package`, `release-build` e o `release` completo — não há mais
      empacotamento na máquina do desenvolvedor. Restaram disparar
      (`release-tag`, `release-run TAG=v0.2.0`), acompanhar (`release-watch`,
      `release-assets`) e aprovar (`release-publish`, que só tira do rascunho).
      Publicar continua do lado local de propósito: a workflow para no rascunho,
      e o ato deliberado de quem conferiu os binários é justamente o que não
      deve ser automatizado. Em `scripts/release.sh` sobrevivem `version` e
      `tag`; `package`, `build` e `publish` não são mais referenciados por
      ninguém — **candidatos a remoção quando você quiser.**
- [x] **MT-K3-01 concluído.** `Line`, `Circle`, `Arc` e `Polyline` passaram de
      `neocad-model` para `neocad-geometry`, que é onde o ADR 0003 as coloca.
      Estavam na crate errada por ordem de construção: K1 precisou de entidade
      antes de precisar de geometria. `neocad-model` reexporta as quatro, então
      nenhum consumidor externo mudou; dois módulos de teste internos trocaram o
      caminho de importação, sem asserção alterada.
- [x] **MT-K3-02 concluído.** `Tolerance` e o predicado de orientação exato
      existem em `neocad-geometry`, e os epsilons dispersos nos testes de
      `point.rs` e `entity.rs` passaram a consumi-los. A tolerância efetiva é
      `max(1e-9, 1024·magnitude·ε)`: perto da origem manda a intenção do
      desenhista, longe dela manda a aritmética. **Efeito colateral aceito:** o
      teste de `point.rs` comparava a `1e-12` e passou a comparar a `1e-9` — o
      valor apertado não tinha justificativa e a margem segue muito acima do erro
      dessas contas. O predicado usa o filtro de erro de Shewchuk com ramo exato
      por expansão de ponto flutuante, sem dependência externa; a consistência das
      seis permutações é verificada em 4.000 trincas quase degeneradas, nas duas
      magnitudes. 528 testes no kernel, contra 505 antes da fase.
- [x] **MT-K3-03 concluído.** A polilinha representa trecho em arco, e o código
      de grupo `42` atravessa a leitura, a gravação e a ida e volta — nos dois
      formatos, `LWPOLYLINE` e o par `POLYLINE`/`VERTEX`. **Correção ao próprio
      ticket:** ele dizia que a perda sairia do rol de perdas declaradas do
      MT-K2-09, mas ela nunca esteve lá. A perda era cometida pela **leitura**, e
      uma suíte que compara uma leitura com a sua própria regravação é cega a
      isso — as duas gerações concordavam em estar erradas. A caixa envolvente
      passou a acompanhar o arco, que sai da corda. 541 testes no kernel.
- [ ] **Limitação declarada:** o abaulamento não atravessa a fronteira
      WebAssembly. Polilinha criada pelo JavaScript nasce toda reta. Não afeta a
      ida e volta DXF, porque a gravação tira as entidades do documento sem
      passar pelas views, e a interface ainda não desenha polilinha. Fecha no
      MT-K3-12.
- [x] **MT-K3-04 concluído.** O traço `Curve` dá às quatro primitivas uma
      resposta comum para ponto em parâmetro, direção, comprimento, ponto mais
      próximo e caixa. O parâmetro vai de 0 a 1 e é **grampeado** — estender é
      operação com nome próprio, não efeito colateral de avaliar — e não é
      comprimento de arco, que fica fora da fase. A direção sai como ângulo, e
      não vetor, que é como o kernel já fala de direção. As caixas envolventes
      das quatro primitivas saíram de `neocad-model`, onde moravam ao lado da
      entidade em vez de ao lado da geometria; `Geometry::bounding_box` delega, e
      texto e janela ficam onde estavam por não serem curvas. 551 testes.
- [x] **MT-K3-05 concluído.** Interseção entre as quatro primitivas, em todas as
      combinações, despachada por um enum `AnyCurve` — traço responde por uma
      curva de cada vez, e interseção é sobre duas. As duas perguntas do ADR 0006
      convivem: _se as curvas se tocam_ é tolerância; _de que lado o extremo
      está_ é o predicado exato. Cada degenerescência tem teste próprio:
      tangência por dentro e por fora, circunferências coincidentes, colineares
      sobrepostos, colineares que só se encostam, e o cruzamento que cai fora da
      varredura do arco. A ordem dos pontos segue o parâmetro da **primeira**
      curva, senão o aparo teria de adivinhar qual pedaço é qual. 574 testes.
- [x] **MT-K3-06 concluído.** `SpatialIndex` em `neocad-geometry` e
      `Document::spatial_index`. É hierarquia de caixas, não grade: grade
      uniforme pressupõe entidades de tamanho parecido, e um desenho técnico tem
      a moldura da prancha e o texto de uma cota com quatro ordens de grandeza
      entre eles. O que sai são **candidatos** — refinar até o traço é do
      MT-K3-07. O teste confronta 500 caixas geradas e 200 regiões contra a
      varredura linear, nas duas magnitudes, exigindo conjuntos idênticos.
      **Desvio de escopo declarado:** o ticket apontava `block.rs`, mas o bloco
      só guarda identificadores; a geometria está na arena, então o método
      nasceu em `document.rs`. 581 testes.
- [x] **MT-K3-07 concluído — BLOCO B DE K3 FECHADO.** Acerto e prendimento nos
      oito modos, sobre as quatro primitivas. A pergunta que o ticket exigia
      responder era o desempate dentro do raio, e a resposta óbvia — o mais
      próximo — é errada por razão estrutural: **próximo** devolve por definição
      o ponto mais perto do cursor, então ordenar por distância tornaria todos os
      outros modos inalcançáveis. A ordem é por modo, e a distância só desempata
      dentro do modo; depois vêm índice da curva e coordenadas, para que empate
      nenhum dependa da ordem de geração. A ordem dos modos está presa por teste
      próprio, por ser comportamento e não detalhe. 599 testes.
- [x] **MT-K3-08 concluído.** Mover, copiar, girar, espelhar e escalar como
      comandos transacionais. `Transform` é **semelhança** de propósito: afim
      qualquer leva circunferência em elipse, e o modelo não tem elipse — o
      resultado seria descartado em silêncio ou aproximado sem aviso. Dois
      detalhes da reflexão têm teste próprio porque errá-los produz desenho
      parecido com o certo: o arco troca de pontas e o abaulamento troca de
      sinal. Texto espelhado continua legível (convenção do `MIRRTEXT`
      desligado). Os comandos não guardam desfazer próprio — atuam sobre o
      `DocumentEditor`, que já registra a inversa. O critério de aceite é
      `kernel/neocad-io/tests/undo_bytes.rs`: desfazer devolve o documento byte a
      byte. 624 testes.
- [ ] **Limitação declarada:** a moldura de viewport é alinhada aos eixos, então
      giro que não é múltiplo de um quarto de volta a move sem girar. Representar
      moldura inclinada exige campo que o formato tampouco tem.
- [x] **MT-K3-09 concluído.** Paralela de reta, circunferência, arco e polilinha,
      com o lado escolhido por um ponto. O que separa a paralela certa da ingênua
      é um critério só, e não uma coleção de casos: **ponto que esteja mais perto
      do original do que a distância pedida não é ponto da paralela**. Ele apara o
      laço do canto vizinho e o laço que se fecha entre trechos distantes na
      sequência com o mesmo gesto. O canto que abre sai em ponta, prolongando os
      dois lados até se encontrarem — que é o que o AutoCAD faz por omissão.
      Distância é sempre positiva e o lado vem do ponto: distância negativa seria
      uma segunda forma de dizer o lado, e duas formas de dizer a mesma coisa
      acabam discordando. Arco cujo raio a paralela anularia é recusado
      (`RadiusVanishes`), nunca emitido com raio negativo. A paralela devolve uma
      **lista** porque a de uma polilinha pode se partir quando um pedaço é
      engolido. 645 testes.
- [ ] **Limitação declarada:** o descarte mede a distância pelo **meio** de cada
      pedaço, depois de cortá-lo em toda autointerseção. Onde a fronteira do que
      sobra não coincide com uma autointerseção, o pedaço é mantido ou descartado
      por inteiro. Nas quatro primitivas do modelo essa fronteira é sempre um
      cruzamento; a ressalva volta a importar quando entrar spline.
- [ ] **Próximo:** MT-K3-10 (aparo e extensão), MT-K3-11 (concordância e
      chanfro), e então MT-K3-12 fecha a fase na fachada.
- [ ] **A release `v0.2.0` fica em rascunho até haver UI/UX.** Decisão sua, de
      2026-08-31: o kernel amadureceu, mas o binário ainda não entrega
      experiência de uso, e sem algo palpável não há por que publicar. A ordem
      passa a ser **K3 → UI/UX → refazer os builds e atualizar a `v0.2.0`**. Os
      artefatos atuais servem para conferência, não para divulgação.
- [ ] **Próximo passo:** **K3** — geometria 2D e operações de edição, que a fase
      KL adiou. Depois dele, uma fase de UI/UX conduzida como trabalho de
      design, tendo a interface do AutoCAD como referência e as boas práticas de
      software de engenharia como critério.
- [ ] **Nota de arquitetura para o MT-K2-09:** `BlockRecord` guarda `EntityId`, e
      identificador só existe dentro de um `Document`. Por isso a leitura de
      blocos devolve `BlockDefinition` com as entidades por valor, e não uma
      `BlockTable` — montar a tabela exige a arena, que é do documento. A
      montagem acontece quando o documento for construído.
- [ ] **Lacuna do modelo registrada em código:** o DXF distingue espessura de
      linha herdada do bloco (`-2`) da herdada da camada (`-1`) e da padrão
      (`-3`); `LineWeight` só tem `Default` e `Hundredths`, então os três viram
      `Default`. Resolver só faz sentido quando houver quem use a distinção.
- [ ] **Risco a tratar no MT-K2-11:** salvar um arquivo lido **descarta o que o
      modelo não representa**. Em desenho real isso é muito: cotas, hachuras,
      splines. É destruição silenciosa de trabalho alheio, e precisa aparecer ao
      usuário antes de `Salvar` sobrescrever o original.
- [ ] **Fronteira do ADR 0001 ainda não é executável.** Verifiquei por `grep` que
      nenhum componente ou rota importa `$lib/kernel`, mas isso passa
      trivialmente hoje e apodrece. Uma regra `no-restricted-imports` no
      `eslint.config.js`, cobrindo `$lib/kernel` **e** `@mlightcad/*` em
      `src/lib/components/**` e `src/routes/**`, tornaria a diretriz do ADR 0001
      verificável. Vale um ticket próprio — ficou fora daqui por tocar a
      configuração de lint.
- [ ] **Pendência aberta pelo MT-K1-10:** a **estrutura** das tabelas de símbolos
      (criar, renomear e remover camada, bloco e estilo) segue pública e **não é
      reversível** — `Change` não tem variantes para isso. Criá-las exige
      restauração por identificador exato nas três tabelas, como a `Arena` já faz
      para entidades. Merece ticket próprio; ficou fora daqui porque o MT-K1-10
      declara "novas operações de edição" como fora de escopo.
- [ ] **Dívida reconhecida:** `LayerTable`, `BlockTable` e `TextStyleTable` têm
      hoje a mesma máquina de índice por nome (`by_normalized_name`, `create`,
      `rename`, `remove`, `id_of`, `iter`), diferindo apenas no tipo de registro e
      na mensagem de erro. É o conceito de **tabela de símbolos** que os formatos
      CAD já nomeiam. Vale um ticket de extração de `SymbolTable<T>` antes de
      surgir a quarta tabela (tipos de linha, em K2).
- [ ] **Aproximações registradas em código, a resolver depois:** a caixa de
      `Text` estima a largura por contagem de caracteres (superestimando de
      propósito), porque métricas de fonte só existem em K5; `Polyline` não
      modela abaulamento (`bulge`) de segmento, que entra em K3.
- [ ] **A decidir em MT-K1-08:** a `Arena` não implementa `PartialEq` de
      propósito. O critério de aceite de MT-K1-08 fala em "igualdade estrutural"
      para verificar que inverter um `Change` restaura o documento — mas desfazer
      uma inserção devolve o slot à lista de reuso e incrementa a geração, então
      o estado interno **não** volta a ser byte-a-byte o original. A definição de
      igualdade precisa ser semântica (conteúdo vivo), e cabe à crate de
      transações estabelecê-la.
- [x] **Fluxo de builds de teste:** `make dist-test` gera Linux e Windows numa só
      execução (`scripts/build-test.sh`). Validado em 2026-08-07 sobre Ubuntu
      26.04 LTS: o binário Linux inicia e permanece em execução sem erro no
      stderr, com WebKitGTK 2.52 — a incompatibilidade temida com a versão nova
      do WebKit não se confirmou. `.deb` de 5,6 MB também gerado.
- [ ] **Achado a documentar:** o cross-build Windows funciona também pela
      toolchain **MinGW** (`--target x86_64-pc-windows-gnu`), sem `cargo-xwin`,
      sem `llvm-rc` e sem privilégios de administrador — basta
      `x86_64-w64-mingw32-gcc` e o alvo no rustup. Gera `.exe` autossuficiente
      (só depende de DLLs do sistema mais o `WebView2Loader.dll` que o próprio
      build copia). Útil para builds locais de teste; o release oficial continua
      em MSVC. `docs/windows-cross-build.md` só descreve o caminho MSVC.
- [ ] **Em paralelo, sem bloqueio:** Frente 1 em **modo leitura** (painéis de
      camadas e propriedades). Ações de escrita ficam para depois de K1, porque
      edição sem undo é regressão de usabilidade.
- [ ] **Pendente do review:** CSP nula em `tauri.conf.json`, `baseUrl` remoto
      hardcoded no adaptador, cópia dupla de buffer em `cad-file.ts`, estado
      concentrado em `+page.svelte`, ausência de `CONTRIBUTING.md`/`SECURITY.md`.
- [ ] **Frente 1 (adiada até K1):** painéis de camadas/propriedades em modo
      leitura (`cad-layers.ts` via `layerTable.newIterator()`; `cad-selection.ts` via
      `selectionSet.events` + `getEntityById`; `WorkspaceSidebar`). API já confirmada
      no spike. Em seguida, Frente 3 (disparo de comandos básicos pela UI).

#### Mapa da Frente 2 (para continuidade)

- Tipos: `CadCommandDescriptor`, `CadCommandCatalogItem` em `src/lib/types/cad.ts`.
- Adaptador: `NeoCadViewer.listCommandDescriptors()` (única fonte de runtime).
- Apresentação pura: `src/lib/config/cad-command-catalog.ts` (+ `.spec.ts`).
- Serviço/fronteira: `src/lib/services/cad-commands.ts`.
- UI: `HelpCommandsDialog.svelte`, fiado em `AppTopMenu.svelte` e `+page.svelte`.

---

### Histórico (mais recente no topo)

| Data       | Commit    | Resumo                                           | MT  |
| ---------- | --------- | ------------------------------------------------ | --- |
| 2026-06-03 | `6502246` | Governança alinhada às regras de IA + CHANGELOG  | —   |
| 2026-06-02 | `2e8853f` | Corrige canvas em branco (altura 0) + regressão  | —   |
| 2026-06-02 | `254cb2f` | Frente 2: catálogo de comandos em `Ajuda`        | —   |
| 2026-06-02 | `b986b4f` | Prettier na documentação e governança            | —   |
| 2026-06-02 | `d1e4dbd` | Governança de agentes + spike do upstream + ADR  | —   |
| 2026-05-21 | `65081dc` | Planejamento de painéis e comandos CAD (roadmap) | —   |
