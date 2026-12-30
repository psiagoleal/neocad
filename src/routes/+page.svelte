<!-- Caminho relativo: src/routes/+page.svelte -->
<script lang="ts">
	import { onMount } from 'svelte';
	import AboutScreen from '$lib/components/workspace/AboutScreen.svelte';
	import ToolBar from '$lib/components/workspace/ToolBar.svelte';
	import { mensagemDeBloqueios, vigiarBloqueios } from '$lib/services/bloqueios-csp';
	import { marcarAbertura } from '$lib/services/tempos-de-abertura';
	import Ribbon from '$lib/components/workspace/Ribbon.svelte';
	import AppTopMenu from '$lib/components/workspace/AppTopMenu.svelte';
	import FileTabs from '$lib/components/workspace/FileTabs.svelte';
	import HelpCommandsDialog from '$lib/components/workspace/HelpCommandsDialog.svelte';
	import HomeScreen from '$lib/components/workspace/HomeScreen.svelte';
	import MessagesDock from '$lib/components/workspace/MessagesDock.svelte';
	import ViewerScreen from '$lib/components/workspace/ViewerScreen.svelte';
	import type { WorkspaceView } from '$lib/components/workspace/types';
	import { appMetadata, nextMilestones, primaryStack, supportedTargets } from '$lib/config/app';
	import {
		chooseCadSavePath,
		createCadDocumentPayloadFromFile,
		getCadRuntimeLabel,
		readCadDocumentFromPath,
		selectCadDocument,
		toDxfFileName,
		writeCadDocument
	} from '$lib/services/cad-file';
	import { listCadCommandCatalog } from '$lib/services/cad-commands';
	import { CadDocument } from '$lib/services/cad-document';
	import {
		gravarDisposicao,
		gravarModoDecimal,
		gravarTema,
		lerDisposicao,
		lerModoDecimal,
		lerTema,
		type Disposicao,
		type Tema
	} from '$lib/services/preferencias';
	import { SessaoDeDesenhos } from '$lib/services/desenhos';
	import { definirModoDecimal } from '$lib/command-line/pontos';
	import type { TelaDoKernel } from '$lib/render/tela-do-kernel';
	import {
		clearRecentDocuments as clearStoredRecentDocuments,
		listRecentDocuments,
		registerRecentDocument
	} from '$lib/services/recent-documents';
	import type {
		CadCommandCatalogItem,
		CadDocumentPayload,
		CadDxfOpenReport,
		CadHistoryState,
		CadLoadReport,
		CadRecentDocument,
		CadViewerDocumentState,
		CadViewerMessage,
		CadViewerProgressState
	} from '$lib/types/cad';
	import { NeoCadViewer } from '$lib/viewer/neocad-viewer';

	const runtimeLabel = getCadRuntimeLabel();
	const isTauriRuntime = runtimeLabel === 'Tauri';

	let viewerHost: HTMLDivElement | null = $state(null);
	let viewerController: NeoCadViewer | null = $state(null);
	// Abre na área de desenho, como o AutoCAD (spec 11, I1).
	let activeWorkspace: WorkspaceView = $state('viewer');
	/** Desenhos novos da sessão e a marca de alterado (spec 11, I4). */
	const desenhos = new SessaoDeDesenhos();
	let hasVisitedViewerWorkspace = $state(false);
	let currentDocument: CadViewerDocumentState | null = $state(null);
	let recentDocuments: CadRecentDocument[] = $state([]);
	let progress: CadViewerProgressState | null = $state(null);
	let notifications: CadViewerMessage[] = $state([]);
	/** Tema da interface e do desenho (spec 11, I17–I19); lido do gravado ao montar. */
	let tema: Tema = $state('escuro');

	$effect(() => {
		document.documentElement.dataset.tema = tema;
		viewerController?.definirFundo(tema === 'escuro');
	});
	let isOpening = $state(false);
	let isViewerReady = $state(false);
	let isDragActive = $state(false);
	let isMessagesVisible = $state(false);
	let unreadMessages = $state(0);
	let notificationSequence = 0;
	let isCommandsHelpOpen = $state(false);
	let commandCatalog: CadCommandCatalogItem[] = $state([]);

	/** Documento do kernel próprio. Convive com o upstream durante a transição. */
	let kernelDocument: CadDocument | null = $state(null);
	let isSaving = $state(false);

	/** Tela desenhada pelo kernel (ADR 0008); criada pelo componente da área de desenho. */
	let telaDoKernel: TelaDoKernel | null = null;
	/** O aviso de entidade não editável, que a linha de comando entrega (V7). */
	let uneditableNotice: ((type: string) => void) | null = null;
	/** Verdadeiro quando o desenho aberto foi lido pelo kernel e está na tela própria. */
	let isKernelScreenVisible = $state(false);

	/**
	 * Último retrato carregado no kernel.
	 *
	 * Guardado porque é dele que sai o aviso de perda ao salvar: enquanto a
	 * abertura passar pelo upstream, é a extração que sabe quantas entidades não
	 * couberam no modelo. O MT-K2-12 troca essa fonte pela leitura nativa.
	 */
	let lastLoadReport: CadLoadReport | null = $state(null);

	/**
	 * Verdadeiro quando o kernel leu o arquivo por conta própria.
	 *
	 * Impede que a ativação do documento pelo upstream sobrescreva, com o
	 * retrato extraído dele, o documento que a leitura nativa já montou — o
	 * retrato sabe menos, e trocar um pelo outro seria regredir.
	 */
	let kernelReadNatively = $state(false);
	const emptyHistory: CadHistoryState = {
		canUndo: false,
		canRedo: false,
		undoLabel: null,
		redoLabel: null,
		undoDepth: 0,
		redoDepth: 0
	};
	let history: CadHistoryState = $state(emptyHistory);

	/**
	 * Relê o estado da pilha após qualquer ação que possa tê-lo mudado.
	 *
	 * O kernel é a fonte de verdade; guardar uma cópia derivada aqui e mantê-la
	 * sincronizada à mão seria a forma mais fácil de o menu passar a mentir.
	 */
	function refreshHistory(): void {
		history = kernelDocument?.getHistory() ?? emptyHistory;
	}

	/**
	 * Carrega no kernel o desenho que o upstream acabou de abrir.
	 *
	 * O upstream continua sendo quem lê o arquivo e quem desenha (K5 e K6 ainda
	 * não chegaram); o kernel passa a ser a fonte de verdade sobre o que existe
	 * no desenho.
	 */
	async function loadIntoKernel(): Promise<void> {
		if (viewerController == null || kernelReadNatively) {
			return;
		}

		const snapshot = viewerController.extractDocumentSnapshot();

		if (snapshot == null) {
			return;
		}

		try {
			kernelDocument ??= await CadDocument.create();
			const report = kernelDocument.load(snapshot);
			lastLoadReport = report;
			refreshHistory();

			pushNotification(
				'info',
				`Kernel: ${report.entityCount} entidade(s) em ${report.layerCount} camada(s).` +
					(report.unsupportedCount > 0
						? ` ${report.unsupportedCount} entidade(s) ainda não suportada(s) pelo kernel.`
						: '')
			);
		} catch (error) {
			pushNotification(
				'warning',
				error instanceof Error
					? `Kernel não pôde carregar o desenho: ${error.message}`
					: 'Kernel não pôde carregar o desenho.'
			);
		}
	}

	/**
	 * Descreve, em uma frase, o que uma gravação descartaria.
	 *
	 * `null` quando nada se perde. A frase existe para a perda **aparecer antes
	 * de acontecer**: salvar por cima de um original sem dizer que a cota e a
	 * prancha não vão junto é destruir trabalho alheio em silêncio, e o ADR 0005
	 * proíbe.
	 */
	function describeSaveLoss(): string | null {
		const partes: string[] = [];
		const naoModeladas = lastLoadReport?.unsupportedCount ?? 0;

		if (naoModeladas > 0) {
			partes.push(`${naoModeladas} entidade(s) que o kernel ainda não representa`);
		}

		try {
			const perda = kernelDocument?.getSaveLoss();

			if (perda != null && !perda.isLossless) {
				if (perda.paperSpaceCount > 0) {
					const abas = perda.paperSpace.map((layout) => layout.name).join(', ');
					partes.push(`${perda.paperSpaceCount} entidade(s) em espaço-papel (${abas})`);
				}

				if (perda.xrefCount > 0) {
					partes.push(`${perda.xrefCount} referência(s) externa(s)`);
				}
			}
		} catch (error) {
			// Consultar a perda não pode impedir de salvar; o que não pode é
			// salvar fingindo que não há perda.
			pushNotification(
				'warning',
				error instanceof Error
					? `Não foi possível apurar o que se perde ao salvar: ${error.message}`
					: 'Não foi possível apurar o que se perde ao salvar.'
			);
		}

		return partes.length > 0 ? partes.join('; ') : null;
	}

	/**
	 * Confirma a gravação quando ela sobrescreve um arquivo existente e há perda.
	 *
	 * Só pergunta no caminho que de fato destrói: no navegador a gravação é um
	 * download, que não sobrescreve nada.
	 */
	async function confirmLossyOverwrite(perda: string, fileName: string): Promise<boolean> {
		const mensagem =
			`Salvar sobre ${fileName} descarta: ${perda}.\n\n` +
			'O kernel grava apenas o que representa. Deseja continuar?';

		if (!isTauriRuntime) {
			return true;
		}

		const { confirm } = await import('@tauri-apps/plugin-dialog');

		return confirm(mensagem, { title: 'Salvar com perda', kind: 'warning' });
	}

	/** Grava o desenho do kernel, escolhendo o destino quando necessário. */
	async function saveDrawing(escolherDestino: boolean): Promise<void> {
		if (kernelDocument == null || currentDocument == null || isSaving) {
			return;
		}

		isSaving = true;

		try {
			const fileName = toDxfFileName(currentDocument.fileName);
			const sobrescreveOriginal =
				!escolherDestino && isTauriRuntime && currentDocument.path != null;
			const perda = describeSaveLoss();

			if (sobrescreveOriginal && perda != null) {
				const seguir = await confirmLossyOverwrite(perda, fileName);

				if (!seguir) {
					pushNotification('info', 'Gravação cancelada.');
					return;
				}
			}

			let destino = sobrescreveOriginal ? currentDocument.path : undefined;

			if (!sobrescreveOriginal && isTauriRuntime) {
				const escolhido = await chooseCadSavePath(fileName);

				if (escolhido == null) {
					pushNotification('info', 'Gravação cancelada.');
					return;
				}

				destino = escolhido;
			}

			await writeCadDocument(kernelDocument.toDxf(), fileName, destino);
			desenhos.marcarGravado();

			pushNotification(
				perda == null ? 'success' : 'warning',
				perda == null
					? `Desenho gravado em ${destino ?? fileName}.`
					: `Desenho gravado em ${destino ?? fileName}. Ficou de fora: ${perda}.`
			);
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error ? `Falha ao salvar: ${error.message}` : 'Falha ao salvar o desenho.'
			);
		} finally {
			isSaving = false;
		}
	}

	async function saveDrawingAction(): Promise<void> {
		await saveDrawing(false);
	}

	async function saveDrawingAsAction(): Promise<void> {
		await saveDrawing(true);
	}

	async function undoAction(): Promise<void> {
		try {
			if (kernelDocument?.undo() !== true) {
				return;
			}

			desenhos.marcarAlterado();
			refreshHistory();
			telaDoKernel?.atualizar();
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error ? error.message : 'Falha ao desfazer a última ação.'
			);
		}
	}

	async function redoAction(): Promise<void> {
		try {
			if (kernelDocument?.redo() !== true) {
				return;
			}

			desenhos.marcarAlterado();
			refreshHistory();
			telaDoKernel?.atualizar();
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error ? error.message : 'Falha ao refazer a última ação.'
			);
		}
	}

	function pushNotification(kind: CadViewerMessage['kind'], text: string): void {
		notifications = [
			{
				id: `notification-${++notificationSequence}`,
				kind,
				text
			},
			...notifications
		].slice(0, 5);

		if (!isMessagesVisible) {
			unreadMessages += 1;
		}
	}

	function openMessagesDock(): void {
		isMessagesVisible = true;
		unreadMessages = 0;
	}

	function closeMessagesDock(): void {
		isMessagesVisible = false;
	}

	function toggleMessagesDock(): void {
		if (isMessagesVisible) {
			closeMessagesDock();
			return;
		}

		openMessagesDock();
	}

	function showHomeWorkspace(): void {
		activeWorkspace = 'home';
	}

	function showAboutWorkspace(): void {
		activeWorkspace = 'about';
	}

	/** Quem começa um comando na linha de comando; chega quando ela monta. */
	let runCommand: ((command: string) => void) | null = null;

	/** Item de `Desenhar` ou `Modificar`: leva à aba do desenho e começa o comando (I15). */
	function runMenuCommand(command: string): void {
		if (currentDocument == null) return;
		showViewerWorkspace(true);
		runCommand?.(command);
	}

	function showViewerWorkspace(force = false): void {
		if (force || hasVisitedViewerWorkspace || currentDocument != null) {
			activeWorkspace = 'viewer';
			return;
		}

		pushNotification('info', 'Abra um desenho CAD para entrar no workspace principal do canvas.');
	}

	function handleViewerHostReady(element: HTMLDivElement): void {
		viewerHost = element;
	}

	async function refreshRecentDocuments(): Promise<void> {
		try {
			recentDocuments = await listRecentDocuments();
		} catch (error) {
			recentDocuments = [];
			pushNotification(
				'warning',
				error instanceof Error
					? error.message
					: 'Não foi possível carregar a lista de desenhos recentes.'
			);
		}
	}

	async function rememberDocument(state: CadViewerDocumentState): Promise<void> {
		try {
			recentDocuments = await registerRecentDocument({
				fileName: state.fileName,
				path: state.path,
				source: state.source ?? 'browser',
				openedAt: new Date().toISOString()
			});
		} catch (error) {
			pushNotification(
				'warning',
				error instanceof Error
					? error.message
					: 'Não foi possível persistir o histórico de desenhos recentes.'
			);
		}
	}

	async function clearRecentDocumentsList(): Promise<void> {
		try {
			await clearStoredRecentDocuments();
			recentDocuments = [];
			pushNotification('info', 'Lista de desenhos recentes limpa.');
		} catch (error) {
			pushNotification(
				'warning',
				error instanceof Error
					? error.message
					: 'Não foi possível limpar a lista de desenhos recentes.'
			);
		}
	}

	function clearProgress(): void {
		progress = null;
	}

	function preventFileDropDefaults(event: DragEvent): void {
		event.preventDefault();
		event.stopPropagation();
	}

	function handleViewerDragEnter(event: DragEvent): void {
		preventFileDropDefaults(event);
		isDragActive = true;
	}

	function handleViewerDragOver(event: DragEvent): void {
		preventFileDropDefaults(event);
	}

	function handleViewerDragLeave(event: DragEvent): void {
		preventFileDropDefaults(event);
		if (event.currentTarget === event.target) {
			isDragActive = false;
		}
	}

	/** Indica se o arquivo é DXF, único formato que a leitura nativa cobre. */
	function isDxfPayload(fileName: string): boolean {
		return fileName.toLowerCase().endsWith('.dxf');
	}

	/**
	 * Lê o DXF com o kernel, antes e independentemente do upstream.
	 *
	 * Devolve `null` quando a leitura falhou — e aí o caminho antigo, pelo
	 * retrato do upstream, continua valendo.
	 */
	async function readDxfWithKernel(payload: CadDocumentPayload): Promise<CadDxfOpenReport | null> {
		try {
			kernelDocument ??= await CadDocument.create();
			marcarAbertura('kernel-criado');
			const report = kernelDocument.openDxf(payload.content);
			marcarAbertura('dxf-lido');

			kernelReadNatively = true;
			desenhos.marcarAberto();
			// O arquivo já é o desenho da aba: salvar não pode sair com o nome do anterior.
			currentDocument = {
				fileName: payload.fileName,
				docTitle: payload.fileName,
				mode: 'write',
				source: payload.source,
				path: payload.path
			};
			// O aviso de perda passa a ter fonte única: o próprio kernel.
			lastLoadReport = null;
			refreshHistory();

			pushNotification(
				report.loss.isLossless ? 'info' : 'warning',
				`Kernel: ${report.entityCount} entidade(s) em ${report.layerCount} camada(s)` +
					(report.blockCount > 0 ? `, ${report.blockCount} bloco(s)` : '') +
					`. ${report.summary}.`
			);

			for (const erro of report.errors) {
				pushNotification('warning', `Leitura DXF: ${erro}.`);
			}

			showKernelScreen(kernelDocument);

			return report;
		} catch (error) {
			kernelReadNatively = false;
			pushNotification(
				'warning',
				error instanceof Error
					? `Kernel não pôde ler o DXF: ${error.message}`
					: 'Kernel não pôde ler o DXF.'
			);

			return null;
		}
	}

	/**
	 * Mostra o desenho do kernel na tela própria, sem esperar o upstream.
	 *
	 * Se a tela não puder ser preparada, o upstream continua desenhando: o
	 * desenho não deixa de aparecer por causa dela.
	 */
	function showKernelScreen(documento: CadDocument): void {
		if (telaDoKernel == null) {
			return;
		}

		try {
			telaDoKernel.mostrar(documento);
			isKernelScreenVisible = true;
			hasVisitedViewerWorkspace = true;
			activeWorkspace = 'viewer';
		} catch (error) {
			isKernelScreenVisible = false;
			pushNotification(
				'warning',
				error instanceof Error
					? `A tela própria não pôde mostrar o desenho: ${error.message}`
					: 'A tela própria não pôde mostrar o desenho.'
			);
		}
	}

	/**
	 * Pergunta antes de trocar o desenho da aba quando ele foi alterado (spec 11,
	 * I4). Recusar mantém o desenho como está.
	 */
	async function confirmDiscardChanges(): Promise<boolean> {
		if (!desenhos.precisaConfirmar()) {
			return true;
		}

		const titulo = currentDocument?.docTitle ?? 'o desenho atual';
		const mensagem = `As alterações em ${titulo} não foram salvas e serão descartadas. Continuar?`;

		if (!isTauriRuntime) {
			return window.confirm(mensagem);
		}

		const { confirm } = await import('@tauri-apps/plugin-dialog');

		return confirm(mensagem, { title: 'Descartar alterações', kind: 'warning' });
	}

	/** Conta as trocas do desenho da aba, para uma criação atrasada não sobrescrever outra. */
	let trocasDeDesenho = 0;

	/** Um desenho novo e vazio na aba, `DesenhoN`, no espaço-modelo (spec 11, I1 e I4). */
	async function startNewDrawing(): Promise<void> {
		const troca = ++trocasDeDesenho;

		try {
			const documento = await CadDocument.create();

			// Um arquivo aberto enquanto o kernel carregava ganha a aba.
			if (troca !== trocasDeDesenho) {
				return;
			}

			const nome = desenhos.criar();

			kernelDocument = documento;
			kernelReadNatively = true;
			lastLoadReport = null;
			currentDocument = {
				fileName: `${nome}.dxf`,
				docTitle: nome,
				mode: 'write',
				source: isTauriRuntime ? 'tauri' : 'browser'
			};
			refreshHistory();
			isKernelScreenVisible = false;
			telaDoKernel?.sobrepor(null);
			viewerController?.seguirVistaDoKernel(null);
			showKernelScreen(documento);
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error
					? `Não foi possível criar o desenho novo: ${error.message}`
					: 'Não foi possível criar o desenho novo.'
			);
		}
	}

	async function newDrawingAction(): Promise<void> {
		if (await confirmDiscardChanges()) {
			await startNewDrawing();
		}
	}

	function handleKernelScreenReady(tela: TelaDoKernel): void {
		telaDoKernel = tela;
		if (kernelDocument == null && currentDocument == null) {
			void startNewDrawing();
		}
		// Spec 07, V6: o que a tela não exibe vai para a área de mensagens.
		tela.avisarCom((mensagem) => pushNotification('warning', mensagem));
		// Spec 07, V7: o upstream diz o que ele desenha sob o clique.
		tela.consultarNaoModelado(
			(ponto, raioPx) => viewerController?.tipoNaoModeladoSob(ponto, raioPx) ?? null
		);
		tela.aoNaoEditavel(uneditableNotice);
	}

	/** Depois de cada edição pela linha de comando: o menu e a tela releem o kernel. */
	function afterCommandEdit(): void {
		desenhos.marcarAlterado();
		refreshHistory();
		telaDoKernel?.atualizar();
	}

	function handleKernelScreenError(message: string): void {
		pushNotification('warning', `Tela própria indisponível: ${message}`);
	}

	/**
	 * Adota o documento que só o kernel conseguiu ler.
	 *
	 * O upstream falhou em desenhar, mas o desenho **existe**: as contagens são
	 * reais e `Salvar` funciona. Deixar a aplicação no estado "nada aberto"
	 * descartaria um documento que o kernel tem em mãos.
	 */
	function adoptKernelOnlyDocument(payload: CadDocumentPayload): void {
		const state: CadViewerDocumentState = {
			fileName: payload.fileName,
			docTitle: payload.fileName,
			mode: 'write',
			source: payload.source,
			path: payload.path
		};

		currentDocument = state;
		desenhos.marcarAberto();
		hasVisitedViewerWorkspace = true;
		activeWorkspace = 'viewer';
		clearProgress();
		void rememberDocument(state);
	}

	/** Tipos que a tela própria desenha; vazio se o kernel não os informar. */
	function screenEntityTypes(): string[] {
		try {
			return kernelDocument?.getScreenEntityTypes() ?? [];
		} catch {
			return [];
		}
	}

	async function openCadPayload(payload: CadDocumentPayload): Promise<void> {
		if (viewerController == null) {
			throw new Error('Viewer CAD ainda não foi inicializado.');
		}

		trocasDeDesenho += 1;

		kernelReadNatively = false;
		isKernelScreenVisible = false;
		telaDoKernel?.sobrepor(null);
		viewerController.seguirVistaDoKernel(null);

		// A leitura nativa acontece **antes** do upstream e não depende dele: é o
		// que faz um arquivo que o parser de terceiro não abre continuar sendo um
		// documento aqui.
		const kernelReport = isDxfPayload(payload.fileName) ? await readDxfWithKernel(payload) : null;
		marcarAbertura('kernel-leu');

		// O que a tela própria já desenha, o upstream não desenha de novo (MT-KV-13a).
		viewerController.definirTiposDoKernel(
			kernelReport != null && isKernelScreenVisible ? screenEntityTypes() : []
		);
		const isSuccess = await viewerController.openDocument(payload, 'write');
		marcarAbertura('upstream-aberto');

		if (isSuccess) {
			if (kernelReport != null && isKernelScreenVisible) {
				const upstream = viewerController;
				telaDoKernel?.sobrepor((vista) => upstream.seguirVistaDoKernel(vista));
			}
			return;
		}

		if (kernelReport == null) {
			pushNotification('error', `Falha ao carregar ${payload.fileName}.`);
			return;
		}

		adoptKernelOnlyDocument(payload);
		pushNotification(
			'warning',
			`O desenho foi lido pelo kernel, mas o renderizador não conseguiu exibi-lo. ` +
				`As camadas, as contagens e o comando Salvar funcionam; o traçado na tela ` +
				`depende do renderizador próprio, que ainda não chegou.`
		);
	}

	async function openCadDrawing(): Promise<void> {
		if (viewerController == null || isOpening || !(await confirmDiscardChanges())) {
			return;
		}

		isOpening = true;
		progress = {
			percentage: 0,
			stage: 'AWAITING_SELECTION'
		};

		try {
			marcarAbertura('escolha');
			const payload = await selectCadDocument();
			marcarAbertura('arquivo-lido');

			if (payload == null) {
				pushNotification('info', 'A abertura do desenho foi cancelada.');
				clearProgress();
				return;
			}

			await openCadPayload(payload);
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error ? error.message : 'Falha inesperada ao abrir o desenho CAD.'
			);
		} finally {
			isOpening = false;
		}
	}

	async function openRecentDrawing(recentDocument: CadRecentDocument): Promise<void> {
		if (!isTauriRuntime) {
			pushNotification(
				'info',
				'Reabertura de recentes por caminho completo está disponível apenas no runtime Tauri.'
			);
			return;
		}

		if (recentDocument.path == null) {
			pushNotification(
				'warning',
				'Este item recente não possui caminho persistido para reabertura.'
			);
			return;
		}

		if (!(await confirmDiscardChanges())) {
			return;
		}

		try {
			isOpening = true;
			progress = {
				percentage: 0,
				stage: 'OPENING_RECENT'
			};

			await openCadPayload(await readCadDocumentFromPath(recentDocument.path));
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error ? error.message : 'Falha ao reabrir o documento recente selecionado.'
			);
		} finally {
			isOpening = false;
		}
	}

	async function handleFileDrop(event: DragEvent): Promise<void> {
		preventFileDropDefaults(event);
		isDragActive = false;

		if (viewerController == null || isOpening) {
			return;
		}

		const file = event.dataTransfer?.files?.[0];

		if (file == null) {
			pushNotification('warning', 'Nenhum arquivo foi detectado no drop.');
			return;
		}

		if (!(await confirmDiscardChanges())) {
			return;
		}

		try {
			isOpening = true;
			progress = {
				percentage: 0,
				stage: 'READING_DROPPED_FILE'
			};

			const source = isTauriRuntime ? 'tauri' : 'browser';
			marcarAbertura('escolha');
			const payload = await createCadDocumentPayloadFromFile(file, source);
			marcarAbertura('arquivo-lido');
			await openCadPayload(payload);
			pushNotification('info', `Arquivo recebido por arrastar e soltar: ${payload.fileName}`);
		} catch (error) {
			pushNotification(
				'error',
				error instanceof Error
					? error.message
					: 'Falha inesperada ao processar o arquivo arrastado.'
			);
		} finally {
			isOpening = false;
		}
	}

	function fitDrawingToView(): void {
		if (isKernelScreenVisible) {
			telaDoKernel?.enquadrar();
		} else {
			viewerController?.zoomToFit();
		}
		pushNotification('info', 'Ajuste de visualização aplicado ao desenho.');
	}

	/** Modo de vírgula decimal (spec 10, D10); lido do que ficou gravado ao montar. */
	let decimalVirgula = $state(false);

	function toggleDecimalMode(): void {
		decimalVirgula = !decimalVirgula;
		const modo = decimalVirgula ? 'virgula' : 'ponto';
		definirModoDecimal(modo);
		gravarModoDecimal(modo);
	}

	/** A disposição: a clássica ou a faixa de opções (spec 11, I27); lida ao montar. */
	let disposicao: Disposicao = $state('classica');

	function toggleRibbon(): void {
		disposicao = disposicao === 'faixa' ? 'classica' : 'faixa';
		gravarDisposicao(disposicao);
	}

	function toggleTheme(): void {
		tema = tema === 'escuro' ? 'claro' : 'escuro';
		gravarTema(tema);
	}

	function showCommandsHelp(): void {
		commandCatalog = listCadCommandCatalog();
		isCommandsHelpOpen = true;
	}

	function closeCommandsHelp(): void {
		isCommandsHelpOpen = false;
	}

	onMount(() => {
		void refreshRecentDocuments();
		const modoDecimal = lerModoDecimal();
		definirModoDecimal(modoDecimal);
		decimalVirgula = modoDecimal === 'virgula';
		tema = lerTema();
		disposicao = lerDisposicao();
		// O que a CSP bloquear vira aviso, com a contagem (spec 09, S6b).
		const pararDeVigiar = vigiarBloqueios(document, (n) =>
			pushNotification('warning', mensagemDeBloqueios(n))
		);

		// Só no build dos testes (spec 07); sem a variável, o import some do pacote.
		if (import.meta.env.VITE_NEOCAD_SONDA === '1') {
			void import('$lib/services/sonda').then(({ criarSonda }) => {
				(window as unknown as { __neocadSonda?: unknown }).__neocadSonda = criarSonda({
					documento: () => kernelDocument,
					aposEditar: () => {
						refreshHistory();
						telaDoKernel?.atualizar();
					}
				});
			});
		}

		let controller: NeoCadViewer | null = null;
		let isDisposed = false;

		queueMicrotask(() => {
			if (isDisposed) {
				return;
			}

			if (viewerHost == null) {
				pushNotification('error', 'O container principal do viewer não foi inicializado.');
				return;
			}

			controller = new NeoCadViewer({
				onOpenRequested: openCadDrawing,
				onProgress: (value) => {
					progress = value;
				},
				onMessage: ({ kind, text }) => {
					pushNotification(kind, text);
				},
				onDocumentActivated: (state) => {
					currentDocument = state;
					desenhos.marcarAberto();
					hasVisitedViewerWorkspace = true;
					activeWorkspace = 'viewer';
					clearProgress();
					void rememberDocument(state);
					pushNotification('success', `Desenho carregado com sucesso: ${state.docTitle}`);
					void loadIntoKernel();
				}
			});

			viewerController = controller;

			void controller
				.mount(viewerHost)
				.then(() => {
					isViewerReady = true;
					pushNotification('success', 'Viewer CAD inicializado e pronto para abrir desenhos.');
				})
				.catch((error) => {
					pushNotification(
						'error',
						error instanceof Error
							? error.message
							: 'Falha ao inicializar a integração com o viewer CAD.'
					);
				});
		});

		return () => {
			pararDeVigiar();
			isDisposed = true;
			isViewerReady = false;
			currentDocument = null;
			progress = null;
			viewerController = null;
			kernelDocument = null;
			history = emptyHistory;

			if (controller != null) {
				void controller.destroy();
			}
		};
	});
</script>

<svelte:head>
	<title>{appMetadata.name} — Workspace desktop</title>
	<meta
		name="description"
		content="NeoCAD em fluxo desktop com tela inicial compacta, canvas principal priorizado e informações complementares em uma tela dedicada."
	/>
</svelte:head>

<section class="app-shell">
	<AppTopMenu
		appName={appMetadata.name}
		currentDocumentTitle={currentDocument?.docTitle ?? null}
		{activeWorkspace}
		{unreadMessages}
		{isOpening}
		{recentDocuments}
		{history}
		onUndo={undoAction}
		onRedo={redoAction}
		onGoHome={showHomeWorkspace}
		onGoViewer={() => showViewerWorkspace(true)}
		onGoAbout={showAboutWorkspace}
		onNewDrawing={newDrawingAction}
		onOpenDrawing={openCadDrawing}
		onSaveDrawing={saveDrawingAction}
		onSaveDrawingAs={saveDrawingAsAction}
		canSaveDrawing={kernelDocument != null && currentDocument != null}
		{isSaving}
		onOpenRecent={openRecentDrawing}
		onClearRecents={clearRecentDocumentsList}
		onFitView={fitDrawingToView}
		temaClaro={tema === 'claro'}
		onToggleTheme={toggleTheme}
		faixa={disposicao === 'faixa'}
		onToggleRibbon={toggleRibbon}
		{decimalVirgula}
		onToggleDecimal={toggleDecimalMode}
		onToggleMessages={toggleMessagesDock}
		onShowCommands={showCommandsHelp}
		onRunCommand={runMenuCommand}
	/>

	{#if disposicao === 'faixa'}
		<Ribbon
			onRunCommand={runMenuCommand}
			onFitView={fitDrawingToView}
			temaClaro={tema === 'claro'}
			onToggleTheme={toggleTheme}
			{decimalVirgula}
			onToggleDecimal={toggleDecimalMode}
		/>
	{:else}
		<ToolBar onRunCommand={runMenuCommand} />
	{/if}

	<FileTabs
		drawingTitle={currentDocument?.docTitle ?? null}
		active={activeWorkspace === 'home' ? 'home' : activeWorkspace === 'viewer' ? 'drawing' : null}
		onShowHome={showHomeWorkspace}
		onShowDrawing={() => showViewerWorkspace(true)}
	/>

	<div class="workspace-stage">
		<section
			class:workspace-active={activeWorkspace === 'home'}
			class="workspace-screen home-screen"
			aria-hidden={activeWorkspace !== 'home'}
		>
			<HomeScreen
				{runtimeLabel}
				{isViewerReady}
				{isMessagesVisible}
				{isOpening}
				{isTauriRuntime}
				{recentDocuments}
				onOpenDrawing={openCadDrawing}
				onEnterViewer={() => showViewerWorkspace(true)}
				onOpenRecent={openRecentDrawing}
				onClearRecents={clearRecentDocumentsList}
			/>
		</section>

		<section
			class:workspace-active={activeWorkspace === 'viewer'}
			class="workspace-screen viewer-screen"
			aria-hidden={activeWorkspace !== 'viewer'}
		>
			<ViewerScreen
				{currentDocument}
				backgroundTheme={tema === 'escuro' ? 'dark' : 'light'}
				{progress}
				{isDragActive}
				{isTauriRuntime}
				onDragEnter={handleViewerDragEnter}
				onDragOver={handleViewerDragOver}
				onDragLeave={handleViewerDragLeave}
				onDrop={handleFileDrop}
				onViewerHostReady={handleViewerHostReady}
				{isKernelScreenVisible}
				onKernelScreenReady={handleKernelScreenReady}
				onKernelScreenError={handleKernelScreenError}
				commandDocument={() => kernelDocument}
				onCommandEdit={afterCommandEdit}
				onClearSelection={() => telaDoKernel?.esvaziarSelecao()}
				selectedEntities={() => telaDoKernel?.selecionados ?? []}
				allEntities={() => telaDoKernel?.todas() ?? []}
				setChoiceMode={(onChoose) => telaDoKernel?.definirEscolha(onChoose)}
				setPointMode={(onPoint) => telaDoKernel?.definirPonto(onPoint)}
				setUneditableNotice={(notice) => {
					uneditableNotice = notice;
					telaDoKernel?.aoNaoEditavel(notice);
				}}
				setCommandRunner={(run) => (runCommand = run)}
			/>
		</section>

		<section
			class:workspace-active={activeWorkspace === 'about'}
			class="workspace-screen about-screen"
			aria-hidden={activeWorkspace !== 'about'}
		>
			<AboutScreen
				appName={appMetadata.name}
				status={appMetadata.status}
				license={appMetadata.license}
				{runtimeLabel}
				{primaryStack}
				{nextMilestones}
				{supportedTargets}
			/>
		</section>

		<MessagesDock {notifications} isVisible={isMessagesVisible} onClose={closeMessagesDock} />

		<HelpCommandsDialog
			open={isCommandsHelpOpen}
			commands={commandCatalog}
			onClose={closeCommandsHelp}
		/>
	</div>
</section>
