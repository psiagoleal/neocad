// Caminho relativo: e2e/fixtures.ts

/**
 * \file e2e/fixtures.ts
 * \brief O `test` de toda a suíte E2E: falha se a CSP barrar algo (spec 09, S3).
 * \author Iago Leal
 * \date 2026-12-29
 *
 * Cada página ganha, antes de qualquer script dela, um ouvinte de
 * `securitypolicyviolation`; o console também é lido, porque a violação dentro de um
 * worker não chega ao documento. No fim do teste, qualquer violação o reprova. O teste
 * que provoca violação de propósito (S3b, S6b) declara `test.use({ violacoesEsperadas: true })`.
 */

import { test as base, expect } from '@playwright/test';

export { expect };
export type { Locator, Page } from '@playwright/test';

type JanelaVigiada = { __violacoesCsp?: string[] };

export const test = base.extend<{ violacoesEsperadas: boolean; vigiaDeCsp: void }>({
	violacoesEsperadas: [false, { option: true }],
	vigiaDeCsp: [
		async ({ page, violacoesEsperadas }, use) => {
			await page.addInitScript(() => {
				const janela = window as unknown as JanelaVigiada;
				janela.__violacoesCsp = [];
				document.addEventListener('securitypolicyviolation', (e) => {
					janela.__violacoesCsp!.push(`${e.effectiveDirective} ${e.blockedURI}`);
				});
			});
			const doConsole: string[] = [];
			page.on('console', (mensagem) => {
				if (/Content Security Policy/i.test(mensagem.text())) {
					doConsole.push(mensagem.text().slice(0, 200));
				}
			});

			await use();

			if (violacoesEsperadas) return;
			const doDocumento = page.isClosed()
				? []
				: await page
						.evaluate(() => (window as unknown as JanelaVigiada).__violacoesCsp ?? [])
						.catch(() => []);
			expect([...doDocumento, ...doConsole], 'violações de CSP (spec 09, S3)').toEqual([]);
		},
		{ auto: true }
	]
});
