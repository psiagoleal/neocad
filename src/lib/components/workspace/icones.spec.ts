// Caminho relativo: src/lib/components/workspace/icones.spec.ts

/**
 * \file src/lib/components/workspace/icones.spec.ts
 * \brief Todo comando dos menus tem ícone próprio (spec 11, I25).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { describe, expect, it } from 'vitest';
import { MENUS_DE_COMANDOS } from '$lib/command-line/menus';
import { ICONES } from './icones';

const comandos = MENUS_DE_COMANDOS.flatMap((grupo) => grupo.itens.map((item) => item.comando));

describe('ícones da barra de ferramentas (I25)', () => {
	it('todo comando dos menus tem ícone, e só eles', () => {
		expect(Object.keys(ICONES).sort()).toEqual([...comandos].sort());
	});

	it('cada ícone é um desenho diferente, com ao menos um traço', () => {
		const desenhos = comandos.map((comando) => ICONES[comando]?.join(' ') ?? '');
		for (const desenho of desenhos) expect(desenho).toMatch(/^M/);
		expect(new Set(desenhos).size).toBe(desenhos.length);
	});
});
