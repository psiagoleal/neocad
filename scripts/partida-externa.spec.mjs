// Caminho relativo: scripts/partida-externa.spec.mjs

/**
 * \file scripts/partida-externa.spec.mjs
 * \brief O `index.html` sem script inline (spec 09, S7).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { describe, expect, it } from 'vitest';
import { externalizar } from './partida-externa.mjs';

const HTML = `<!doctype html><html><head>
<link rel="modulepreload" href="/_app/immutable/entry/start.js">
<script type="module" src="/_app/ja-externo.js"></script>
</head><body><div class="raiz-do-app">
<script>
	{
		__sveltekit_x = { base: "" };
		const element = document.currentScript.parentElement;
	}
</script>
</div></body></html>`;

describe('externalizar (S7)', () => {
	it('tira o script inline e o põe num arquivo de _app/, com script clássico', () => {
		const { html, arquivos } = externalizar(HTML);
		expect(html).not.toMatch(/<script>/);
		expect(arquivos).toHaveLength(1);
		expect(arquivos[0].nome).toMatch(/^_app\/partida-[0-9a-f]{10}\.js$/);
		expect(arquivos[0].conteudo).toContain('document.currentScript.parentElement');
		expect(html).toContain(`<script src="/${arquivos[0].nome}"></script>`);
		// Script já externo fica como estava.
		expect(html).toContain('<script type="module" src="/_app/ja-externo.js"></script>');
	});

	it('o nome segue o conteúdo, e sem script inline nada muda', () => {
		expect(externalizar(HTML).arquivos[0].nome).toBe(externalizar(HTML).arquivos[0].nome);
		const sem = '<html><body><p>nada</p></body></html>';
		expect(externalizar(sem)).toEqual({ html: sem, arquivos: [] });
	});
});
