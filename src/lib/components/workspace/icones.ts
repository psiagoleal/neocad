// Caminho relativo: src/lib/components/workspace/icones.ts

/**
 * \file src/lib/components/workspace/icones.ts
 * \brief Ícones da barra de ferramentas (spec 11, I25), um por comando dos menus.
 *
 * Desenhados para o NeoCAD, sob a licença do projeto (GPL-3.0); nada vem da arte do
 * AutoCAD. Cada ícone é uma lista de caminhos SVG de traço, numa grade de 16 × 16.
 * \author Iago Leal
 * \date 2026-12-29
 */

export const ICONES: Record<string, string[]> = {
	// Um segmento com as duas pontas marcadas.
	LINE: ['M4 12 L12 4', 'M2 12h2v2h-2z', 'M12 2h2v2h-2z'],
	// A borracha e o rastro.
	ERASE: ['M6 13 L2 9 L8 3 L14 9 L10 13 Z', 'M5 6 L11 12', 'M10 14 H14'],
	// Duas folhas, uma sobre a outra.
	COPY: ['M2 5h8v9h-8z', 'M6 5 V2 h8 v9 h-4'],
	// Duas metades, uma de cada lado do eixo tracejado.
	MIRROR: ['M8 1v2 M8 5v2 M8 9v2 M8 13v2', 'M6 4 L2 12 H6 Z', 'M10 4 L14 12 H10 Z'],
	// Duas curvas paralelas.
	OFFSET: ['M2 14 C2 7 6 3 13 3', 'M6 14 C6 10 9 7 14 7'],
	// Quatro setas a partir do centro.
	MOVE: [
		'M8 1v14',
		'M1 8h14',
		'M6 3 L8 1 L10 3',
		'M6 13 L8 15 L10 13',
		'M3 6 L1 8 L3 10',
		'M13 6 L15 8 L13 10'
	],
	// O arco com a seta, em volta do ponto base.
	ROTATE: ['M13 8 A5 5 0 1 1 8 3', 'M7 1 L9 3 L7 5', 'M7.5 8h1'],
	// O quadrado pequeno e o grande, com a seta de um ao outro.
	SCALE: ['M2 10h4v4h-4z', 'M2 6 V2 h12 v12 h-4', 'M7 9 L12 4', 'M9 4h3v3'],
	// A aresta de corte e o pedaço que some.
	TRIM: ['M9 2v12', 'M2 8h7', 'M11 8h1 M13.5 8h1', 'M3 5 L6 11 M6 5 L3 11'],
	// A linha que vai até a fronteira.
	EXTEND: ['M14 2v12', 'M2 8h5', 'M8.5 8h1.5 M11.5 8h1.5', 'M11 6 L13 8 L11 10'],
	// O canto cortado em reta.
	CHAMFER: ['M2 14 V7 L7 2 H14', 'M2 7 V2 H7'],
	// O canto arredondado.
	FILLET: ['M2 14 V8 A6 6 0 0 1 8 2 H14', 'M2 6 V2 H6']
};
