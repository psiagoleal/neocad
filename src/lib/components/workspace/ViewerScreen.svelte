<!-- Caminho relativo: src/lib/components/workspace/ViewerScreen.svelte -->
<script lang="ts">
	import ViewerDropzone from '$lib/components/workspace/ViewerDropzone.svelte';
	import CommandLine from '$lib/components/workspace/CommandLine.svelte';
	import StatusBar from '$lib/components/workspace/StatusBar.svelte';
	import { formatarCoordenadas } from '$lib/command-line/pontos';
	import type { DocumentoDosComandos, Escolha } from '$lib/command-line/motor';
	import type { CadEntityId, CadPoint } from '$lib/types/cad';
	import type { CadViewerDocumentState, CadViewerProgressState } from '$lib/types/cad';
	import type { TelaDoKernel } from '$lib/render/tela-do-kernel';

	type ViewerScreenProps = {
		currentDocument: CadViewerDocumentState | null;
		backgroundTheme: 'light' | 'dark';
		progress: CadViewerProgressState | null;
		isDragActive: boolean;
		isTauriRuntime: boolean;
		onDragEnter: (event: DragEvent) => void;
		onDragOver: (event: DragEvent) => void;
		onDragLeave: (event: DragEvent) => void;
		onDrop: (event: DragEvent) => void | Promise<void>;
		onViewerHostReady: (element: HTMLDivElement) => void;
		isKernelScreenVisible: boolean;
		onKernelScreenReady: (tela: TelaDoKernel) => void;
		onKernelScreenError: (message: string) => void;
		/** O documento que a linha de comando edita, ou `null`. */
		commandDocument: () => DocumentoDosComandos | null;
		onCommandEdit: () => void;
		onClearSelection: () => void;
		selectedEntities: () => CadEntityId[];
		allEntities: () => CadEntityId[];
		setChoiceMode: (onChoose: ((choice: Escolha) => void) | null) => void;
		setPointMode: (onPoint: ((point: CadPoint) => void) | null) => void;
		setUneditableNotice: (notice: (type: string) => void) => void;
		setCommandRunner: (run: (command: string) => void) => void;
	};

	let {
		currentDocument,
		backgroundTheme,
		progress,
		isDragActive,
		isTauriRuntime,
		onDragEnter,
		onDragOver,
		onDragLeave,
		onDrop,
		onViewerHostReady,
		isKernelScreenVisible,
		onKernelScreenReady,
		onKernelScreenError,
		commandDocument,
		onCommandEdit,
		onClearSelection,
		selectedEntities,
		allEntities,
		setChoiceMode,
		setPointMode,
		setUneditableNotice,
		setCommandRunner
	}: ViewerScreenProps = $props();

	let tela: TelaDoKernel | null = null;
	let espacos: string[] = $state([]);
	let espacoAtual = $state('');

	let quadro: HTMLElement | null = $state(null);
	let coordenadas = $state(formatarCoordenadas({ x: 0, y: 0 }));
	let snap = $state(true);

	function aoProntaATela(pronta: TelaDoKernel): void {
		tela = pronta;
		pronta.seguirCursor((ponto) => (coordenadas = formatarCoordenadas(ponto)));
		pronta.definirSnap(snap);
		onKernelScreenReady(pronta);
	}

	function alternarSnap(): void {
		snap = !snap;
		tela?.definirSnap(snap);
	}

	/** F3 alterna o snap, como no AutoCAD, onde estiver o foco, com o desenho à mostra (I23). */
	function aoTeclar(evento: KeyboardEvent): void {
		if (evento.key !== 'F3' || evento.ctrlKey || evento.altKey || evento.metaKey) return;
		if (quadro == null || quadro.closest('[aria-hidden="true"]') != null) return;
		if (document.querySelector('[role="dialog"], dialog[open]') != null) return;
		evento.preventDefault();
		alternarSnap();
	}
</script>

<svelte:window onkeydown={aoTeclar} />

<section class="viewer-frame" bind:this={quadro}>
	<div class="drawing-area">
		<ViewerDropzone
			{currentDocument}
			{isDragActive}
			{isTauriRuntime}
			{onDragEnter}
			{onDragOver}
			{onDragLeave}
			{onDrop}
			onHostReady={onViewerHostReady}
			{isKernelScreenVisible}
			isDark={backgroundTheme === 'dark'}
			onKernelScreenReady={aoProntaATela}
			{onKernelScreenError}
			onKernelSpacesChange={(lista, atual) => {
				espacos = lista;
				espacoAtual = atual;
			}}
		/>

		{#if progress}
			<div class="viewer-progress" role="status" aria-label="Carregamento">
				<strong>{progress.percentage.toFixed(0)}%</strong>
				<span>{progress.stage}{progress.subStage ? ` / ${progress.subStage}` : ''}</span>
			</div>
		{/if}
		<CommandLine
			documento={commandDocument}
			aposEditar={onCommandEdit}
			esvaziarSelecao={onClearSelection}
			selecionados={selectedEntities}
			todas={allEntities}
			definirEscolha={setChoiceMode}
			definirPonto={setPointMode}
			definirAvisoNaoEditavel={setUneditableNotice}
			definirExecutor={setCommandRunner}
		/>
	</div>

	<!-- Abaixo do desenho, como no AutoCAD: as abas de espaço (I12) e a barra de status (I21). -->
	<div class="space-strip">
		{#if isKernelScreenVisible && espacos.length > 0}
			<div class="space-tabs" role="tablist" aria-label="Espaços do desenho">
				{#each espacos as espaco (espaco)}
					<button
						type="button"
						role="tab"
						aria-selected={espaco === espacoAtual}
						onclick={() => tela?.mostrarEspaco(espaco)}
					>
						{espaco}
					</button>
				{/each}
			</div>
		{/if}
		{#if isKernelScreenVisible}
			<StatusBar {coordenadas} {snap} onToggleSnap={alternarSnap} />
		{/if}
	</div>
</section>

<style>
	.drawing-area {
		/* A linha de comando e o progresso flutuam aqui dentro (spec 11, I8, I9). */
		position: relative;
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
	}

	.space-strip {
		display: flex;
		flex: 0 0 auto;
		align-items: stretch;
		height: 24px;
		padding: 0 0.4rem;
		border-top: 1px solid var(--color-border);
		background: var(--color-surface-muted);
	}

	.space-tabs {
		display: flex;
		gap: 1px;
		min-width: 0;
		overflow-x: auto;
	}

	.space-tabs button {
		padding: 0 0.7rem;
		border: none;
		border-top: 2px solid transparent;
		background: none;
		color: var(--color-text-soft);
		font: inherit;
		font-size: 0.78rem;
		white-space: nowrap;
		cursor: pointer;
	}

	.space-tabs button:hover {
		color: var(--color-text);
	}

	.space-tabs button[aria-selected='true'] {
		border-top-color: var(--color-accent);
		background: var(--color-surface-strong);
		color: var(--color-text);
	}
</style>
