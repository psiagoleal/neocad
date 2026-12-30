// Caminho relativo: src/lib/command-line/menus.ts

/**
 * \file src/lib/command-line/menus.ts
 * \brief Os itens de `Desenhar` e `Modificar` da barra de menus (spec 11, I14).
 * \author Iago Leal
 * \date 2026-12-29
 */

/** Um item de menu: o rótulo em português e o comando, pelo nome em inglês. */
export type ItemDeComando = { rotulo: string; comando: string };

/** Um menu feito de comandos, na ordem do AutoCAD. */
export type MenuDeComandos = { menu: 'Desenhar' | 'Modificar'; itens: ItemDeComando[] };

/**
 * Rótulos: o da ajuda oficial do AutoCAD em português quando confirmado; nos demais, o
 * nome oficial do comando em português (spec 08), com a inicial maiúscula (spec 11).
 * Comando novo no registro (`comandos.ts`) entra aqui, no lugar que ocupa no AutoCAD.
 */
export const MENUS_DE_COMANDOS: readonly MenuDeComandos[] = [
	{ menu: 'Desenhar', itens: [{ rotulo: 'Linha', comando: 'LINE' }] },
	{
		menu: 'Modificar',
		itens: [
			{ rotulo: 'Apagar', comando: 'ERASE' },
			{ rotulo: 'Copiar', comando: 'COPY' },
			{ rotulo: 'Espelhar', comando: 'MIRROR' },
			{ rotulo: 'Deslocamento', comando: 'OFFSET' },
			{ rotulo: 'Mover', comando: 'MOVE' },
			{ rotulo: 'Rotacionar', comando: 'ROTATE' },
			{ rotulo: 'Escala', comando: 'SCALE' },
			{ rotulo: 'Aparar', comando: 'TRIM' },
			{ rotulo: 'Estender', comando: 'EXTEND' },
			{ rotulo: 'Chanfro', comando: 'CHAMFER' },
			{ rotulo: 'Concordância', comando: 'FILLET' }
		]
	}
];
