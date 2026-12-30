<!-- Caminho relativo: src/lib/components/workspace/StatusBar.svelte -->
<script lang="ts">
	/**
	 * A barra de status, à direita das abas de espaço (spec 11, I21): as coordenadas
	 * do cursor (I22) e a alternância `Snap ao objeto` (I23). Grade, ortogonal e polar
	 * entram quando existirem.
	 */
	type StatusBarProps = {
		coordenadas: string;
		snap: boolean;
		onToggleSnap: () => void;
	};

	let { coordenadas, snap, onToggleSnap }: StatusBarProps = $props();
</script>

<div class="status-bar" role="toolbar" aria-label="Barra de status">
	<span class="coordenadas" role="status" aria-label="Coordenadas do cursor">{coordenadas}</span>
	<button
		type="button"
		class="alternancia"
		aria-pressed={snap}
		title="Snap ao objeto (F3)"
		onclick={onToggleSnap}
	>
		Snap ao objeto
	</button>
</div>

<style>
	.status-bar {
		display: flex;
		align-items: stretch;
		gap: 0.25rem;
		margin-left: auto;
		font-size: 0.78rem;
	}

	.coordenadas {
		display: flex;
		align-items: center;
		min-width: 13rem;
		padding: 0 0.6rem;
		color: var(--color-text-muted);
		font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.alternancia {
		padding: 0 0.6rem;
		border: none;
		border-top: 2px solid transparent;
		background: none;
		color: var(--color-text-soft);
		font: inherit;
		white-space: nowrap;
		cursor: pointer;
	}

	.alternancia:hover {
		color: var(--color-text);
	}

	.alternancia[aria-pressed='true'] {
		border-top-color: var(--color-accent);
		background: var(--color-surface-strong);
		color: var(--color-text);
	}
</style>
