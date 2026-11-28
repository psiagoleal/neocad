<!-- Caminho relativo: docs/CURRENT-STATE.md -->

# Estado Corrente (Handoff)

> **Fonte central de sincronização — contém apenas o estado corrente.**
> Atualizado a cada commit. Não inclua segredos.
>
> **Histórico completo:** [`docs/handoff-arquivo.md`](./handoff-arquivo.md) — rodadas
> anteriores e a tabela de hashes reescritos. Consulte sob demanda.

## Último turno

- **Data:** 2026-11-28
- **Branch:** `feat/kernel-cad-k3` · PR em rascunho
  [#2](https://github.com/psiagoleal/neocad/pull/2)
- **Commit:** ver `git log` (MT-UI-15); antes, `e8db593` (resultado do MT-KV-15)
- **Estado da árvore:** limpa após o commit · **DoD:** ver a mensagem do commit
  (`make kernel-check`, `pnpm build` com o orçamento, `pnpm lint`, `pnpm check`,
  `pnpm test`)

## Metas cumpridas neste turno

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

## O que mudou de rumo

- A ordem agora é **K3 → KV → UI/UX → KP1…KP7 → K6 → K4 → K7–K9** (ADR 0007).
- Comandos digitados terão **paridade com o AutoCAD em inglês e português**, com a grafia
  oficial de cada idioma, sem tradução entre eles (spec 08 e
  [`08-comandos-autocad.tsv`](specs/08-comandos-autocad.tsv)).
- A CSP do Tauri será ligada (spec 09).
- O DXF gravado passará de `AC1021` para `AC1032` (MT-QP-06).

## Em andamento

- Nada em andamento.

## Próximo passo sugerido

1. MT-UI-16 (linha de comando flutuante, histórico sob demanda, e as abas de espaço numa
   faixa abaixo do desenho), depois MT-UI-17 (digitar vai para a linha). Critérios EARS
   nas specs 11 e 08 antes de cada um.
2. MT-UI-10 (barra de menus clássica), MT-UI-11 a 14.
3. MT-KV-17 (abertura em ~7 s no WebKitGTK), medindo por etapa.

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
- O botão flutuante "Mensagens" cobre o canto direito da linha de comando: ajuste da
  fase de UI.
- MT-HG-07 depende de o mantenedor instalar o `gitleaks` na máquina.

> Painel de tickets (o que existe e o que falta): [`docs/TICKETS.md`](TICKETS.md).
