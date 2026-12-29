<!-- Caminho relativo: src/lib/components/workspace/Ribbon.svelte -->
<script lang="ts">
	/**
	 * A faixa de opções (spec 11, I27–I29): as abas e os painéis do AutoCAD, só com o
	 * que o NeoCAD faz. Os botões de comando são os da barra de ferramentas; os de
	 * `Exibir` fazem o mesmo que os itens do menu `Exibir`.
	 */
	import { MENUS_DE_COMANDOS } from '$lib/command-line/menus';
	import BotaoDeComando from './BotaoDeComando.svelte';

	type RibbonProps = {
		onRunCommand: (comando: string) => void;
		onFitView: () => void;
		temaClaro: boolean;
		onToggleTheme: () => void;
		decimalVirgula: boolean;
		onToggleDecimal: () => void;
	};

	let {
		onRunCommand,
		onFitView,
		temaClaro,
		onToggleTheme,
		decimalVirgula,
		onToggleDecimal
	}: RibbonProps = $props();

	type Painel =
		| { nome: string; tipo: 'comandos'; menu: string }
		| {
				nome: string;
				tipo: 'acoes';
				acoes: Array<{ rotulo: string; agir: () => void; marcado?: () => boolean }>;
		  };

	type Aba = { nome: string; paineis: Painel[] };

	// Na ordem do AutoCAD; `Inserir` e `Anotar` ficam sem painel até haver blocos e cotas.
	const ABAS: Aba[] = [
		{
			nome: 'Início',
			paineis: MENUS_DE_COMANDOS.map((grupo) => ({
				nome: grupo.menu,
				tipo: 'comandos' as const,
				menu: grupo.menu
			}))
		},
		{ nome: 'Inserir', paineis: [] },
		{ nome: 'Anotar', paineis: [] },
		{
			nome: 'Exibir',
			paineis: [
				{
					nome: 'Navegar',
					tipo: 'acoes',
					acoes: [{ rotulo: 'Ajustar vista ao desenho', agir: () => onFitView() }]
				},
				{
					nome: 'Interface',
					tipo: 'acoes',
					acoes: [
						{ rotulo: 'Tema claro', agir: () => onToggleTheme(), marcado: () => temaClaro },
						{
							rotulo: 'Vírgula decimal',
							agir: () => onToggleDecimal(),
							marcado: () => decimalVirgula
						}
					]
				}
			]
		}
	].filter((aba) => aba.paineis.length > 0) as Aba[];

	let abaAtual = $state('Início');

	function itensDo(menu: string) {
		return MENUS_DE_COMANDOS.find((grupo) => grupo.menu === menu)?.itens ?? [];
	}
</script>

<section class="faixa" aria-label="Faixa de opções">
	<div class="abas" role="tablist" aria-label="Abas da faixa de opções">
		{#each ABAS as aba (aba.nome)}
			<button
				type="button"
				role="tab"
				aria-selected={aba.nome === abaAtual}
				onclick={() => (abaAtual = aba.nome)}
			>
				{aba.nome}
			</button>
		{/each}
	</div>
	<div class="paineis" role="tabpanel" aria-label={abaAtual}>
		{#each ABAS.find((aba) => aba.nome === abaAtual)?.paineis ?? [] as painel (painel.nome)}
			<div class="painel" role="group" aria-label={painel.nome}>
				<div class="conteudo">
					{#if painel.tipo === 'comandos'}
						{#each itensDo(painel.menu) as item (item.comando)}
							<BotaoDeComando {item} {onRunCommand} />
						{/each}
					{:else}
						{#each painel.acoes as acao (acao.rotulo)}
							<button
								type="button"
								class="acao"
								aria-pressed={acao.marcado == null ? undefined : acao.marcado()}
								onclick={acao.agir}
							>
								{acao.rotulo}
							</button>
						{/each}
					{/if}
				</div>
				<span class="titulo-do-painel">{painel.nome}</span>
			</div>
		{/each}
	</div>
</section>

<style>
	.faixa {
		display: grid;
		grid-template-rows: 22px auto;
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface);
		font-size: 0.78rem;
	}

	.abas {
		display: flex;
		gap: 1px;
		padding: 0 0.4rem;
		border-bottom: 1px solid var(--color-border);
	}

	.abas button {
		padding: 0 0.8rem;
		border: none;
		border-bottom: 2px solid transparent;
		border-radius: 0;
		background: none;
		color: var(--color-text-soft);
		font: inherit;
		cursor: pointer;
	}

	.abas button:hover {
		color: var(--color-text);
	}

	.abas button[aria-selected='true'] {
		border-bottom-color: var(--color-accent);
		color: var(--color-text);
	}

	.paineis {
		display: flex;
		align-items: stretch;
		min-height: 0;
		padding: 0 0.4rem;
	}

	.painel {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 2px 0.5rem 0;
	}

	.painel + .painel {
		border-left: 1px solid var(--color-border-strong);
	}

	.conteudo {
		display: flex;
		align-items: center;
		gap: 1px;
		height: 28px;
	}

	.acao {
		height: 24px;
		padding: 0 0.55rem;
		border: 1px solid transparent;
		border-radius: 3px;
		background: none;
		color: var(--color-text);
		font: inherit;
		white-space: nowrap;
		cursor: pointer;
	}

	.acao:hover {
		border-color: var(--color-border-strong);
		background: var(--color-hover);
	}

	.acao[aria-pressed='true'] {
		border-color: var(--color-border-strong);
		background: var(--color-surface-strong);
	}

	.titulo-do-painel {
		padding: 1px 0 2px;
		color: var(--color-text-soft);
		font-size: 0.72rem;
		text-align: center;
		white-space: nowrap;
	}
</style>
