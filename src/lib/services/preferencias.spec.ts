// Caminho relativo: src/lib/services/preferencias.spec.ts

/**
 * \file src/lib/services/preferencias.spec.ts
 * \brief O modo decimal lembrado entre sessões (spec 10, D10).
 * \author Iago Leal
 * \date 2026-11-04
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
	lerModoDecimal,
	gravarModoDecimal,
	CHAVE_MODO_DECIMAL,
	lerTema,
	gravarTema,
	CHAVE_TEMA,
	lerDisposicao,
	gravarDisposicao,
	CHAVE_DISPOSICAO
} from './preferencias';

type LocalStorageMock = {
	getItem: (key: string) => string | null;
	setItem: (key: string, value: string) => void;
	removeItem: (key: string) => void;
	clear: () => void;
};

function createLocalStorageMock(): LocalStorageMock {
	const store = new Map<string, string>();
	return {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => {
			store.set(key, value);
		},
		removeItem: (key: string) => {
			store.delete(key);
		},
		clear: () => {
			store.clear();
		}
	};
}

const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

describe('preferencias - D10', () => {
	beforeEach(() => {
		Object.defineProperty(globalThis, 'window', {
			configurable: true,
			value: { localStorage: createLocalStorageMock() }
		});
	});

	afterEach(() => {
		if (originalWindowDescriptor) {
			Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'window');
		}
	});

	it('sem nada gravado, lerModoDecimal retorna ponto', () => {
		expect(lerModoDecimal()).toBe('ponto');
	});

	it('gravar e ler modo virgula e ponto', () => {
		gravarModoDecimal('virgula');
		expect(lerModoDecimal()).toBe('virgula');
		gravarModoDecimal('ponto');
		expect(lerModoDecimal()).toBe('ponto');
	});

	it('valor estranho gravado retorna ponto', () => {
		window.localStorage.setItem(CHAVE_MODO_DECIMAL, 'xyz');
		expect(lerModoDecimal()).toBe('ponto');
	});

	it('se localStorage.getItem lança erro, lerModoDecimal retorna ponto', () => {
		Object.defineProperty(window, 'localStorage', {
			configurable: true,
			value: {
				...createLocalStorageMock(),
				getItem: () => {
					throw new Error('fail');
				}
			}
		});
		expect(lerModoDecimal()).toBe('ponto');
	});

	it('se localStorage.setItem lança erro, gravarModoDecimal não lança', () => {
		Object.defineProperty(window, 'localStorage', {
			configurable: true,
			value: {
				...createLocalStorageMock(),
				setItem: () => {
					throw new Error('fail');
				}
			}
		});
		expect(() => gravarModoDecimal('virgula')).not.toThrow();
	});

	it('sem window, lerModoDecimal retorna ponto e gravar não lança', () => {
		Reflect.deleteProperty(globalThis, 'window');
		expect(lerModoDecimal()).toBe('ponto');
		expect(() => gravarModoDecimal('virgula')).not.toThrow();
	});
});

describe('preferencias - tema (spec 11, I19)', () => {
	beforeEach(() => {
		Object.defineProperty(globalThis, 'window', {
			configurable: true,
			value: { localStorage: createLocalStorageMock() }
		});
	});

	afterEach(() => {
		if (originalWindowDescriptor) {
			Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'window');
		}
	});

	it('sem nada gravado, o tema é o escuro', () => {
		expect(lerTema()).toBe('escuro');
	});

	it('grava e lê claro e escuro, na chave neocad.tema', () => {
		gravarTema('claro');
		expect(window.localStorage.getItem(CHAVE_TEMA)).toBe('claro');
		expect(lerTema()).toBe('claro');
		gravarTema('escuro');
		expect(lerTema()).toBe('escuro');
	});

	it('gravado que não é tema cai no escuro', () => {
		window.localStorage.setItem(CHAVE_TEMA, 'roxo');
		expect(lerTema()).toBe('escuro');
	});

	it('sem armazenamento legível ou gravável, escuro e sem erro', () => {
		Object.defineProperty(window, 'localStorage', {
			configurable: true,
			value: {
				...createLocalStorageMock(),
				getItem: () => {
					throw new Error('fail');
				},
				setItem: () => {
					throw new Error('fail');
				}
			}
		});
		expect(lerTema()).toBe('escuro');
		expect(() => gravarTema('claro')).not.toThrow();
		Reflect.deleteProperty(globalThis, 'window');
		expect(lerTema()).toBe('escuro');
		expect(() => gravarTema('claro')).not.toThrow();
	});
});

describe('preferencias - disposição (spec 11, I27)', () => {
	beforeEach(() => {
		Object.defineProperty(globalThis, 'window', {
			configurable: true,
			value: { localStorage: createLocalStorageMock() }
		});
	});

	afterEach(() => {
		if (originalWindowDescriptor) {
			Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'window');
		}
	});

	it('sem nada gravado, a clássica', () => {
		expect(lerDisposicao()).toBe('classica');
	});

	it('grava e lê faixa e clássica, na chave neocad.disposicao', () => {
		gravarDisposicao('faixa');
		expect(window.localStorage.getItem(CHAVE_DISPOSICAO)).toBe('faixa');
		expect(lerDisposicao()).toBe('faixa');
		gravarDisposicao('classica');
		expect(lerDisposicao()).toBe('classica');
	});

	it('gravado estranho ou sem armazenamento: a clássica, sem erro', () => {
		window.localStorage.setItem(CHAVE_DISPOSICAO, 'ribbon');
		expect(lerDisposicao()).toBe('classica');
		Reflect.deleteProperty(globalThis, 'window');
		expect(lerDisposicao()).toBe('classica');
		expect(() => gravarDisposicao('faixa')).not.toThrow();
	});
});
