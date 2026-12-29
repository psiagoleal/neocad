// Caminho relativo: scripts/servir-build.mjs

/**
 * \file scripts/servir-build.mjs
 * \brief Serve `build/` como o Tauri o empacota, com a CSP do `tauri.conf.json`
 *        (spec 09, S2).
 * \author Iago Leal
 * \date 2026-12-29
 *
 * O `vite preview` do SvelteKit não serve `build/`: ele monta a página de novo, com o
 * script inline de partida que o passo `partida-externa` tira. Os E2E precisam do que
 * vai no app, e por isso rodam aqui. Caminho sem arquivo cai no `index.html`, como no
 * `fallback` do adapter-static.
 *
 * Uso: node scripts/servir-build.mjs [--porta 4173] [--pasta build]
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cspDoTauri } from './csp.mjs';

const TIPOS = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.wasm': 'application/wasm',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.txt': 'text/plain; charset=utf-8',
	'.woff2': 'font/woff2',
	'.woff': 'font/woff',
	'.ttf': 'font/ttf'
};

/** O arquivo de `pasta` que responde a `url`, ou `null` se ela sai da pasta. */
export function arquivoDa(pasta, url) {
	const caminho = decodeURIComponent(new URL(url, 'http://x').pathname);
	const alvo = normalize(join(pasta, caminho));
	return alvo === pasta || alvo.startsWith(pasta + sep) ? alvo : null;
}

export function criarServidor({ pasta, csp = cspDoTauri() }) {
	const raiz = resolve(pasta);
	return createServer(async (pedido, resposta) => {
		resposta.setHeader('Content-Security-Policy', csp);
		let alvo = arquivoDa(raiz, pedido.url ?? '/');
		if (alvo == null) {
			resposta.writeHead(403).end();
			return;
		}
		try {
			if ((await stat(alvo)).isDirectory()) alvo = join(alvo, 'index.html');
			await stat(alvo);
		} catch {
			// Sem arquivo: a rota é do app, que mora no index.html. Recurso com extensão, não.
			if (extname(alvo) !== '') {
				resposta.writeHead(404).end();
				return;
			}
			alvo = join(raiz, 'index.html');
		}
		const corpo = await readFile(alvo);
		resposta.writeHead(200, {
			'Content-Type': TIPOS[extname(alvo)] ?? 'application/octet-stream',
			'Cache-Control': 'no-store'
		});
		resposta.end(corpo);
	});
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const arg = (nome, padrao) => {
		const i = process.argv.indexOf(nome);
		return i > 0 ? process.argv[i + 1] : padrao;
	};
	const porta = Number(arg('--porta', '4173'));
	const pasta = arg('--pasta', 'build');
	criarServidor({ pasta }).listen(porta, () =>
		console.log(`build/ servido em http://localhost:${porta}/, com a CSP do Tauri.`)
	);
}
