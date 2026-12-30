// Caminho relativo: src/lib/services/bloqueios-csp.ts

/**
 * \file src/lib/services/bloqueios-csp.ts
 * \brief Os recursos que a CSP bloqueia viram um aviso com a contagem (spec 09, S6b).
 * \author Iago Leal
 * \date 2026-12-29
 *
 * Hoje nada do app nem dos arquivos abertos é bloqueado (S3); o aviso é para o dia em
 * que algo tentar buscar fora, para o usuário saber o que faltou.
 */

/** Quanto se espera por mais bloqueios antes de avisar. */
const JANELA_MS = 1000;

export function mensagemDeBloqueios(n: number): string {
	return n === 1
		? '1 recurso externo bloqueado pela política de segurança.'
		: `${n} recursos externos bloqueados pela política de segurança.`;
}

/**
 * Ouve `securitypolicyviolation` em `alvo` e chama `avisar` com quantos chegaram
 * juntos (num intervalo de 1 s desde o primeiro). Devolve a função que para de ouvir.
 */
export function vigiarBloqueios(alvo: EventTarget, avisar: (n: number) => void): () => void {
	let contagem = 0;
	let espera: ReturnType<typeof setTimeout> | null = null;
	const aoBloquear = () => {
		contagem += 1;
		espera ??= setTimeout(() => {
			const n = contagem;
			contagem = 0;
			espera = null;
			avisar(n);
		}, JANELA_MS);
	};
	alvo.addEventListener('securitypolicyviolation', aoBloquear);
	return () => {
		alvo.removeEventListener('securitypolicyviolation', aoBloquear);
		if (espera != null) clearTimeout(espera);
	};
}
