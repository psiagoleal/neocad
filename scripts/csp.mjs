// Caminho relativo: scripts/csp.mjs

/**
 * \file scripts/csp.mjs
 * \brief A CSP do `tauri.conf.json`, servida igual pelos servidores do Vite (spec 09, S2).
 * \author Iago Leal
 * \date 2026-12-29
 *
 * O `vite preview`, onde rodam os E2E, manda a política no cabeçalho
 * `Content-Security-Policy`, sem alteração. O `vite dev` a manda como
 * `Content-Security-Policy-Report-Only`: o servidor de desenvolvimento injeta script
 * inline e abre WebSocket para recarregar, e a política bloquearia os dois; assim as
 * violações aparecem no console sem quebrar o recarregamento.
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TAURI_CONF_PATH = resolve(ROOT_DIR, 'src-tauri/tauri.conf.json');

/** A CSP declarada no `tauri.conf.json`, como está lá. */
export function cspDoTauri(caminho = TAURI_CONF_PATH) {
	const conf = JSON.parse(readFileSync(caminho, 'utf8'));
	const csp = conf?.app?.security?.csp;
	if (typeof csp !== 'string' || csp.trim() === '') {
		throw new Error(`${caminho}: app.security.csp não é uma política`);
	}
	return csp;
}

/**
 * Plugin do Vite que põe a CSP do Tauri nas respostas do preview e do dev.
 * @param {string} [csp]
 * @returns {import('vite').Plugin}
 */
export function pluginDeCsp(csp = cspDoTauri()) {
	return {
		name: 'neocad-csp',
		configurePreviewServer(servidor) {
			servidor.middlewares.use((_pedido, resposta, seguir) => {
				resposta.setHeader('Content-Security-Policy', csp);
				seguir();
			});
		},
		configureServer(servidor) {
			servidor.middlewares.use((_pedido, resposta, seguir) => {
				resposta.setHeader('Content-Security-Policy-Report-Only', csp);
				seguir();
			});
		}
	};
}
