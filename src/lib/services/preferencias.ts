// Caminho relativo: src/lib/services/preferencias.ts

/**
 * \file src/lib/services/preferencias.ts
 * \brief Preferências lembradas entre sessões: o modo decimal (spec 10, D10), o tema
 *        (spec 11, I19) e a disposição (I27).
 * \author Iago Leal
 * \date 2026-11-04
 */

import type { ModoDecimal } from '$lib/command-line/pontos';

export const CHAVE_MODO_DECIMAL = 'neocad.modo-decimal';

/** O modo gravado; sem gravação, ou se ela não puder ser lida, o padrão (`ponto`). */
export function lerModoDecimal(): ModoDecimal {
	try {
		return window.localStorage.getItem(CHAVE_MODO_DECIMAL) === 'virgula' ? 'virgula' : 'ponto';
	} catch {
		return 'ponto';
	}
}

/** Grava o modo; se não der (sem armazenamento), o modo vale só nesta sessão. */
export function gravarModoDecimal(modo: ModoDecimal): void {
	try {
		window.localStorage.setItem(CHAVE_MODO_DECIMAL, modo);
	} catch {
		// Sem onde gravar: segue sem lembrar.
	}
}

export type Tema = 'escuro' | 'claro';

export const CHAVE_TEMA = 'neocad.tema';

/** O tema gravado (spec 11, I19); sem gravação legível, o escuro. */
export function lerTema(): Tema {
	try {
		return window.localStorage.getItem(CHAVE_TEMA) === 'claro' ? 'claro' : 'escuro';
	} catch {
		return 'escuro';
	}
}

/** Grava o tema; se não der, ele vale só nesta sessão. */
export function gravarTema(tema: Tema): void {
	try {
		window.localStorage.setItem(CHAVE_TEMA, tema);
	} catch {
		// Sem onde gravar: segue sem lembrar.
	}
}

export type Disposicao = 'classica' | 'faixa';

export const CHAVE_DISPOSICAO = 'neocad.disposicao';

/** A disposição gravada (spec 11, I27); sem gravação legível, a clássica. */
export function lerDisposicao(): Disposicao {
	try {
		return window.localStorage.getItem(CHAVE_DISPOSICAO) === 'faixa' ? 'faixa' : 'classica';
	} catch {
		return 'classica';
	}
}

/** Grava a disposição; se não der, ela vale só nesta sessão. */
export function gravarDisposicao(disposicao: Disposicao): void {
	try {
		window.localStorage.setItem(CHAVE_DISPOSICAO, disposicao);
	} catch {
		// Sem onde gravar: segue sem lembrar.
	}
}
