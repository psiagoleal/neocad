// Caminho relativo: e2e/security.e2e.ts

/**
 * \file e2e/security.e2e.ts
 * \brief O app servido como vai no Tauri, sob a CSP dele (spec 09, S2, S7).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures';

async function cspDoTauri(): Promise<string> {
	const conf = JSON.parse(await readFile('src-tauri/tauri.conf.json', 'utf8'));
	return conf.app.security.csp;
}

test('o servidor dos E2E manda a CSP do tauri.conf.json, sem alteração (S2)', async ({ page }) => {
	const resposta = await page.goto('/');
	expect(resposta?.headers()['content-security-policy']).toBe(await cspDoTauri());
});

test('o index.html não tem script inline e o app abre sob a política (S7)', async ({ page }) => {
	const resposta = await page.goto('/');
	const html = (await resposta?.text()) ?? '';
	expect(html).not.toMatch(/<script>/);
	expect(html).toMatch(/<script src="\/_app\/partida-[0-9a-f]{10}\.js"><\/script>/);
	await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Linha de comando' })).toBeVisible();
});

test.describe('o que a política barra (S3b, S6b)', () => {
	test.use({ violacoesEsperadas: true });

	test('script inline não roda e recurso remoto não carrega (S3b)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const resultado = await page.evaluate(async () => {
			const vistas: string[] = [];
			document.addEventListener('securitypolicyviolation', (e) =>
				vistas.push(e.effectiveDirective)
			);
			const script = document.createElement('script');
			script.textContent = 'window.__inlineRodou = true;';
			document.body.append(script);
			const imagem = new Image();
			const carregou = await new Promise<boolean>((fim) => {
				imagem.onload = () => fim(true);
				imagem.onerror = () => fim(false);
				imagem.src = 'https://exemplo.invalid/espiao.png';
			});
			await new Promise((r) => setTimeout(r, 100));
			return {
				inlineRodou: (window as unknown as { __inlineRodou?: boolean }).__inlineRodou === true,
				carregou,
				vistas
			};
		});
		expect(resultado.inlineRodou).toBe(false);
		expect(resultado.carregou).toBe(false);
		expect(resultado.vistas).toEqual(expect.arrayContaining(['script-src-elem', 'img-src']));
	});

	test('recursos barrados juntos viram um aviso com a contagem (S6b)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await page.evaluate(() => {
			for (const nome of ['a', 'b']) new Image().src = `https://exemplo.invalid/${nome}.png`;
		});
		await page.getByRole('button', { name: /^Mensagens/ }).click();
		await expect(
			page.getByText('2 recursos externos bloqueados pela política de segurança.')
		).toBeVisible();
	});
});

test('desenho que referencia imagem remota não faz pedido para fora do app (S6a)', async ({
	page
}) => {
	test.setTimeout(60_000);
	const deFora: string[] = [];
	page.on('request', (pedido) => {
		if (!pedido.url().startsWith('http://localhost:4173/')) deFora.push(pedido.url());
	});
	await page.goto('/');
	await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
	const chooser = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Arquivo', exact: true }).click();
	await page.getByRole('button', { name: 'Abrir...' }).click();
	await (await chooser).setFiles('e2e/fixtures/image-remota.dxf');
	await expect(page.getByText('Desenho carregado com sucesso').first()).toBeVisible({
		timeout: 30_000
	});
	await expect(page.locator('canvas[data-tela="kernel"]')).not.toHaveAttribute(
		'data-entidades',
		'0'
	);
	await page.waitForTimeout(1500);
	expect(deFora.filter((url) => !url.startsWith('data:') && !url.startsWith('blob:'))).toEqual([]);
});
