// Caminho relativo: scripts/servir-build.spec.mjs

/**
 * \file scripts/servir-build.spec.mjs
 * \brief O servidor dos E2E: `build/` com a CSP do Tauri, sem alteração (spec 09, S2).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cspDoTauri, pluginDeCsp } from './csp.mjs';
import { criarServidor } from './servir-build.mjs';

let servidor;
let base;

beforeAll(async () => {
	const pasta = mkdtempSync(join(tmpdir(), 'neocad-build-'));
	mkdirSync(join(pasta, '_app'));
	writeFileSync(join(pasta, 'index.html'), '<html>app</html>');
	writeFileSync(join(pasta, '_app', 'k.wasm'), 'w');
	servidor = criarServidor({ pasta });
	await new Promise((ok) => servidor.listen(0, ok));
	base = `http://127.0.0.1:${servidor.address().port}`;
});

afterAll(() => new Promise((ok) => servidor.close(ok)));

describe('servir-build (S2)', () => {
	it('manda a CSP do tauri.conf.json, igual, em toda resposta', async () => {
		for (const caminho of ['/', '/_app/k.wasm', '/rota/do/app', '/_app/falta.js']) {
			const r = await fetch(base + caminho);
			expect(r.headers.get('content-security-policy'), caminho).toBe(cspDoTauri());
		}
	});

	it('serve o arquivo com o tipo certo, e rota sem arquivo cai no index.html', async () => {
		const wasm = await fetch(base + '/_app/k.wasm');
		expect(wasm.headers.get('content-type')).toBe('application/wasm');
		expect(await (await fetch(base + '/rota/do/app')).text()).toBe('<html>app</html>');
		expect((await fetch(base + '/_app/falta.js')).status).toBe(404);
	});

	it('não sai da pasta', async () => {
		const r = await fetch(base + '/..%2f..%2fetc%2fpasswd');
		expect([403, 404]).toContain(r.status);
		expect(await r.text()).not.toContain('root:');
	});
});

describe('pluginDeCsp (S2)', () => {
	function cabecalhos(gancho) {
		const enviados = {};
		let meio;
		gancho({ middlewares: { use: (f) => (meio = f) } });
		meio({}, { setHeader: (n, v) => (enviados[n] = v) }, () => {});
		return enviados;
	}

	it('preview com a política; dev com a mesma string em Report-Only', () => {
		const plugin = pluginDeCsp();
		expect(cabecalhos(plugin.configurePreviewServer)).toEqual({
			'Content-Security-Policy': cspDoTauri()
		});
		expect(cabecalhos(plugin.configureServer)).toEqual({
			'Content-Security-Policy-Report-Only': cspDoTauri()
		});
	});
});
