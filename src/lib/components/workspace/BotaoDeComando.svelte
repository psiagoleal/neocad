<!-- Caminho relativo: src/lib/components/workspace/BotaoDeComando.svelte -->
<script lang="ts">
	/**
	 * O botão de um comando, com o ícone próprio e a dica `Rótulo (COMANDO)`
	 * (spec 11, I25), comum à barra de ferramentas e à faixa de opções.
	 */
	import type { ItemDeComando } from '$lib/command-line/menus';
	import { ICONES } from './icones';

	type BotaoDeComandoProps = {
		item: ItemDeComando;
		onRunCommand: (comando: string) => void;
	};

	let { item, onRunCommand }: BotaoDeComandoProps = $props();
</script>

<button
	type="button"
	class="botao-de-comando"
	aria-label={item.rotulo}
	title={`${item.rotulo} (${item.comando})`}
	onclick={() => onRunCommand(item.comando)}
>
	<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
		{#each ICONES[item.comando] ?? [] as caminho, i (i)}
			<path d={caminho} />
		{/each}
	</svg>
</button>

<style>
	button {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 3px;
		background: none;
		color: var(--color-text-muted);
		cursor: pointer;
	}

	button:hover {
		border-color: var(--color-border-strong);
		background: var(--color-hover);
		color: var(--color-text);
	}

	button:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: -1px;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
