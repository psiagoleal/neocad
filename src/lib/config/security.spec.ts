// Caminho relativo: src/lib/config/security.spec.ts

/**
 * \file src/lib/config/security.spec.ts
 * \brief A CSP do Tauri, diretiva a diretiva, e as permissões contra a spec 09 (S1, S5).
 * \author Iago Leal
 * \date 2026-12-29
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const raiz = new URL('../../../', import.meta.url);
const ler = (caminho: string) => readFileSync(new URL(caminho, raiz), 'utf8');

function politica(): Map<string, string[]> {
	const csp: unknown = JSON.parse(ler('src-tauri/tauri.conf.json'))?.app?.security?.csp;
	if (typeof csp !== 'string') throw new Error(`csp não é uma política: ${String(csp)}`);
	return new Map(
		csp
			.split(';')
			.map((d) => d.trim().split(/\s+/))
			.filter((d) => d[0] !== '')
			.map(([nome, ...fontes]) => [nome, fontes] as [string, string[]])
	);
}

/** O que cada diretiva pode ter: `'self'` e as exceções da lista da spec 09. */
const PERMITIDO: Record<string, string[]> = {
	'default-src': ["'self'"],
	'script-src': ["'self'", "'wasm-unsafe-eval'"],
	'worker-src': ["'self'", 'blob:'],
	'connect-src': ["'self'", 'ipc:', 'http://ipc.localhost'],
	'img-src': ["'self'", 'blob:', 'data:'],
	'font-src': ["'self'", 'data:'],
	'style-src': ["'self'"],
	// Os três <style> do upstream e o estilo do anunciador do SvelteKit, por hash.
	'style-src-elem': [
		"'self'",
		"'sha256-1GOsfmfHYpizCVFWSjBTzgAEDegql7oQtd0Wl9mxEgs='",
		"'sha256-a8U1uEiTOTW7fqSBi7eDr06NhOCVRNwLcE/L7lwzFVA='",
		"'sha256-epk6TYS5+JyL8yASlniTYNG7T4qvChSKYzOWy5RrVUk='"
	],
	'style-src-attr': ["'unsafe-hashes'", "'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='"],
	'object-src': ["'none'"],
	'base-uri': ["'self'"],
	'form-action': ["'none'"],
	'frame-ancestors': ["'none'"]
};

describe('CSP do Tauri (spec 09, S1)', () => {
	it('declara as diretivas que restringem script, conexão e imagem', () => {
		const p = politica();
		for (const nome of ['default-src', 'script-src', 'connect-src', 'img-src']) {
			expect(p.get(nome), nome).toContain("'self'");
		}
		expect(p.get('object-src')).toEqual(["'none'"]);
	});

	it('cada diretiva só tem o que a lista de exceções permite', () => {
		for (const [nome, fontes] of politica()) {
			expect(Object.keys(PERMITIDO), `diretiva fora da lista: ${nome}`).toContain(nome);
			for (const fonte of fontes) expect(PERMITIDO[nome], `${nome} ${fonte}`).toContain(fonte);
		}
	});

	it("nenhuma diretiva tem 'unsafe-eval', 'unsafe-inline', * ou origem remota", () => {
		for (const [nome, fontes] of politica()) {
			for (const fonte of fontes) {
				expect(fonte, nome).not.toBe("'unsafe-eval'");
				expect(fonte, nome).not.toBe("'unsafe-inline'");
				expect(fonte, nome).not.toContain('*');
				if (/^(https?|wss?):/.test(fonte)) expect(fonte, nome).toBe('http://ipc.localhost');
			}
		}
	});
});

describe('permissões do Tauri (spec 09, S5)', () => {
	it('capabilities/default.json tem exatamente as da tabela "Permissões" da spec', () => {
		const spec = ler('docs/specs/09-seguranca-do-webview.md');
		const secao = spec.split('## Permissões')[1].split('\n## ')[0];
		const daSpec = secao
			.split('\n')
			.filter((linha) => linha.startsWith('| `'))
			.flatMap((linha) => [...linha.split('|')[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]));
		const capacidades = JSON.parse(ler('src-tauri/capabilities/default.json'));
		expect(daSpec.length).toBeGreaterThan(0);
		expect([...capacidades.permissions].sort()).toEqual([...daSpec].sort());
	});
});
