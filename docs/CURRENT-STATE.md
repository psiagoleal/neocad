<!-- Caminho relativo: docs/CURRENT-STATE.md -->

# Estado Corrente (Handoff)

> **Fonte central de sincronização — contém apenas o estado corrente.**
> Atualizado a cada commit. Não inclua segredos.
>
> **Histórico completo:** [`docs/handoff-arquivo.md`](./handoff-arquivo.md) — rodadas
> anteriores e a tabela de hashes reescritos. Consulte sob demanda.

## Último turno

- **Data:** 2026-12-29
- **Branch:** `feat/kernel-cad-k3` · PR em rascunho
  [#2](https://github.com/psiagoleal/neocad/pull/2)
- **Commit:** o do MT-KV-17, feito pelo mantenedor (o hash entra na rodada seguinte);
  antes, `fdf6beb` (MT-UI-02), `6908fa6` (MT-UI-01), `c80d041` (MT-UI-14), `fcc7de6` (MT-UI-13), `5b391dc` (MT-UI-12), `afded5c` (MT-UI-11), `3e13c0c` (MT-UI-10), `779c91a` (MT-UI-17) e `16b8977` (MT-UI-16)
- **Estado da árvore:** limpa após o commit · **DoD:** ver a mensagem do commit
  (`pnpm build` com o orçamento, `pnpm lint`, `pnpm check`, `pnpm test`, `make e2e`)

## Metas cumpridas neste turno

- **MT-UI-16:** a linha de comando flutua semitransparente sobre a parte de baixo do
  desenho; o histórico aparece pelo botão `Histórico` da linha ou, ao confirmar, só com
  as linhas daquele comando, em curso e por 5 s depois. As abas de espaço foram para uma
  faixa abaixo do desenho, sempre presente (com `Model` no desenho novo). Na janela de
  1280×720 o desenho foi de 574 para 642 px. Critérios I9–I12 na spec 11.
- **MT-UI-17:** com o desenho à mostra, digitar em qualquer lugar vai para a linha de
  comando; `Enter` e `Espaço` fora de um controle agem como na linha. Campo de texto,
  diálogo aberto, a aba `Início` e teclas com `Ctrl`/`Alt`/`Meta` ficam de fora.
  Critérios C13–C15 na spec 08.
- **MT-UI-10:** barra de menus clássica, só com os menus que têm item, na ordem do
  AutoCAD; `Desenhar` e `Modificar` vêm do registro de comandos (`menus.ts`) e começam
  o comando como `_<NOME>`, com o eco; `Abrir...`; `Janela` lista `Início` e o desenho.
  Critérios I13–I16 na spec 11. O rótulo "Concordância" fica a confirmar na ajuda.
- **MT-UI-11:** tema escuro cinza por padrão (interface em cinzas neutros, desenho em
  `rgb(33, 40, 48)`), com `Exibir > Tema claro`, que troca interface e desenho juntos e
  é lembrado entre sessões. Cores em variáveis de `tokens.css`, por tema; contraste
  ≥ 4,5:1 medido no e2e (`e2e/contraste.ts`). Critérios I17–I20 na spec 11.
- **MT-UI-12:** barra de status à direita das abas de espaço, com as coordenadas do
  cursor (4 casas, no decimal do modo) e o botão `Snap ao objeto`, alternado também
  pelo F3. Critérios I21–I23 na spec 11.
- **MT-UI-13:** barra de ferramentas `Desenhar` e `Modificar` entre os menus e as abas,
  com ícones SVG próprios (`icones.ts`) e os botões saídos da tabela dos menus.
  Critérios I24–I26 na spec 11.
- **MT-UI-14:** faixa de opções (`Início`: Desenhar e Modificar; `Exibir`: Navegar e
  Interface), alternada com a barra de ferramentas por `Exibir > Faixa de opções` e
  lembrada; a barra de menus fica nas duas. Critérios I27–I29 na spec 11.
- **MT-UI-01:** CSP ligada no `tauri.conf.json`, sem `'unsafe-inline'`; a partida do
  SvelteKit sai do HTML (`scripts/partida-externa.mjs`); os E2E rodam sobre `build/`
  com a política no cabeçalho (`scripts/servir-build.mjs`). Achado: o upstream buscava
  `fonts.json` na internet; agora é bloqueado, sem mudar o texto. Spec 09: S1, S2, S5,
  S7.
- **MT-UI-02:** toda a suíte E2E reprova violação de CSP (`e2e/fixtures.ts`). A URL das
  fontes do upstream passou a ser o próprio app; os estilos do upstream e do SvelteKit
  entraram por hash. S6 dividido em S6a (imagem remota não é buscada) e S6b (aviso com
  a contagem do que a política bloquear). Spec 09: S3, S3b, S6a, S6b.
- **MT-KV-17 (falta a conferência no app):** a abertura dos 100 mil estava presa na
  montagem do documento no kernel, quadrática (`push_entity` procurava duplicata a cada
  inserção). Corrigido: no WebKitGTK, a tela sai em ~1,2 s (antes ~4,2 s); no Chromium,
  N1 em ~1,9 s (antes ~3,5 s). Medida por etapa no ticket.
- Corrigido: o selo de mensagens não lidas fazia a barra de menus crescer ao chegar a
  primeira mensagem, mudando a altura do desenho; a barra tem altura fixa.
- Testes de clique: `e2e/vista.ts` (comum a `command-line` e `kernel-view`) afasta a
  vista quando o ponto cai fora da tela ou embaixo da linha flutuante.
- Sem gateway (o mantenedor está sem acesso): testes e revisão feitos por mim.
- Os comandos `git` que alteram o repositório agora são rodados pelo mantenedor (hooks
  barram o agente); o agente entrega os comandos prontos.
- A rodada anterior (MT-UI-15) está no
  [arquivo](handoff-arquivo.md#rodada-de-2026-11-28-casca-compacta).

## O que mudou de rumo

- A ordem agora é **K3 → KV → UI/UX → KP1…KP7 → K6 → K4 → K7–K9** (ADR 0007).
- Comandos digitados terão **paridade com o AutoCAD em inglês e português**, com a grafia
  oficial de cada idioma, sem tradução entre eles (spec 08 e
  [`08-comandos-autocad.tsv`](specs/08-comandos-autocad.tsv)).
- A CSP do Tauri será ligada (spec 09).
- O DXF gravado passará de `AC1021` para `AC1032` (MT-QP-06).

## Em andamento

- MT-KV-17: falta o mantenedor abrir os 100 mil no app empacotado (`make dist-test`)
  e conferir os 5 s.

## Próximo passo sugerido

1. Registrar aqui o hash do commit do MT-KV-17.
2. Conferência do MT-KV-17 no app empacotado, Linux (com o mantenedor).
3. MT-UI-03 (S4 no app empacotado, Linux e Windows, com o mantenedor): conferir também
   `ipc:`, o `tauri dev` e se o Tauri, ao acrescentar os hashes dele à política, não
   anula os de `style-src-elem`.

## Impedimentos abertos

- O GLM-5.3 no gateway esgota 16–32 mil tokens raciocinando mesmo em lotes de 4 testes:
  `{"thinking":{"type":"disabled"}}` é ignorado e `chat_template_kwargs.enable_thinking=false`
  só move o raciocínio para a resposta. Para escrever testes, usar `qwen3-coder:30b`
  (~1 mil tokens por lote, formato respeitado); para crítica, `GLM-5.2-FP8 --no-think`.

- O gateway só responde com a rede da empresa ou a VPN; fora dela, a delegação cai para
  subagente (como na parte Rust do MT-K3-12).
- A reserva em canvas 2D vale para a tela própria; num navegador sem WebGL2 o upstream
  não monta e a abertura de arquivo fica desabilitada: o upstream ainda lê DWG e desenha
  o não modelado, e sai de vez só com K5/K6. N1 e N2 no
  canvas 2D (spec 00, N4) ainda não foram medidos com 100 mil entidades.
- O texto sai sempre na fonte Hershey: estilo, fator de largura, inclinação, alinhamento
  e `%%u`/`%%o` ficam para a fase KP (ADR 0010).
- O erro de corda é um só para todos os espaços (lado do modelo / 4096); num desenho
  cujo modelo é muito maior que a prancha, os arcos do layout saem poligonais.
- Um `INSERT` segue inteiro com o upstream, inclusive as linhas do bloco, porque o kernel
  não modela referência de bloco; num layout, o upstream fica escondido sob a tela opaca.
- No pnpm 11, `pnpm test -- X` roda a suíte inteira (o `--` chega ao Vitest); o filtro é
  `pnpm test X`. As provas das specs escritas com `--` continuam valendo, só não filtram.
- MT-HG-07 depende de o mantenedor instalar o `gitleaks` na máquina.

> Painel de tickets (o que existe e o que falta): [`docs/TICKETS.md`](TICKETS.md).
