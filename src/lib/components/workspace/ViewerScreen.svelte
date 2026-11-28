<!-- Caminho relativo: src/lib/components/workspace/ViewerScreen.svelte -->
<script lang="ts">
	import ViewerDropzone from '$lib/components/workspace/ViewerDropzone.svelte';
	import CommandLine from '$lib/components/workspace/CommandLine.svelte';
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
		setUneditableNotice
	}: ViewerScreenProps = $props();
</script>

<section class="viewer-frame">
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
		{onKernelScreenReady}
		{onKernelScreenError}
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
	/>
</section>
