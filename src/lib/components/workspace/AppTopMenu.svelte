<!-- Caminho relativo: src/lib/components/workspace/AppTopMenu.svelte -->
<script lang="ts">
	import type { CadHistoryState, CadRecentDocument } from '$lib/types/cad';
	import type { WorkspaceView } from '$lib/components/workspace/types';
	import { MENUS_DE_COMANDOS } from '$lib/command-line/menus';

	/** Os menus de comandos usam o próprio nome (`Desenhar`, `Modificar`) como chave. */
	type MenuKey = 'file' | 'edit' | 'view' | 'window' | 'help' | string | null;

	type AppTopMenuProps = {
		appName: string;
		activeWorkspace: WorkspaceView;
		/** O nome do desenho aberto, como na aba (spec 11, I16). */
		currentDocumentTitle?: string | null;
		unreadMessages: number;
		isOpening: boolean;
		recentDocuments: CadRecentDocument[];
		history: CadHistoryState;
		onUndo: () => void | Promise<void>;
		onRedo: () => void | Promise<void>;
		onGoHome: () => void;
		onGoViewer: () => void;
		onGoAbout: () => void;
		onNewDrawing: () => void | Promise<void>;
		onOpenDrawing: () => void | Promise<void>;
		onSaveDrawing: () => void | Promise<void>;
		onSaveDrawingAs: () => void | Promise<void>;
		canSaveDrawing: boolean;
		isSaving: boolean;
		onOpenRecent: (recentDocument: CadRecentDocument) => void | Promise<void>;
		onClearRecents: () => void | Promise<void>;
		onFitView: () => void;
		/** O tema claro está à mostra (spec 11, I18). */
		temaClaro: boolean;
		onToggleTheme: () => void;
		/** A faixa de opções está à mostra (spec 11, I27). */
		faixa: boolean;
		onToggleRibbon: () => void;
		/** Modo de vírgula decimal ligado (spec 10, D10). */
		decimalVirgula: boolean;
		onToggleDecimal: () => void;
		onToggleMessages: () => void;
		onShowCommands: () => void;
		/** Começa o comando como se fosse digitado com `_` e o nome em inglês (I15). */
		onRunCommand: (comando: string) => void;
	};

	let {
		appName,
		activeWorkspace,
		currentDocumentTitle = null,
		unreadMessages,
		isOpening,
		recentDocuments,
		history,
		onUndo,
		onRedo,
		onGoHome,
		onGoViewer,
		onGoAbout,
		onNewDrawing,
		onOpenDrawing,
		onSaveDrawing,
		onSaveDrawingAs,
		canSaveDrawing,
		isSaving,
		onOpenRecent,
		onClearRecents,
		onFitView,
		temaClaro,
		onToggleTheme,
		faixa,
		onToggleRibbon,
		decimalVirgula,
		onToggleDecimal,
		onToggleMessages,
		onShowCommands,
		onRunCommand
	}: AppTopMenuProps = $props();

	let openMenu: MenuKey = $state(null);
	let menuRoot: HTMLElement | null = $state(null);

	function toggleMenu(menu: string): void {
		openMenu = openMenu === menu ? null : menu;
	}

	function closeMenus(): void {
		openMenu = null;
	}

	function handleDocumentClick(event: MouseEvent): void {
		if (menuRoot == null || !(event.target instanceof Node)) {
			return;
		}

		if (!menuRoot.contains(event.target)) {
			closeMenus();
		}
	}

	function handleDocumentKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape') {
			closeMenus();
		}
	}

	function runAction(action: () => void | Promise<void>): void {
		closeMenus();
		void action();
	}

	/**
	 * Compõe o rótulo da ação. O nome vem do command stack, de modo que o menu
	 * diz o que será desfeito em vez de um genérico "Desfazer".
	 */
	function historyLabel(action: string, name: string | null): string {
		return name == null ? action : `${action} ${name.toLocaleLowerCase('pt-BR')}`;
	}

	function handleOpenRecent(recentDocument: CadRecentDocument): void {
		closeMenus();
		void onOpenRecent(recentDocument);
	}
</script>

<svelte:document onclick={handleDocumentClick} onkeydown={handleDocumentKeydown} />

<header class="top-menu" bind:this={menuRoot}>
	<div class="top-menu-bar">
		<span class="menu-brand">{appName}</span>

		<nav class="menu-groups" aria-label="Menu principal do workspace">
			<div class="menu-group">
				<button
					class:active={openMenu === 'file'}
					class="menu-trigger"
					type="button"
					onclick={() => toggleMenu('file')}
				>
					Arquivo
				</button>

				{#if openMenu === 'file'}
					<div class="menu-dropdown">
						<button class="menu-item" type="button" onclick={() => runAction(onNewDrawing)}>
							Novo
						</button>
						<button class="menu-item" type="button" onclick={() => runAction(onOpenDrawing)}>
							{isOpening ? 'Abrindo desenho...' : 'Abrir...'}
						</button>

						<div class="menu-divider"></div>

						<button
							class="menu-item"
							type="button"
							onclick={() => runAction(onSaveDrawing)}
							disabled={!canSaveDrawing || isSaving}
						>
							{isSaving ? 'Salvando...' : 'Salvar'}
						</button>
						<button
							class="menu-item"
							type="button"
							onclick={() => runAction(onSaveDrawingAs)}
							disabled={!canSaveDrawing || isSaving}
						>
							Salvar como...
						</button>

						<div class="menu-divider"></div>
						<p class="menu-caption">Recentes</p>

						{#if recentDocuments.length > 0}
							<div class="menu-items-scroll">
								{#each recentDocuments.slice(0, 6) as recentDocument (recentDocument.openedAt + recentDocument.fileName)}
									<button
										class="menu-item menu-item-secondary"
										type="button"
										onclick={() => handleOpenRecent(recentDocument)}
										disabled={recentDocument.path == null || isOpening}
									>
										{recentDocument.fileName}
									</button>
								{/each}
							</div>
						{:else}
							<p class="menu-empty-copy">Nenhum desenho recente registrado.</p>
						{/if}

						<div class="menu-divider"></div>
						<button
							class="menu-item menu-item-secondary"
							type="button"
							onclick={() => runAction(onClearRecents)}
						>
							Limpar recentes
						</button>
					</div>
				{/if}
			</div>

			<div class="menu-group">
				<button
					class:active={openMenu === 'edit'}
					class="menu-trigger"
					type="button"
					onclick={() => toggleMenu('edit')}
				>
					Editar
				</button>

				{#if openMenu === 'edit'}
					<div class="menu-dropdown">
						<button
							class="menu-item"
							type="button"
							onclick={() => runAction(onUndo)}
							disabled={!history.canUndo}
						>
							{historyLabel('Desfazer', history.undoLabel)}
						</button>
						<button
							class="menu-item"
							type="button"
							onclick={() => runAction(onRedo)}
							disabled={!history.canRedo}
						>
							{historyLabel('Refazer', history.redoLabel)}
						</button>

						{#if !history.canUndo && !history.canRedo}
							<p class="menu-empty-copy">Nenhuma ação a desfazer nesta sessão.</p>
						{/if}
					</div>
				{/if}
			</div>

			<div class="menu-group">
				<button
					class:active={openMenu === 'view'}
					class="menu-trigger"
					type="button"
					onclick={() => toggleMenu('view')}
				>
					Exibir
				</button>

				{#if openMenu === 'view'}
					<div class="menu-dropdown">
						<button class="menu-item" type="button" onclick={() => runAction(onFitView)}>
							Ajustar vista ao desenho
						</button>
						<button
							class="menu-item"
							type="button"
							role="menuitemcheckbox"
							aria-checked={temaClaro}
							onclick={() => runAction(onToggleTheme)}
						>
							Tema claro
						</button>
						<button
							class="menu-item"
							type="button"
							role="menuitemcheckbox"
							aria-checked={faixa}
							onclick={() => runAction(onToggleRibbon)}
						>
							Faixa de opções
						</button>
						<button
							class="menu-item"
							type="button"
							role="menuitemcheckbox"
							aria-checked={decimalVirgula}
							onclick={() => runAction(onToggleDecimal)}
						>
							Vírgula decimal
						</button>
						<button class="menu-item" type="button" onclick={() => runAction(onToggleMessages)}>
							Mostrar ou ocultar mensagens
						</button>
					</div>
				{/if}
			</div>

			<!-- Desenhar e Modificar saem do registro de comandos (spec 11, I14, I15). -->
			{#each MENUS_DE_COMANDOS as grupo (grupo.menu)}
				<div class="menu-group">
					<button
						class:active={openMenu === grupo.menu}
						class="menu-trigger"
						type="button"
						onclick={() => toggleMenu(grupo.menu)}
					>
						{grupo.menu}
					</button>

					{#if openMenu === grupo.menu}
						<div class="menu-dropdown" role="menu" aria-label={grupo.menu}>
							{#each grupo.itens as item (item.comando)}
								<button
									class="menu-item"
									type="button"
									role="menuitem"
									onclick={() => runAction(() => onRunCommand(item.comando))}
								>
									{item.rotulo}
								</button>
							{/each}
						</div>
					{/if}
				</div>
			{/each}

			<div class="menu-group">
				<button
					class:active={openMenu === 'window'}
					class="menu-trigger"
					type="button"
					onclick={() => toggleMenu('window')}
				>
					Janela
				</button>

				{#if openMenu === 'window'}
					<!-- As janelas abertas, como no AutoCAD: a aba Início e o desenho (I16). -->
					<div class="menu-dropdown" role="menu" aria-label="Janela">
						<button
							class="menu-item"
							type="button"
							role="menuitemradio"
							aria-checked={activeWorkspace === 'home'}
							onclick={() => runAction(onGoHome)}
						>
							Início
						</button>
						{#if currentDocumentTitle != null}
							<button
								class="menu-item"
								type="button"
								role="menuitemradio"
								aria-checked={activeWorkspace === 'viewer'}
								onclick={() => runAction(onGoViewer)}
							>
								{currentDocumentTitle}
							</button>
						{/if}
					</div>
				{/if}
			</div>

			<div class="menu-group">
				<button
					class:active={openMenu === 'help'}
					class="menu-trigger"
					type="button"
					onclick={() => toggleMenu('help')}
				>
					Ajuda
				</button>

				{#if openMenu === 'help'}
					<div class="menu-dropdown">
						<button class="menu-item" type="button" onclick={() => runAction(onShowCommands)}>
							Comandos CAD
						</button>
						<div class="menu-divider"></div>
						<button class="menu-item" type="button" onclick={() => runAction(onGoAbout)}>
							Sobre o NeoCAD
						</button>
					</div>
				{/if}
			</div>
		</nav>

		<div class="top-menu-actions">
			<button class="utility-button" type="button" onclick={onToggleMessages}>
				Mensagens
				{#if unreadMessages > 0}
					<span class="badge">{unreadMessages}</span>
				{/if}
			</button>
		</div>
	</div>
</header>
