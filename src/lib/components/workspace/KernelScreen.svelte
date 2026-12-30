<!-- Caminho relativo: src/lib/components/workspace/KernelScreen.svelte -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { TelaDoKernel } from '$lib/render/tela-do-kernel';

	type KernelScreenProps = {
		/** Verdadeiro quando o desenho aberto foi lido pelo kernel e está na tela. */
		visible: boolean;
		dark: boolean;
		onReady: (tela: TelaDoKernel) => void;
		onError: (message: string) => void;
		/** Os espaços do desenho e o mostrado; as abas ficam na faixa abaixo (spec 11, I12). */
		onSpacesChange: (espacos: string[], atual: string) => void;
	};

	let { visible, dark, onReady, onError, onSpacesChange }: KernelScreenProps = $props();

	let canvas: HTMLCanvasElement | null = $state(null);
	let tela: TelaDoKernel | null = $state(null);

	onMount(() => {
		if (canvas == null) return;

		try {
			tela = new TelaDoKernel(canvas, {
				escuro: dark,
				aoMudarEspacos: (lista, espaco) => onSpacesChange(lista, espaco)
			});
			onReady(tela);
		} catch (error) {
			onError(error instanceof Error ? error.message : String(error));
		}

		return () => tela?.destruir();
	});

	$effect(() => {
		tela?.definirFundo(dark);
	});
</script>

<div class="kernel-screen" class:kernel-screen-visible={visible}>
	<canvas bind:this={canvas} data-tela="kernel" aria-label="Desenho"></canvas>
</div>

<style>
	.kernel-screen {
		position: absolute;
		inset: 0;
		z-index: 1;
		visibility: hidden;
		pointer-events: none;
	}

	.kernel-screen-visible {
		/* Herda: dentro de uma tela escondida (aba Início), continua escondida. */
		visibility: inherit;
		pointer-events: auto;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
	}
</style>
