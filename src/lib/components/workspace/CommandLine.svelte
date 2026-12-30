<!-- Caminho relativo: src/lib/components/workspace/CommandLine.svelte -->
<script lang="ts">
	/**
	 * Linha de comando própria (spec 08), flutuando sobre a parte de baixo do desenho
	 * (spec 11, I9): prompt, histórico sob demanda (I10, I11), sugestões e as teclas
	 * Enter, Espaço, Esc e setas. A lógica mora no motor
	 * (`$lib/command-line/motor`); aqui ficam só a tela e o teclado.
	 */
	import { onMount, tick } from 'svelte';
	import { CATALOGO_DA_SPEC } from '$lib/command-line/catalogo';
	import { COMANDOS } from '$lib/command-line/comandos';
	import {
		MotorDeComandos,
		mensagemNaoEditavel,
		type DocumentoDosComandos,
		type Escolha,
		type Mensagem
	} from '$lib/command-line/motor';
	import { formatarPonto } from '$lib/command-line/pontos';
	import type { CadEntityId, CadPoint } from '$lib/types/cad';

	type CommandLineProps = {
		documento: () => DocumentoDosComandos | null;
		aposEditar: () => void;
		/** `Esc` sem comando em curso também esvazia a seleção (spec 08, C7). */
		esvaziarSelecao: () => void;
		/** Ids selecionados na tela, para os comandos que trabalham sobre a seleção. */
		selecionados: () => CadEntityId[];
		/** Todas as entidades do espaço mostrado (o "<selecionar todos>"). */
		todas: () => CadEntityId[];
		/** Liga (com quem recebe o clique) ou desliga o modo de escolha da tela. */
		definirEscolha: (aoEscolher: ((escolha: Escolha) => void) | null) => void;
		/** Liga (com quem recebe o ponto) ou desliga o modo de ponto da tela. */
		definirPonto: (aoApontar: ((ponto: CadPoint) => void) | null) => void;
		/** Recebe quem escreve no histórico o aviso de entidade não editável (spec 07, V7). */
		definirAvisoNaoEditavel: (aviso: (tipo: string) => void) => void;
		/** Recebe quem começa um comando pelo nome em inglês, para os menus (spec 11, I15). */
		definirExecutor: (executar: (comando: string) => void) => void;
	};

	let {
		documento,
		aposEditar,
		esvaziarSelecao,
		selecionados,
		todas,
		definirEscolha,
		definirPonto,
		definirAvisoNaoEditavel,
		definirExecutor
	}: CommandLineProps = $props();

	/** Linhas guardadas no histórico; as mais antigas saem. */
	const LIMITE_DO_HISTORICO = 200;
	/** Quanto tempo as linhas de um comando ficam à vista depois que ele termina (I11). */
	const INSTANTES_APOS_O_COMANDO = 5000;

	/** Cada linha leva um número crescente, para saber de que comando ela é. */
	type Linha = Mensagem & { n: number };

	let historico: Linha[] = $state([]);
	let proximaLinha = 0;
	/** O histórico inteiro à vista, pelo botão da linha (I10). */
	let aberto = $state(false);
	/** Número da primeira linha do comando mais recente, ou `null` antes do primeiro. */
	let inicioDoComando: number | null = $state(null);
	/** As linhas do comando mais recente à vista (I11). */
	let comandoAVista = $state(false);
	let temporizador: ReturnType<typeof setTimeout> | undefined;
	let entradaEl: HTMLInputElement | null = $state(null);
	let texto = $state('');
	let prompt = $state('Comando:');
	let historicoEl: HTMLUListElement | null = $state(null);

	/** Textos confirmados, para as setas (o mais recente no fim). */
	const recentes: string[] = [];
	let indiceRecente = -1;

	const motor = new MotorDeComandos({
		catalogo: CATALOGO_DA_SPEC,
		comandos: COMANDOS,
		documento: () => documento(),
		aposEditar: () => aposEditar(),
		selecao: {
			ids: () => selecionados(),
			esvaziar: () => esvaziarSelecao(),
			todas: () => todas()
		},
		mensagem: (m) => acrescentar(m)
	});

	function acrescentar(m: Mensagem): void {
		historico = [...historico, { ...m, n: proximaLinha++ }].slice(-LIMITE_DO_HISTORICO);
	}

	/**
	 * Mostra as linhas do comando mais recente; enquanto ele está em curso, ficam,
	 * e alguns instantes depois de terminar, somem (I11).
	 */
	function mostrarComando(): void {
		clearTimeout(temporizador);
		if (inicioDoComando == null) return;
		comandoAVista = true;
		if (motor.emCurso == null) {
			temporizador = setTimeout(() => (comandoAVista = false), INSTANTES_APOS_O_COMANDO);
		}
	}

	function aVista(linha: Linha): boolean {
		return aberto || (comandoAVista && inicioDoComando != null && linha.n >= inicioDoComando);
	}

	const algoAVista = $derived(historico.some(aVista));

	function alternarHistorico(): void {
		aberto = !aberto;
		void rolarHistorico();
		entradaEl?.focus();
	}

	/**
	 * Depois de cada passo: o prompt novo e o modo do clique na tela. O ponto
	 * clicado entra como texto, como se tivesse sido digitado (spec 10, P1, P3); o
	 * objeto clicado vai ao comando com o ponto (T4).
	 */
	function sincronizar(): void {
		prompt = motor.prompt;
		definirPonto(null);
		definirEscolha(null);
		if (motor.querPonto) {
			definirPonto((ponto) => confirmar(formatarPonto(ponto)));
		} else if (motor.querEscolha) {
			definirEscolha((escolha) => {
				motor.escolher(escolha);
				sincronizar();
			});
		}
		mostrarComando();
		void rolarHistorico();
	}

	// O clique em entidade só do upstream, fora de comando, responde no histórico (V7);
	// fora de comando, o aviso aparece sozinho, como um comando (I11).
	onMount(() => {
		definirAvisoNaoEditavel((tipo) => {
			if (motor.emCurso == null) inicioDoComando = proximaLinha;
			acrescentar({ tipo: 'erro', texto: mensagemNaoEditavel(tipo) });
			mostrarComando();
			void rolarHistorico();
		});
		// O item de menu cancela o que está em curso e digita `_<COMANDO>`, como as
		// macros dos menus do AutoCAD (I15).
		definirExecutor((comando) => {
			if (motor.emCurso != null) {
				texto = '';
				motor.cancelar();
				sincronizar();
			}
			confirmar(`_${comando}`);
		});
		return () => clearTimeout(temporizador);
	});

	const sugestoes = $derived.by(() => {
		void prompt;
		return motor.sugerir(texto);
	});

	async function rolarHistorico(): Promise<void> {
		await tick();
		historicoEl?.scrollTo({ top: historicoEl.scrollHeight });
	}

	function confirmar(valor: string): void {
		if (valor.trim() !== '') {
			recentes.push(valor);
			if (recentes.length > LIMITE_DO_HISTORICO) recentes.shift();
		}
		indiceRecente = -1;
		texto = '';
		// Sem comando em curso, a entrada começa um comando: as linhas dele em diante.
		if (motor.emCurso == null) inicioDoComando = proximaLinha;
		motor.confirmar(valor);
		sincronizar();
	}

	function navegarRecentes(passo: -1 | 1): void {
		if (recentes.length === 0) return;
		const base = indiceRecente === -1 ? recentes.length : indiceRecente;
		const novo = Math.min(recentes.length, Math.max(0, base + passo));
		indiceRecente = novo === recentes.length ? -1 : novo;
		texto = indiceRecente === -1 ? '' : recentes[indiceRecente];
	}

	/** Onde `Enter` e `Espaço` já fazem algo próprio e não vão para a linha (C14). */
	const CONTROLES =
		'button, a[href], select, summary, [role="button"], [role="tab"], [role^="menuitem"], [role="option"]';

	/** A linha está à vista: fora dela (aba `Início`), a tecla não vem para cá (C15). */
	function linhaAVista(): boolean {
		// A tela escondida marca `aria-hidden` na hora; a visibilidade só muda ao fim da
		// transição.
		return entradaEl != null && entradaEl.closest('[aria-hidden="true"]') == null;
	}

	async function levarAoFim(): Promise<void> {
		entradaEl?.focus();
		await tick();
		entradaEl?.setSelectionRange(texto.length, texto.length);
	}

	/**
	 * As teclas dadas fora da linha (spec 08, C13–C15): `Delete` com seleção apaga como
	 * o ERASE (spec 10, E3); uma tecla de texto começa a entrada na linha; `Enter` e
	 * `Espaço` fora de um controle agem como na linha. Campo de texto, caixa de diálogo
	 * aberta, a aba `Início` e teclas com `Ctrl`, `Alt` ou `Meta` ficam de fora.
	 */
	function aoTeclarNoDocumento(evento: KeyboardEvent): void {
		const alvo = evento.target as HTMLElement | null;
		if (alvo === entradaEl) return;
		const emCampo =
			alvo?.tagName === 'INPUT' ||
			alvo?.tagName === 'TEXTAREA' ||
			alvo?.tagName === 'SELECT' ||
			alvo?.isContentEditable;
		if (evento.key === 'Delete') {
			if (emCampo || motor.emCurso != null || selecionados().length === 0) return;
			evento.preventDefault();
			confirmar('_ERASE');
			return;
		}
		if (emCampo || evento.defaultPrevented || evento.isComposing) return;
		if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
		if (!linhaAVista() || document.querySelector('[role="dialog"], dialog[open]') != null) return;

		if (evento.key === 'Enter' || evento.key === ' ') {
			if (alvo?.closest(CONTROLES)) return;
			evento.preventDefault();
			confirmar(texto);
			return;
		}
		if (evento.key.length !== 1) return;
		evento.preventDefault();
		texto += evento.key;
		void levarAoFim();
	}

	function aoTeclar(evento: KeyboardEvent): void {
		switch (evento.key) {
			case 'Enter':
			case ' ':
				// Como no AutoCAD, o Espaço confirma; na linha vazia, repete (C6).
				evento.preventDefault();
				confirmar(texto);
				break;
			case 'Escape':
				evento.preventDefault();
				texto = '';
				if (motor.emCurso == null) esvaziarSelecao();
				motor.cancelar();
				sincronizar();
				break;
			case 'ArrowUp':
				evento.preventDefault();
				navegarRecentes(-1);
				break;
			case 'ArrowDown':
				evento.preventDefault();
				navegarRecentes(1);
				break;
		}
	}
</script>

<svelte:document onkeydown={aoTeclarNoDocumento} />

<section class="linha-de-comando">
	<!-- Guarda tudo; só o que está à vista aparece (I10, I11). -->
	<ul
		id="historico-de-comandos"
		class="historico"
		class:historico-aberto={aberto}
		class:historico-vazio={!algoAVista}
		role="log"
		aria-label="Histórico de comandos"
		bind:this={historicoEl}
	>
		{#each historico as linha (linha.n)}
			<li class={`mensagem-${linha.tipo}`} class:escondida={!aVista(linha)}>{linha.texto}</li>
		{/each}
	</ul>

	<div class="entrada">
		{#if texto.trim() !== '' && sugestoes.length > 0}
			<ul class="sugestoes" role="listbox" aria-label="Sugestões">
				{#each sugestoes as comando (comando.en)}
					<li role="option" aria-selected="false">
						<button type="button" onclick={() => confirmar(comando.en)}>
							<strong>{comando.en}</strong>
							<span>{comando.ptbr}</span>
							<span class="apelidos">{comando.apelidos.join(', ')}</span>
						</button>
					</li>
				{/each}
			</ul>
		{:else}
			<ul class="sugestoes vazia" role="listbox" aria-label="Sugestões"></ul>
		{/if}

		<label>
			<span class="prompt">{prompt}</span>
			<input
				type="text"
				aria-label="Linha de comando"
				data-prompt={prompt}
				autocomplete="off"
				spellcheck="false"
				bind:value={texto}
				bind:this={entradaEl}
				onkeydown={aoTeclar}
			/>
		</label>
		<button
			class="botao-historico"
			type="button"
			aria-label="Histórico"
			title="Mostrar ou esconder o histórico"
			aria-expanded={aberto}
			aria-controls="historico-de-comandos"
			onclick={alternarHistorico}
		>
			<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
				<path d={aberto ? 'M1 3 L5 7 L9 3' : 'M1 7 L5 3 L9 7'} fill="none" stroke="currentColor" />
			</svg>
		</button>
	</div>
</section>

<style>
	/* Flutua sobre a parte de baixo do desenho, semitransparente (I9). */
	.linha-de-comando {
		position: absolute;
		left: 0.5rem;
		right: 0.5rem;
		bottom: 0.5rem;
		z-index: 4;
		max-width: 60rem;
		margin: 0 auto;
		border: 1px solid var(--color-border-strong);
		border-radius: 3px;
		background: var(--color-linha-fundo);
		backdrop-filter: blur(2px);
		color: var(--color-linha-texto);
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
		font-size: 0.85rem;
	}

	.historico {
		list-style: none;
		margin: 0;
		padding: 0.25rem 0.6rem;
		max-height: 6.2em;
		overflow-y: auto;
		border-bottom: 1px solid var(--color-border);
	}

	.historico-aberto {
		max-height: 14em;
	}

	.historico-vazio {
		display: none;
	}

	.escondida {
		display: none;
	}

	.mensagem-eco {
		color: var(--color-linha-eco);
	}

	.mensagem-erro {
		color: var(--color-linha-erro);
	}

	.entrada {
		position: relative;
		display: flex;
		align-items: center;
	}

	label {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		padding: 0.25rem 0.6rem;
	}

	.prompt {
		white-space: nowrap;
		color: var(--color-linha-forte);
	}

	input {
		flex: 1;
		min-width: 0;
		border: none;
		outline: none;
		background: transparent;
		color: inherit;
		font: inherit;
	}

	.botao-historico {
		display: grid;
		place-items: center;
		align-self: stretch;
		padding: 0 0.55rem;
		border: none;
		border-left: 1px solid var(--color-border);
		background: none;
		color: var(--color-linha-eco);
		cursor: pointer;
	}

	.botao-historico:hover,
	.botao-historico[aria-expanded='true'] {
		color: var(--color-linha-forte);
	}

	.sugestoes {
		position: absolute;
		left: 0.6rem;
		bottom: 100%;
		z-index: 2;
		list-style: none;
		margin: 0;
		padding: 0.2rem 0;
		min-width: 18rem;
		background: var(--color-menu-bg);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm, 4px);
	}

	.sugestoes.vazia {
		display: none;
	}

	.sugestoes button {
		display: flex;
		gap: 0.8rem;
		width: 100%;
		padding: 0.2rem 0.6rem;
		border: none;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.sugestoes button:hover {
		background: var(--color-hover);
	}

	.apelidos {
		margin-left: auto;
		color: var(--color-text-soft);
	}
</style>
