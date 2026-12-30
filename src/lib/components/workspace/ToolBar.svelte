<!-- Caminho relativo: src/lib/components/workspace/ToolBar.svelte -->
<script lang="ts">
	/**
	 * A barra de ferramentas, entre os menus e as abas de arquivo (spec 11, I24): um
	 * grupo por menu de comandos, com os botões da mesma tabela dos menus, cada um com
	 * o ícone próprio (I25), chamando o comando como o menu (I26).
	 */
	import { MENUS_DE_COMANDOS } from '$lib/command-line/menus';
	import BotaoDeComando from './BotaoDeComando.svelte';

	type ToolBarProps = {
		onRunCommand: (comando: string) => void;
	};

	let { onRunCommand }: ToolBarProps = $props();
</script>

<div class="barra-de-ferramentas">
	{#each MENUS_DE_COMANDOS as grupo (grupo.menu)}
		<div class="grupo" role="toolbar" aria-label={grupo.menu}>
			{#each grupo.itens as item (item.comando)}
				<BotaoDeComando {item} {onRunCommand} />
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
</style>
