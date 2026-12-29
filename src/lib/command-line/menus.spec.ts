// Caminho relativo: src/lib/command-line/menus.spec.ts

import { describe, expect, it } from 'vitest';
import { CATALOGO_DA_SPEC } from './catalogo';
import { COMANDOS } from './comandos';
import { MENUS_DE_COMANDOS } from './menus';

function itens(menu: string) {
	return MENUS_DE_COMANDOS.find((m) => m.menu === menu)?.itens ?? [];
}

describe('menus de comandos (spec 11, I14)', () => {
	it('Desenhar vem antes de Modificar, como no AutoCAD', () => {
		expect(MENUS_DE_COMANDOS.map((m) => m.menu)).toEqual(['Desenhar', 'Modificar']);
	});

	it('tem um item para cada comando do registro, e só eles', () => {
		const nosMenus = MENUS_DE_COMANDOS.flatMap((m) => m.itens.map((i) => i.comando));
		expect([...nosMenus].sort()).toEqual(Object.keys(COMANDOS).sort());
		expect(new Set(nosMenus).size).toBe(nosMenus.length);
	});

	it('os rótulos e a ordem são os do AutoCAD', () => {
		expect(itens('Desenhar')).toEqual([{ rotulo: 'Linha', comando: 'LINE' }]);
		expect(itens('Modificar').map((i) => `${i.rotulo}=${i.comando}`)).toEqual([
			'Apagar=ERASE',
			'Copiar=COPY',
			'Espelhar=MIRROR',
			'Deslocamento=OFFSET',
			'Mover=MOVE',
			'Rotacionar=ROTATE',
			'Escala=SCALE',
			'Aparar=TRIM',
			'Estender=EXTEND',
			'Chanfro=CHAMFER',
			'Concordância=FILLET'
		]);
	});

	it('todo comando de menu está na tabela da spec 08', () => {
		for (const menu of MENUS_DE_COMANDOS) {
			for (const item of menu.itens) {
				expect(
					CATALOGO_DA_SPEC.some((c) => c.en === item.comando),
					item.comando
				).toBe(true);
			}
		}
	});
});
