// Caminho relativo: e2e/vista.ts

/**
 * \file e2e/vista.ts
 * \brief Do ponto do desenho ao pixel da página, pela vista exposta em `data-vista`.
 * \author Iago Leal
 * \date 2026-12-29
 */

import { expect, type Page } from '@playwright/test';

type Pixel = { x: number; y: number };

/** Pixel da página onde fica o ponto (x, y) do desenho. */
export async function pixel(page: Page, x: number, y: number): Promise<Pixel> {
	const tela = page.locator('canvas[data-tela="kernel"]');
	const [cx, cy, escala] = ((await tela.getAttribute('data-vista')) ?? '').split(' ').map(Number);
	const caixa = await tela.boundingBox();
	if (caixa == null) throw new Error('a tela não tem área visível');
	return {
		x: caixa.x + caixa.width / 2 + (x - cx) * escala,
		y: caixa.y + caixa.height / 2 - (y - cy) * escala
	};
}

/**
 * Pixel do ponto (x, y) à vista: dentro da tela e fora da linha de comando, que
 * flutua sobre a parte de baixo do desenho (spec 11, I9). Se não está, afasta a vista
 * com a roda, no centro, como faria quem usa.
 */
export async function pixelLivre(page: Page, x: number, y: number): Promise<Pixel> {
	const tela = page.locator('canvas[data-tela="kernel"]');
	for (let tentativa = 0; tentativa < 5; tentativa++) {
		const p = await pixel(page, x, y);
		const caixa = (await tela.boundingBox())!;
		const linha = await page.locator('.linha-de-comando').boundingBox();
		const fora =
			p.x < caixa.x + 4 ||
			p.x > caixa.x + caixa.width - 4 ||
			p.y < caixa.y + 4 ||
			p.y > caixa.y + caixa.height - 4;
		const coberto =
			linha != null && p.y >= linha.y - 4 && p.x >= linha.x - 4 && p.x <= linha.x + linha.width + 4;
		if (!fora && !coberto) return p;
		const vista = await tela.getAttribute('data-vista');
		await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
		await page.mouse.wheel(0, 120);
		await expect(tela).not.toHaveAttribute('data-vista', vista ?? '');
	}
	throw new Error(`o ponto (${x}, ${y}) segue fora da vista`);
}
