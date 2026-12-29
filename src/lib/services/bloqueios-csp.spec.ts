// Caminho relativo: src/lib/services/bloqueios-csp.spec.ts

/**
 * \file src/lib/services/bloqueios-csp.spec.ts
 * \brief Os bloqueios da CSP viram um aviso com a contagem (spec 09, S6b).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mensagemDeBloqueios, vigiarBloqueios } from './bloqueios-csp';

describe('mensagemDeBloqueios (S6b)', () => {
	it('singular e plural', () => {
		expect(mensagemDeBloqueios(1)).toBe('1 recurso externo bloqueado pela política de segurança.');
		expect(mensagemDeBloqueios(3)).toBe(
			'3 recursos externos bloqueados pela política de segurança.'
		);
	});
});

describe('vigiarBloqueios (S6b)', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('junta os bloqueios que chegam em 1 s num aviso só, e os seguintes em outro', () => {
		const alvo = new EventTarget();
		const avisos: number[] = [];
		const parar = vigiarBloqueios(alvo, (n) => avisos.push(n));

		alvo.dispatchEvent(new Event('securitypolicyviolation'));
		vi.advanceTimersByTime(400);
		alvo.dispatchEvent(new Event('securitypolicyviolation'));
		expect(avisos).toEqual([]);
		vi.advanceTimersByTime(1000);
		expect(avisos).toEqual([2]);

		alvo.dispatchEvent(new Event('securitypolicyviolation'));
		vi.advanceTimersByTime(1000);
		expect(avisos).toEqual([2, 1]);

		parar();
		alvo.dispatchEvent(new Event('securitypolicyviolation'));
		vi.advanceTimersByTime(1000);
		expect(avisos).toEqual([2, 1]);
	});
});
