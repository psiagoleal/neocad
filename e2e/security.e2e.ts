// Caminho relativo: e2e/security.e2e.ts

/**
 * \file e2e/security.e2e.ts
 * \brief O app servido como vai no Tauri, sob a CSP dele (spec 09, S2, S7).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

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
