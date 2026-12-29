<!-- Caminho relativo: docs/specs/09-seguranca-do-webview.md -->

# 09 — Segurança do webview

- **Estado:** Parcial — S1, S2, S5 e S7 (MT-UI-01) e S3, S3b, S6a e S6b (MT-UI-02)
  cumpridos, 2026-12-29; falta o S4, manual, no MT-UI-03
- **Fase:** UI/UX (antes da `v0.2.0`) · **ADRs:** 0003 · **Transversais:** 00

## Problema e resultado esperado

O NeoCAD abre arquivos de terceiros e os interpreta em WebAssembly e em workers dentro do
webview do Tauri, hoje sem política de segurança de conteúdo (`"csp": null`, achado D1 do
review). Um arquivo malicioso que explore o parser teria o webview inteiro, e a ponte com
o sistema, sem barreira. Ao fim: a CSP está ligada, é a mais restritiva com que o app
funciona, e a mesma política vale nos testes.

## Escopo

CSP em `src-tauri/tauri.conf.json`; a mesma política servida pelo servidor de
desenvolvimento e de testes, para que o E2E rode sob ela; revisão das permissões de
`src-tauri/capabilities/default.json`.

## Fora de escopo

Assinatura de binário e atualização automática.

## Restrições e decisões já tomadas

- O app não carrega conteúdo remoto: `connect-src`, `script-src` e `img-src` ficam
  restritos à origem do app (mais `blob:` e `data:` só onde o upstream exigir).
- WebAssembly exige `'wasm-unsafe-eval'`; nada de `'unsafe-eval'` nem de script inline.
- **Lista de exceções**, a única fonte para S1: `'wasm-unsafe-eval'` em `script-src`
  (kernel e LibreDWG em WebAssembly); `blob:` em `worker-src` e `img-src`; `data:` em
  `font-src` e `img-src`; `ipc:` e `http://ipc.localhost` em `connect-src` (a ponte do
  Tauri 2 com o sistema, a primeira no Linux e no macOS, a segunda no Windows; sem elas a
  ponte cai no `postMessage`, a confirmar no S4). Exceção nova entra aqui, com motivo, no
  mesmo commit que a usa.
- **Sem `'unsafe-inline'` em `style-src`** (medido em 2026-12-29, MT-UI-01): o upstream
  injeta três `<style>` ao abrir (o da linha de comando dele, `.ml-cli-container`; o da
  prévia de janela, `.ml-jig-preview-rect`; e o da camada de carregamento,
  `.ml-ccl-overlay`), de partes que o NeoCAD desliga ou não usa; o SvelteKit põe estilo
  em atributo no anunciador de rotas (`#svelte-announcer`). Bloqueados, nada muda na
  tela (captura com e sem a política), mas cada página registraria violação, o que o S3
  proíbe. **Exceção (MT-UI-02):** os três entram por hash em `style-src-elem` e o do
  anunciador por hash em `style-src-attr`, com `'unsafe-hashes'`, que só vale para
  aquele valor exato. Atualizar o upstream ou o SvelteKit pode mudar o conteúdo; o S3
  acusa, e o hash novo entra aqui no mesmo commit.
- **Restrições além do mínimo:** `object-src 'none'`, `base-uri 'self'`,
  `form-action 'none'` e `frame-ancestors 'none'`.
- **A partida do SvelteKit sai do HTML:** o SvelteKit põe a partida do app num script
  inline, que `script-src 'self'` bloqueia. Um passo depois do `vite build`
  (`scripts/partida-externa.mjs`) a leva para um arquivo em `_app/`; assim a política
  não precisa de hash nem de nonce, que mudariam a cada build.
- **Os E2E rodam sobre `build/`**, o que vai no app, por um servidor estático com a
  política no cabeçalho (`scripts/servir-build.mjs`, que é o `pnpm preview`): o
  `vite preview` do SvelteKit monta a página de novo, com o script inline. O `vite dev`
  manda a mesma política como `Content-Security-Policy-Report-Only`: ele injeta script
  inline e abre WebSocket para recarregar, e a política o quebraria; assim as violações
  aparecem no console sem bloquear.
- **Achado da medição:** o upstream busca `fonts.json` em `mlightcad.gitlab.io`, isto é,
  o app ia à internet ao abrir um desenho com texto. A política bloqueia, e o texto sai
  igual, com a fonte embutida; as fontes próprias são o MT-UI-07. A URL vinha da
  configuração do próprio NeoCAD (`baseUrl` do upstream), contra o ADR 0010; desde o
  MT-UI-02 ela aponta para o app (`/cad-data/`), que traz uma lista de fontes vazia.
- **O S6 foi dividido** (2026-12-29, MT-UI-02): medido, o upstream não busca o arquivo
  de uma `IMAGE` (só anota a imagem como ausente) nem segue links; o arquivo que
  dispara busca remota, que o S6 previa, não acontece. Ficaram a prova de que não há
  busca (S6a) e o aviso de qualquer bloqueio da política (S6b), para o dia em que algo
  tentar.

## Permissões

| permissão                                                        | motivo                                 |
| ---------------------------------------------------------------- | -------------------------------------- |
| `core:default`                                                   | base do Tauri                          |
| `dialog:allow-open`, `dialog:allow-save`, `dialog:allow-confirm` | abrir, salvar e confirmar perda        |
| `fs:default`, `fs:read-files`                                    | ler o arquivo escolhido no diálogo     |
| `fs:allow-write-file`                                            | gravar no caminho escolhido no diálogo |
| `fs:allow-appconfig-write-recursive`                             | preferências e recentes                |

## Critérios de aceite (EARS)

| id  | critério                                                                                                                                                                                                                                                                                                                                                                         | prova                                                                                                                                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | A configuração do Tauri DEVE declarar uma CSP em que `default-src`, `script-src`, `connect-src` e `img-src` contêm apenas `'self'`, mais `blob:`/`data:` e `'wasm-unsafe-eval'` onde a lista de exceções desta spec permitir; nenhuma diretiva DEVE conter o token `'unsafe-eval'`, `*` ou origem remota, e `'unsafe-inline'` só pode aparecer onde a lista de exceções o prevê. | `pnpm test -- security` (a criar), lendo a política diretiva a diretiva, token a token                                                                                                                                                        |
| S2  | O servidor dos E2E DEVE servir `build/` com a CSP do `tauri.conf.json` no cabeçalho `Content-Security-Policy`, sem alteração (mesma string); o servidor de desenvolvimento DEVE mandar a mesma string em `Content-Security-Policy-Report-Only`.                                                                                                                                  | `pnpm test:e2e -- security` (a criar): lê o cabeçalho `Content-Security-Policy` da resposta e compara com o `tauri.conf.json`                                                                                                                 |
| S3  | QUANDO os E2E abrem cada fixture, nenhum evento `securitypolicyviolation` DEVE ocorrer, nem mensagem de violação de CSP no console (que pega também as dos workers); a asserção vale para toda a suíte, exceto os testes que declaram esperar violação (S3b, S6b).                                                                                                               | `pnpm test:e2e`: asserção automática que falha o teste ao capturar o evento (a criar)                                                                                                                                                         |
| S3b | QUANDO uma página tenta executar script inline ou carregar recurso de origem remota, o webview DEVE bloquear.                                                                                                                                                                                                                                                                    | `pnpm test:e2e -- security` (a criar): injeta as duas tentativas e espera o evento de violação                                                                                                                                                |
| S4  | QUANDO o app empacotado abre `e2e/fixtures/minimal.dxf` e o DWG de referência local, a contagem de entidades exibida DEVE ser maior que zero e o console NÃO DEVE registrar violação de CSP.                                                                                                                                                                                     | roteiro manual em `make dist-test`, Linux e Windows, com o console do webview aberto (build de depuração), resultado registrado no handoff — único critério manual desta spec, porque o app empacotado não expõe o console a teste automático |
| S6a | QUANDO um arquivo aberto referencia imagem externa (entidade `IMAGE`, com arquivo de origem remoto), o NeoCAD NÃO DEVE buscá-la: nenhum pedido de rede para fora do app.                                                                                                                                                                                                         | `pnpm test:e2e -- security` com fixture sintética `image-remota.dxf`, contando os pedidos da página                                                                                                                                           |
| S6b | QUANDO a política bloquear recursos, a área de mensagens DEVE informar quantos foram bloqueados, num aviso só para os bloqueios que chegam juntos (1 s).                                                                                                                                                                                                                         | `pnpm test:e2e -- security`: provoca dois bloqueios e lê o aviso                                                                                                                                                                              |
| S7  | O `index.html` do build NÃO DEVE ter script inline: a partida do SvelteKit DEVE ir num arquivo de `_app/`, carregado por `<script src>`, e o app DEVE abrir sob a política.                                                                                                                                                                                                      | `pnpm test partida-externa`; `pnpm test:e2e -- security`                                                                                                                                                                                      |
| S5  | `capabilities/default.json` DEVE conter exatamente as permissões listadas na seção "Permissões" desta spec.                                                                                                                                                                                                                                                                      | `pnpm test -- security` compara as duas listas (a criar)                                                                                                                                                                                      |
