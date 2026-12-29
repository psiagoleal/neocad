<!-- Caminho relativo: src/lib/components/workspace/ToolBar.svelte -->
<script lang="ts">
	/**
	 * A barra de ferramentas, entre os menus e as abas de arquivo (spec 11, I24): um
	 * grupo por menu de comandos, com os botões da mesma tabela dos menus, cada um com
	 * o ícone próprio (I25), chamando o comando como o menu (I26).
	 */
	import { MENUS_DE_COMANDOS } from '$lib/command-line/menus';
	import { ICONES } from './icones';

	type ToolBarProps = {
		onRunCommand: (comando: string) => void;
	};

	let { onRunCommand }: ToolBarProps = $props();
</script>

<div class="barra-de-ferramentas">
	{#each MENUS_DE_COMANDOS as grupo (grupo.menu)}
		<div class="grupo" role="toolbar" aria-label={grupo.menu}>
			{#each grupo.itens as item (item.comando)}
				<button
					type="button"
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
			{/each}
		</div>
	{/each}
</div>

<style>
	.barra-de-ferramentas {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		height: 28px;
		padding: 0 0.4rem;
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface);
	}

	.grupo {
		display: flex;
		gap: 1px;
	}

	.grupo + .grupo {
		padding-left: 0.5rem;
		border-left: 1px solid var(--color-border-strong);
	}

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
