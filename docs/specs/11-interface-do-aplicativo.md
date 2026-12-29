<!-- Caminho relativo: docs/specs/11-interface-do-aplicativo.md -->

# 11 — Interface do aplicativo

- **Estado:** Parcial, com critérios para: abertura no desenho novo e aba `Início`
  (I1–I4, 2026-11-04); casca compacta (I5–I8, 2026-11-28); linha de comando flutuante e
  abas de espaço embaixo (I9–I12); barra de menus clássica (I13–I16, 2026-12-29); tema
  (I17–I20, 2026-12-29); barra de status (I21–I23, 2026-12-29); barra de
  ferramentas (I24–I26, 2026-12-29); faixa de opções (I27–I29, 2026-12-29). Os demais itens ganham critérios quando o ticket abrir.
- **Fase:** UI/UX · **ADRs:** 0007, 0008 · **Relacionadas:** 07, 08, 10

## Problema e resultado esperado

Hoje o NeoCAD abre numa tela inicial de visualizador, com um menu de aplicativo
genérico, e só mostra a área de desenho depois que um arquivo é aberto. Quem vem do
AutoCAD espera abrir o programa e já estar num desenho, com a barra de menus, a área
de desenho, as abas de espaço, a linha de comando e a barra de status nos lugares de
sempre. O resultado esperado é essa disposição, simplificada: só o que o NeoCAD faz
aparece, e cada item novo entra no lugar que ocupa no AutoCAD.

## Decisões já tomadas (2026-11-04, com o mantenedor)

- **Abre num desenho novo:** `Desenho1`, vazio, no espaço-modelo, como o AutoCAD.
- **A tela inicial vira a aba `Início`**, ao lado da aba do desenho, como a aba
  "Iniciar" do AutoCAD; os recentes seguem também em `Arquivo > Abrir recente`.
- **Barra de menus clássica primeiro**, com os menus e a ordem do AutoCAD em português:
  `Arquivo`, `Editar`, `Exibir`, `Inserir`, `Formatar`, `Ferramentas`, `Desenhar`,
  `Cotar`, `Modificar`, `Janela`, `Ajuda`. A faixa de opções vem depois, com uma
  alternância entre as duas, como no AutoCAD.
- **Tema escuro por padrão**, na interface e no fundo do desenho; o claro continua em
  `Exibir`.
- **Aparência própria:** a disposição e os nomes seguem o AutoCAD; logotipo, ícones e
  arte não. Ícones são desenhados para o projeto, sob a licença dele.
- **A área de desenho é quase tudo** (2026-11-04, depois do uso do app empacotado): sai
  o cabeçalho "Canvas CAD" com o título e os botões acima do desenho (o nome já está
  na aba); botões e menus ficam compactos, com pouco espaço vertical entre eles, como
  no AutoCAD.
- **Linha de comando flutuante**, sobre a área de desenho e semitransparente, como no
  AutoCAD: o histórico fica escondido e aparece pelo botão da própria linha; ao
  confirmar um comando, mostra só as linhas daquele comando, por alguns instantes.
- **Digitar vai para a linha de comando:** com o foco no desenho (não num campo de
  texto), a primeira tecla de texto já começa a entrada, sem clicar na linha.
- **Um desenho por vez** até haver ticket de vários documentos abertos: `Novo` e
  `Abrir` trocam o desenho da aba.

## Disposição

De cima para baixo: barra de menus; barra de ferramentas (Desenhar e Modificar);
abas de arquivo (`Início` e o desenho); área de desenho, com a linha de comando
flutuando sobre a parte de baixo; abas de espaço (`Modelo` e os layouts); barra de
status (coordenadas do cursor e alternâncias).

## Escopo

A casca do aplicativo: abertura, abas de arquivo, barra de menus, barra de
ferramentas, tema, barra de status e, depois, a faixa de opções.

## Fora de escopo

Vários desenhos abertos ao mesmo tempo; paletas (Propriedades, Camadas), que vêm com
KP1; personalização de menus e de atalhos; a caixa de opções (`OPTIONS`).

## Critérios de aceite (EARS) — abertura e aba `Início`

| id  | critério                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | prova                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| I1  | QUANDO o aplicativo abre, ele DEVE mostrar a área de desenho com um documento novo e vazio chamado `Desenho1`, no espaço-modelo, com a linha de comando em `Comando:`, sem passar pela tela inicial; a aba `Início` já existe, inativa.                                                                                                                                                                                                                                                                                                                     | `pnpm test:e2e home`                                                    |
| I2  | A barra de abas de arquivo DEVE mostrar a aba `Início` e a aba do desenho, com a do desenho ativa ao abrir; QUANDO o usuário clica numa delas, ela DEVE ser mostrada, e cada uma DEVE voltar como estava (o desenho, a vista e o que a linha de comando tem em curso). Enquanto houver um desenho só, a aba dele não tem botão de fechar.                                                                                                                                                                                                                   | `pnpm test:e2e home`                                                    |
| I3  | QUANDO o usuário desenha no `Desenho1` pela linha de comando, as entidades DEVEM aparecer na tela e `Arquivo > Salvar` DEVE pedir o destino e gravar um DXF que, reaberto, traz as mesmas entidades; SE a gravação falha, ENTÃO o aplicativo DEVE dizer o motivo na área de mensagens e o desenho DEVE continuar aberto e marcado como alterado.                                                                                                                                                                                                            | `pnpm test:e2e home`                                                    |
| I4  | QUANDO o usuário escolhe `Arquivo > Novo`, um documento vazio `DesenhoN` DEVE substituir o da aba, com N o próximo número dos desenhos novos criados na sessão; SE o atual foi alterado desde que abriu, foi criado ou foi gravado (uma edição, um desfazer ou um refazer; zoom e pan não contam), ENTÃO o aplicativo DEVE pedir confirmação antes, e recusar DEVE manter o desenho atual intacto, sem gastar o número. Abrir um arquivo (menu, recentes ou arrastar) troca o desenho da aba e DEVE pedir a mesma confirmação, antes de escolher o arquivo. | `pnpm test:e2e home`; `pnpm test` (nome do próximo e marca de alterado) |

Abrir um arquivo continua como hoje: o desenho aberto ocupa a aba, com o nome do
arquivo. O nome digitado do comando `NEW` / `QNEW` entra quando for registrado no
catálogo (spec 08), pela página oficial de atalhos de cada idioma.

## Critérios de aceite (EARS) — casca compacta

A medida de referência é a janela de 1280×720 dos e2e. Hoje, nela, a área de desenho
tem 270 px de altura: a barra do topo empilha em três linhas abaixo de 1360 px de
largura (162 px), o cabeçalho "Canvas CAD" leva 44 px e as margens e bordas em volta,
mais uns 60 px. A linha de comando, ainda encaixada embaixo, sai da conta no MT-UI-16.

| id  | critério                                                                                                                                                                                                                                                                                                                                   | prova                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| I5  | Numa janela de 1280×720, a área de desenho DEVE ter pelo menos 540 px de altura e 1270 px de largura.                                                                                                                                                                                                                                      | `pnpm test:e2e home` |
| I6  | A partir de 1024 px de largura, a barra de menus DEVE caber numa linha só, com até 32 px de altura, e os menus de cima, as abas de arquivo e as abas de espaço DEVEM ter até 28 px de altura cada; os itens de um menu aberto DEVEM ter até 26 px.                                                                                         | `pnpm test:e2e home` |
| I7  | NÃO DEVE haver cabeçalho entre as abas de arquivo e a área de desenho; o nome do desenho fica na aba, e o que os botões do cabeçalho faziam fica nos menus (`Arquivo > Abrir...`, `Exibir > Ajustar vista ao desenho`, `Exibir > Alternar fundo`). As mensagens têm um acesso só, na barra de menus; nada flutua sobre a linha de comando. | `pnpm test:e2e home` |
| I8  | QUANDO um arquivo está carregando, o progresso DEVE aparecer sobre a área de desenho, sem mudar a altura dela.                                                                                                                                                                                                                             | `pnpm test:e2e home` |

## Critérios de aceite (EARS) — linha de comando flutuante e abas de espaço

Como no AutoCAD, a linha de comando flutua sobre a parte de baixo do desenho e as abas
`Model` e de layout ficam numa faixa abaixo dele, a mesma que depois recebe a barra de
status (MT-UI-12). O histórico segue inteiro na lista "Histórico de comandos" (spec 08);
o que muda é o que fica à vista.

| id  | critério                                                                                                                                                                                                                                                                                                                                                                                  | prova                                                  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| I9  | A linha de comando DEVE ficar sobre a área de desenho, dentro do retângulo dela e encostada embaixo, com fundo semitransparente (opacidade abaixo de 1), sem tirar altura do desenho: numa janela de 1280×720, a área de desenho DEVE ter pelo menos 600 px de altura.                                                                                                                    | `pnpm test:e2e home`                                   |
| I10 | ENQUANTO o histórico está fechado e nenhum comando foi confirmado há pouco, só a entrada (prompt e caixa de texto) DEVE estar à vista, sem linha do histórico. QUANDO o usuário clica no botão `Histórico` da linha, o histórico inteiro DEVE aparecer, rolado até a última linha, e o botão DEVE ficar marcado como aberto (`aria-expanded`); um segundo clique DEVE fechá-lo.           | `pnpm test:e2e command-line`                           |
| I11 | QUANDO o usuário confirma uma entrada com o histórico fechado, a linha DEVE mostrar, acima da entrada, só as linhas do comando daquela entrada (do eco do nome dele em diante), ENQUANTO ele está em curso e por 5 s depois que termina; linhas de comandos anteriores NÃO DEVEM aparecer. Um aviso fora de comando (entidade não editável, spec 07, V7) aparece do mesmo jeito, sozinho. | `pnpm test:e2e command-line`                           |
| I12 | ENQUANTO a aba do desenho está à mostra, as abas de espaço DEVEM ficar numa faixa abaixo da área de desenho, fora dela, com uma aba por espaço e `Model` primeiro, também num desenho novo, que só tem o espaço-modelo; a altura da área de desenho NÃO DEVE mudar ao abrir um desenho com layouts.                                                                                       | `pnpm test:e2e home`; `pnpm test:e2e kernel-view` (V1) |

## Critérios de aceite (EARS) — barra de menus clássica

Os menus seguem os do AutoCAD, na ordem dele (ver as decisões acima), e só aparecem
com o que o NeoCAD faz: um menu sem item fica fora até ganhar o primeiro. Os itens de
`Desenhar` e `Modificar` saem do registro de comandos (`comandos.ts`, ADR 0011) pela
tabela `src/lib/command-line/menus.ts`, que diz o rótulo e o comando de cada item.

**Rótulos:** o da ajuda oficial do AutoCAD em português, quando confirmado ("Rotacionar",
"Chanfro", "Deslocamento", 2026-12-29); nos demais, o nome oficial do comando em
português (spec 08, tabela), com a inicial maiúscula. "Concordância" (`FILLET`, cujo
nome digitado é `CONCORD`) segue o rótulo da faixa de opções e fica a confirmar na
ajuda.

| id  | critério                                                                                                                                                                                                                                                                                                                                                                                     | prova                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| I13 | A barra de menus DEVE mostrar os menus na ordem `Arquivo`, `Editar`, `Exibir`, `Inserir`, `Formatar`, `Ferramentas`, `Desenhar`, `Cotar`, `Modificar`, `Janela`, `Ajuda`, só os que têm ao menos um item; um menu sem item NÃO DEVE aparecer. Hoje: `Arquivo`, `Editar`, `Exibir`, `Desenhar`, `Modificar`, `Janela`, `Ajuda`.                                                               | `pnpm test:e2e home`                    |
| I14 | `Desenhar` e `Modificar` DEVEM ter um item para cada comando do registro, e só eles, na ordem do AutoCAD: `Desenhar > Linha`; `Modificar > Apagar, Copiar, Espelhar, Deslocamento, Mover, Rotacionar, Escala, Aparar, Estender, Chanfro, Concordância`.                                                                                                                                      | `pnpm test menus`; `pnpm test:e2e home` |
| I15 | QUANDO o usuário escolhe um item de `Desenhar` ou `Modificar`, o comando DEVE começar como se fosse digitado com o nome em inglês e o prefixo `_` (o eco `Comando: _LINE` no histórico e o prompt do comando), também a partir da aba `Início`, que dá lugar à do desenho; SE há um comando em curso, ENTÃO ele DEVE ser cancelado antes, com o `*Cancelado*` no histórico, como no AutoCAD. | `pnpm test:e2e command-line`            |
| I16 | `Arquivo` DEVE chamar o item de abrir de `Abrir...`, como no AutoCAD. `Janela` DEVE listar `Início` e o desenho aberto, pelo nome, com o que está à mostra marcado (`aria-checked`); escolher um DEVE mostrá-lo, como a aba (I2).                                                                                                                                                            | `pnpm test:e2e home`                    |

## Critérios de aceite (EARS) — tema

O escuro é cinza, como o do AutoCAD: a interface em cinzas neutros e o fundo do desenho
em `rgb(33, 40, 48)`, o do espaço-modelo do AutoCAD. O claro tem interface em cinzas
claros e fundo do desenho `rgb(246, 248, 251)`. O tema vale para a interface e o
desenho juntos; não há fundo separado. As cores ficam em variáveis de CSS
(`src/lib/styles/tokens.css`), uma tabela por tema, e o tema mostrado fica no atributo
`data-tema` do elemento `html`.

| id  | critério                                                                                                                                                                                                                                                                                    | prova                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| I17 | QUANDO o NeoCAD abre sem tema gravado, a interface DEVE estar no tema escuro (`data-tema="escuro"`, fundo da página cinza, sem matiz azul) e o fundo do desenho DEVE ser `rgb(33, 40, 48)`.                                                                                                 | `pnpm test:e2e home`                           |
| I18 | `Exibir` DEVE ter o item `Tema claro`, marcado (`aria-checked`) quando o claro está à mostra. QUANDO o usuário o escolhe, a interface e o fundo do desenho DEVEM passar ao outro tema juntos, sem reabrir o desenho.                                                                        | `pnpm test:e2e home`                           |
| I19 | QUANDO o NeoCAD abre de novo, o tema DEVE ser o último escolhido, como o modo decimal (spec 10, D10). SE o gravado não puder ser lido ou não for um tema, ENTÃO o tema DEVE ser o escuro; SE não houver onde gravar, ENTÃO a escolha DEVE valer só na sessão, sem erro.                     | `pnpm test preferencias`; `pnpm test:e2e home` |
| I20 | Nos dois temas, o texto da barra de menus, dos itens de menu abertos, das abas, da barra de status, da linha de comando (prompt, entrada e histórico, sobre o fundo do desenho) e da tela `Início` DEVE ter contraste de ao menos 4,5:1 com o fundo atrás dele (WCAG 2.1 AA, texto normal). | `pnpm test:e2e home`                           |

## Critérios de aceite (EARS) — barra de status

Como no AutoCAD desde 2015, a barra de status divide a linha com as abas de espaço: as
abas à esquerda, a barra à direita. Ela só mostra o que o NeoCAD já faz: as coordenadas
do cursor e a alternância `Snap ao objeto` (o nome do botão e o F3 confirmados na ajuda
oficial em português, 2026-12-29). Grade, ortogonal e polar entram quando existirem. As
coordenadas têm 4 casas decimais, a precisão padrão das unidades do AutoCAD. A escolha do
snap vale na sessão; lembrar entre sessões fica para quando houver a caixa de opções.

| id  | critério                                                                                                                                                                                                                                                                                                         | prova                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| I21 | ENQUANTO a aba do desenho está à mostra, a barra de status DEVE ficar na faixa abaixo do desenho, à direita das abas de espaço, sem que a faixa passe de 24 px nem que a altura da área de desenho mude.                                                                                                         | `pnpm test:e2e home`                               |
| I22 | QUANDO o cursor se move sobre o desenho, a barra DEVE mostrar as coordenadas do ponto sob ele no espaço mostrado, com 4 casas decimais: `x, y` no modo de ponto e `x; y`, com vírgula decimal, no modo de vírgula (spec 10, D9); QUANDO o cursor sai do desenho, o último valor DEVE ficar.                      | `pnpm test pontos`; `pnpm test:e2e home`           |
| I23 | A barra DEVE ter o botão `Snap ao objeto`, ligado ao abrir (`aria-pressed="true"`); clicar nele ou teclar F3, também com o foco na linha de comando, DEVE alternar. ENQUANTO desligado, o cursor NÃO DEVE prender a pontos notáveis (sem marcador) e o clique que pede ponto DEVE entregar o ponto sob o cursor. | `pnpm test:e2e command-line`; `pnpm test:e2e home` |

## Critérios de aceite (EARS) — barra de ferramentas

Como as barras Desenhar e Modificar do AutoCAD clássico, mas fixas: uma linha entre a
barra de menus e as abas de arquivo, com um grupo por menu. Os botões saem da mesma
tabela dos menus (`menus.ts`), então um comando novo ganha menu e botão juntos. Os
ícones são desenhados para o projeto, em SVG de linhas, sob a licença dele (GPL-3.0),
na tabela `src/lib/components/workspace/icones.ts`; nada vem da arte do AutoCAD.

| id  | critério                                                                                                                                                                                                                        | prova                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| I24 | A barra de ferramentas DEVE ficar entre a barra de menus e as abas de arquivo, com no máximo 28 px de altura, e ter os grupos `Desenhar` e `Modificar`, com um botão por item do menu de mesmo nome, na mesma ordem (I14).      | `pnpm test:e2e home`                     |
| I25 | Cada botão DEVE ter um ícone próprio, diferente dos outros, com o rótulo do menu como nome acessível e a dica com o rótulo e o nome do comando em inglês, como `Linha (LINE)`; todo comando da tabela dos menus DEVE ter ícone. | `pnpm test icones`; `pnpm test:e2e home` |
| I26 | QUANDO o usuário clica num botão, o comando DEVE começar como pelo menu (I15): eco `Comando: _<NOME>`, o comando em curso cancelado antes, e a aba do desenho à mostra se a `Início` estava.                                    | `pnpm test:e2e command-line`             |

## Critérios de aceite (EARS) — faixa de opções

Como no AutoCAD, há duas disposições: a clássica (barra de menus e barra de
ferramentas), que é a padrão, e a faixa de opções, que toma o lugar da barra de
ferramentas. **A barra de menus fica nas duas** (2026-12-29): no AutoCAD, com a faixa, o
`Arquivo` vai para o menu do aplicativo, que o NeoCAD não tem; esconder os menus
tiraria `Arquivo`, `Janela` e `Ajuda`. A faixa segue a regra dos menus (I13): abas e
painéis na ordem e com os nomes do AutoCAD, só os que têm o que o NeoCAD faz; `Inserir`
e `Anotar` entram quando houver blocos e cotas (KP). Os botões de comando são os da
barra de ferramentas (mesma tabela, ícones e dicas, I25).

| id  | critério                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | prova                                              |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| I27 | `Exibir` DEVE ter o item `Faixa de opções`, marcado (`aria-checked`) quando ela está à mostra. QUANDO o usuário o escolhe, a barra de ferramentas DEVE dar lugar à faixa, no mesmo lugar, e de novo ao contrário; a barra de menus DEVE ficar nas duas. QUANDO o NeoCAD abre de novo, a disposição DEVE ser a última escolhida; SE o gravado não puder ser lido ou não for uma disposição, ENTÃO a clássica.                                                                                                                                                               | `pnpm test preferencias`; `pnpm test:e2e home`     |
| I28 | A faixa DEVE ter as abas `Início`, `Inserir`, `Anotar`, `Exibir`, nessa ordem, só as que têm painel; hoje `Início` e `Exibir`, com `Início` aberta ao mostrar a faixa. `Início` DEVE ter os painéis `Desenhar` e `Modificar`, com os botões da barra de ferramentas; `Exibir`, os painéis `Navegar` (`Ajustar vista ao desenho`) e `Interface` (`Tema claro` e `Vírgula decimal`, botões de alternância com `aria-pressed`). Cada painel DEVE ter o nome embaixo, como no AutoCAD; a faixa NÃO DEVE passar de 72 px de altura, e o texto dela DEVE ter o contraste do I20. | `pnpm test:e2e home`                               |
| I29 | QUANDO o usuário clica num botão de comando da faixa, o comando DEVE começar como pelo menu (I15); os botões de `Exibir` DEVEM fazer o mesmo que os itens de mesmo nome do menu `Exibir`, e as duas marcas DEVEM concordar.                                                                                                                                                                                                                                                                                                                                                | `pnpm test:e2e command-line`; `pnpm test:e2e home` |
