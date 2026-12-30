// Caminho relativo: e2e/contraste.ts

/**
 * \file e2e/contraste.ts
 * \brief Contraste do texto com o fundo atrás dele, pelo que a página calcula (spec 11, I20).
 * \author Iago Leal
 * \date 2026-12-29
 */

import type { Page } from '@playwright/test';

export type Contraste = { onde: string; texto: string; razao: number };

/**
 * O contraste (WCAG 2.1) de cada elemento à mostra que casa com `seletor` e tem texto
 * próprio. O fundo é o das camadas de `background-color` dos ancestrais, compostas
 * de cima para baixo até a primeira opaca; dentro da área de desenho, o que fica
 * atrás é o desenho, de cor `fundoDoDesenho`.
 */
export function contrastes(
	page: Page,
	seletor: string,
	fundoDoDesenho: [number, number, number]
): Promise<Contraste[]> {
	return page.evaluate(
		({ seletor, fundoDoDesenho }) => {
			type Rgba = [number, number, number, number];
			const ler = (css: string): Rgba => {
				const n = css.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
				return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1];
			};
			const sobre = (cima: Rgba, baixo: Rgba): Rgba => {
				const a = cima[3];
				return [
					cima[0] * a + baixo[0] * (1 - a),
					cima[1] * a + baixo[1] * (1 - a),
					cima[2] * a + baixo[2] * (1 - a),
					1
				];
			};
			const luminancia = (c: Rgba): number => {
				const canal = (v: number) => {
					const s = v / 255;
					return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
				};
				return 0.2126 * canal(c[0]) + 0.7152 * canal(c[1]) + 0.0722 * canal(c[2]);
			};
			const fundoDe = (el: Element): Rgba => {
				const camadas: Rgba[] = [];
				let base: Rgba = [255, 255, 255, 1];
				for (let atual: Element | null = el; atual != null; atual = atual.parentElement) {
					const cor = ler(getComputedStyle(atual).backgroundColor);
					if (cor[3] > 0) camadas.push(cor);
					if (cor[3] >= 1) {
						base = camadas.pop()!;
						break;
					}
					if (atual.classList.contains('drawing-area')) {
						base = [...fundoDoDesenho, 1];
						break;
					}
				}
				return camadas.reduceRight((baixo, cima) => sobre(cima, baixo), base);
			};

			const resultado: { onde: string; texto: string; razao: number }[] = [];
			for (const el of document.querySelectorAll(seletor)) {
				const proprio = [...el.childNodes]
					.filter((n) => n.nodeType === Node.TEXT_NODE)
					.map((n) => n.textContent ?? '')
					.join('')
					.trim();
				const valor = el instanceof HTMLInputElement ? el.value.trim() : '';
				const texto = proprio || valor;
				if (texto === '' || !el.checkVisibility({ visibilityProperty: true })) continue;
				const fundo = fundoDe(el);
				const cor = sobre(ler(getComputedStyle(el).color), fundo);
				const [l1, l2] = [luminancia(cor), luminancia(fundo)].sort((a, b) => b - a);
				resultado.push({
					onde: `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`,
					texto: texto.slice(0, 40),
					razao: Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100
				});
			}
			return resultado;
		},
		{ seletor, fundoDoDesenho }
	);
}
