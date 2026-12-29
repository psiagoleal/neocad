// Caminho relativo: scripts/partida-externa.mjs

/**
 * \file scripts/partida-externa.mjs
 * \brief Tira do `index.html` o script inline de partida do SvelteKit (spec 09, S7).
 * \author Iago Leal
 * \date 2026-12-29
 *
 * O SvelteKit põe a partida do app num `<script>` inline, que `script-src 'self'`
 * bloqueia. Este passo, depois do `vite build`, leva o corpo do script para
 * `_app/partida-<hash>.js` e deixa no HTML um `<script src>` clássico, sem `type=module`:
 * a partida usa `document.currentScript`, que só existe em script clássico.
 *
 * Uso: node scripts/partida-externa.mjs [pasta do build]
 */

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const INLINE = /<script>([\s\S]*?)<\/script>/g;

/**
 * O HTML sem script inline e os arquivos que recebem os corpos. Script com atributo
 * (já externo) fica como está.
 */
export function externalizar(html) {
	const arquivos = [];
	const novo = html.replace(INLINE, (_tudo, corpo) => {
		const hash = createHash('sha256').update(corpo).digest('hex').slice(0, 10);
		const nome = `_app/partida-${hash}.js`;
		arquivos.push({ nome, conteudo: corpo.trim() + '\n' });
		return `<script src="/${nome}"></script>`;
	});
	return { html: novo, arquivos };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const pasta = resolve(process.argv[2] ?? 'build');
	const caminho = join(pasta, 'index.html');
	const { html, arquivos } = externalizar(readFileSync(caminho, 'utf8'));
	for (const { nome, conteudo } of arquivos) writeFileSync(join(pasta, nome), conteudo);
	writeFileSync(caminho, html);
	console.log(`Partida externa: ${arquivos.map((a) => a.nome).join(', ') || 'nada inline'}.`);
}
