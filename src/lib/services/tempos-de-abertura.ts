// Caminho relativo: src/lib/services/tempos-de-abertura.ts

/**
 * \file src/lib/services/tempos-de-abertura.ts
 * \brief Marcas de tempo das etapas da abertura de um desenho (MT-KV-17).
 * \author Iago Leal
 * \date 2026-12-29
 *
 * Cada etapa vira um `performance.mark` chamado `neocad:abertura:<etapa>`, que o
 * Playwright e o roteiro do WebKitGTK leem. `escolha` começa uma abertura nova e
 * apaga as marcas da anterior.
 */

export type EtapaDaAbertura =
	| 'escolha'
	| 'arquivo-escolhido'
	| 'arquivo-lido'
	| 'kernel-criado'
	| 'dxf-lido'
	| 'kernel-leu'
	| 'upstream-aberto';

const PREFIXO = 'neocad:abertura:';

export function marcarAbertura(etapa: EtapaDaAbertura): void {
	if (typeof performance === 'undefined' || typeof performance.mark !== 'function') return;
	if (etapa === 'escolha') {
		for (const marca of performance.getEntriesByType('mark')) {
			if (marca.name.startsWith(PREFIXO)) performance.clearMarks(marca.name);
		}
	}
	performance.mark(PREFIXO + etapa);
}
