// Caminho relativo: e2e/home.e2e.ts

/**
 * \file e2e/home.e2e.ts
 * \brief Abertura no Desenho1, abas de arquivo e Arquivo > Novo (spec 11, I1–I4).
 * \author Iago Leal
 * \date 2026-11-04
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { contrastes } from './contraste';
import { pixel } from './vista';

const LIVRE = 'Comando:';

function abas(page: Page) {
	return page.getByRole('tablist', { name: 'Desenhos abertos' });
}

async function digitar(page: Page, ...textos: string[]) {
	const linha = page.getByRole('textbox', { name: 'Linha de comando' });
	for (const texto of textos) {
		await linha.fill(texto);
		await linha.press('Enter');
	}
}

async function menuArquivo(page: Page, item: string) {
	await page.getByRole('button', { name: 'Arquivo' }).click();
	await page.getByRole('button', { name: item, exact: true }).click();
}

test('abre direto no Desenho1 vazio, com a aba Início inativa (I1)', async ({ page }) => {
	await page.goto('/');

	const tela = page.locator('canvas[data-tela="kernel"]');
	await expect(tela).toBeVisible();
	await expect(tela).toHaveAttribute('data-entidades', '0');
	await expect(page.getByRole('textbox', { name: 'Linha de comando' })).toHaveAttribute(
		'data-prompt',
		LIVRE
	);
	await expect(abas(page).getByRole('tab', { name: 'Desenho1' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(abas(page).getByRole('tab', { name: 'Início' })).toHaveAttribute(
		'aria-selected',
		'false'
	);
	await expect(page.getByRole('button', { name: 'Arquivo' })).toBeVisible();
});

test('as abas Início e Desenho1 se alternam e o desenho volta como estava (I2)', async ({
	page
}) => {
	test.setTimeout(60_000);
	await page.goto('/');
	const tela = page.locator('canvas[data-tela="kernel"]');
	await expect(tela).toBeVisible();

	await digitar(page, 'L', '0,0', '10,0');
	await expect(tela).toHaveAttribute('data-entidades', '1');

	await abas(page).getByRole('tab', { name: 'Início' }).click();
	await expect(
		page.getByRole('heading', { name: 'Abra um desenho e entre no workspace principal do NeoCAD' })
	).toBeVisible();
	await expect(tela).toBeHidden();

	await abas(page).getByRole('tab', { name: 'Desenho1' }).click();
	await expect(tela).toBeVisible();
	await expect(tela).toHaveAttribute('data-entidades', '1');
	await expect(page.getByRole('textbox', { name: 'Linha de comando' })).toHaveAttribute(
		'data-prompt',
		'Especifique o próximo ponto ou [Desfazer]:'
	);
	await expect(abas(page).getByRole('button', { name: /fechar/i })).toHaveCount(0);
});

test('o Desenho1 se salva em DXF e reabre com as mesmas entidades (I3)', async ({ page }) => {
	test.setTimeout(60_000);
	await page.goto('/');
	const tela = page.locator('canvas[data-tela="kernel"]');
	await expect(tela).toBeVisible();
	await digitar(page, 'L', '0,0', '10,0', '10,10', '');
	await expect(tela).toHaveAttribute('data-entidades', '2');

	const baixado = page.waitForEvent('download');
	await menuArquivo(page, 'Salvar');
	const download = await baixado;
	expect(download.suggestedFilename()).toBe('Desenho1.dxf');
	const caminho = await download.path();
	const conteudo = await readFile(caminho);
	expect(conteudo.toString('utf8')).toContain('LINE');

	const chooser = page.waitForEvent('filechooser');
	await menuArquivo(page, 'Abrir...');
	await (
		await chooser
	).setFiles({
		name: 'Desenho1.dxf',
		mimeType: 'application/dxf',
		buffer: conteudo
	});
	await expect(abas(page).getByRole('tab', { name: 'Desenho1.dxf' })).toBeVisible({
		timeout: 30_000
	});
	await expect(tela).toHaveAttribute('data-entidades', '2');
});

test('Arquivo > Novo pede confirmação se houve edição; recusar mantém (I4)', async ({ page }) => {
	test.setTimeout(60_000);
	await page.goto('/');
	const tela = page.locator('canvas[data-tela="kernel"]');
	await expect(tela).toBeVisible();

	// Sem edição, não pergunta.
	const perguntas: string[] = [];
	let aceitar = false;
	page.on('dialog', (dialogo) => {
		perguntas.push(dialogo.message());
		void (aceitar ? dialogo.accept() : dialogo.dismiss());
	});
	await menuArquivo(page, 'Novo');
	await expect(abas(page).getByRole('tab', { name: 'Desenho2' })).toBeVisible();
	expect(perguntas).toHaveLength(0);

	await digitar(page, 'L', '0,0', '10,0', '');
	await expect(tela).toHaveAttribute('data-entidades', '1');

	await menuArquivo(page, 'Novo');
	await expect.poll(() => perguntas.length).toBe(1);
	await expect(abas(page).getByRole('tab', { name: 'Desenho2' })).toBeVisible();
	await expect(tela).toHaveAttribute('data-entidades', '1');

	aceitar = true;
	await menuArquivo(page, 'Novo');
	await expect(abas(page).getByRole('tab', { name: 'Desenho3' })).toBeVisible();
	await expect(tela).toHaveAttribute('data-entidades', '0');
	expect(perguntas).toHaveLength(2);
});

test('Abrir também pede confirmação se houve edição; recusar não abre nada (I4)', async ({
	page
}) => {
	test.setTimeout(60_000);
	await page.goto('/');
	const tela = page.locator('canvas[data-tela="kernel"]');
	await expect(tela).toBeVisible();
	await digitar(page, 'L', '0,0', '10,0', '');
	await expect(tela).toHaveAttribute('data-entidades', '1');

	const perguntas: string[] = [];
	page.on('dialog', (dialogo) => {
		perguntas.push(dialogo.message());
		void dialogo.dismiss();
	});
	let escolheu = false;
	page.on('filechooser', () => {
		escolheu = true;
	});
	await menuArquivo(page, 'Abrir...');
	await expect.poll(() => perguntas.length).toBe(1);
	expect(perguntas[0]).toContain('Desenho1');
	expect(escolheu).toBe(false);
	await expect(abas(page).getByRole('tab', { name: 'Desenho1' })).toBeVisible();
	await expect(tela).toHaveAttribute('data-entidades', '1');
});

test.describe('casca compacta (I5–I8)', () => {
	test('a área de desenho ocupa quase toda a janela de 1280×720 (I5)', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		const tela = page.locator('canvas[data-tela="kernel"]');
		await expect(tela).toBeVisible();
		const caixa = await tela.boundingBox();
		expect(caixa!.height).toBeGreaterThanOrEqual(540);
		expect(caixa!.width).toBeGreaterThanOrEqual(1270);
	});

	for (const largura of [1024, 1280]) {
		test(`menus numa linha só e barras baixas em ${largura} px (I6)`, async ({ page }) => {
			await page.setViewportSize({ width: largura, height: 720 });
			await page.goto('/');
			await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();

			const barra = await page
				.getByRole('navigation', { name: 'Menu principal do workspace' })
				.boundingBox();
			const topo = await page.locator('header.top-menu').boundingBox();
			expect(topo!.height).toBeLessThanOrEqual(32);
			expect(barra!.height).toBeLessThanOrEqual(32);
			for (const menu of ['Arquivo', 'Editar', 'Exibir', 'Janela', 'Ajuda']) {
				const b = await page.getByRole('button', { name: menu, exact: true }).boundingBox();
				expect(b!.height, menu).toBeLessThanOrEqual(28);
			}
			const aba = await abas(page).getByRole('tab', { name: 'Desenho1' }).boundingBox();
			expect(aba!.height).toBeLessThanOrEqual(28);

			await page.getByRole('button', { name: 'Arquivo', exact: true }).click();
			for (const item of ['Novo', 'Abrir...', 'Salvar']) {
				const b = await page.getByRole('button', { name: item, exact: true }).boundingBox();
				expect(b!.height, item).toBeLessThanOrEqual(26);
			}
		});
	}

	test('as abas de espaço também são baixas (I6)', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const chooser = page.waitForEvent('filechooser');
		await menuArquivo(page, 'Abrir...');
		await (await chooser).setFiles(path.join(process.cwd(), 'e2e/fixtures/two-layouts.dxf'));
		const modelo = page
			.getByRole('tablist', { name: 'Espaços do desenho' })
			.getByRole('tab')
			.first();
		await expect(modelo).toBeVisible({ timeout: 30_000 });
		expect((await modelo.boundingBox())!.height).toBeLessThanOrEqual(28);
	});

	test('sem cabeçalho acima do desenho; o que ele fazia está nos menus (I7)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await expect(page.locator('section.viewer-screen').getByRole('heading')).toHaveCount(0);
		await expect(
			page.locator('section.viewer-screen').getByRole('button', { name: /Ajustar|Fundo|Abrir/ })
		).toHaveCount(0);

		await page.getByRole('button', { name: 'Exibir' }).click();
		await expect(page.getByRole('button', { name: 'Ajustar vista ao desenho' })).toBeVisible();
		await expect(page.getByRole('menuitemcheckbox', { name: 'Tema claro' })).toBeVisible();
		await page.getByRole('button', { name: 'Arquivo' }).click();
		await expect(page.getByRole('button', { name: 'Abrir...' })).toBeVisible();
		await page.keyboard.press('Escape');

		await expect(page.getByRole('button', { name: /^Mensagens/ })).toHaveCount(1);
	});

	test('o progresso da carga não muda a altura da área de desenho (I8)', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		const tela = page.locator('canvas[data-tela="kernel"]');
		await expect(tela).toBeVisible();
		await page.evaluate(() => {
			const alturas: number[] = [];
			(window as unknown as { __alturas: number[] }).__alturas = alturas;
			const alvo = document.querySelector('.viewer-surface')!;
			new ResizeObserver((e) => alturas.push(Math.round(e[0].contentRect.height))).observe(alvo);
		});

		const chooser = page.waitForEvent('filechooser');
		await menuArquivo(page, 'Abrir...');
		await (await chooser).setFiles(path.join(process.cwd(), 'e2e/fixtures/minimal.dxf'));
		await expect(abas(page).getByRole('tab', { name: 'minimal.dxf' })).toBeVisible({
			timeout: 30_000
		});
		await page.waitForTimeout(1000);

		const alturas = await page.evaluate(
			() => (window as unknown as { __alturas: number[] }).__alturas
		);
		expect(new Set(alturas).size, `alturas vistas: ${alturas.join(', ')}`).toBe(1);
	});
});

test.describe('linha flutuante e abas de espaço embaixo (I9, I12)', () => {
	test('a linha flutua semitransparente sobre a parte de baixo do desenho (I9)', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		const tela = page.locator('canvas[data-tela="kernel"]');
		await expect(tela).toBeVisible();
		const desenho = (await tela.boundingBox())!;
		expect(desenho.height).toBeGreaterThanOrEqual(600);

		const linha = page.locator('.linha-de-comando');
		const caixa = (await linha.boundingBox())!;
		expect(caixa.x).toBeGreaterThanOrEqual(desenho.x);
		expect(caixa.x + caixa.width).toBeLessThanOrEqual(desenho.x + desenho.width);
		expect(caixa.y).toBeGreaterThan(desenho.y + desenho.height / 2);
		expect(caixa.y + caixa.height).toBeLessThanOrEqual(desenho.y + desenho.height);
		expect(caixa.y + caixa.height).toBeGreaterThanOrEqual(desenho.y + desenho.height - 16);

		const alfa = await linha.evaluate((el) => {
			const cor = getComputedStyle(el).backgroundColor;
			const partes = cor.match(/[\d.]+/g)!.map(Number);
			return partes.length === 4 ? partes[3] : 1;
		});
		expect(alfa).toBeLessThan(1);
	});

	test('as abas de espaço ficam numa faixa abaixo do desenho, também no novo (I12)', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		const tela = page.locator('canvas[data-tela="kernel"]');
		await expect(tela).toBeVisible();
		const espacos = page.getByRole('tablist', { name: 'Espaços do desenho' });
		await expect(espacos.getByRole('tab')).toHaveText(['Model']);

		const antes = (await tela.boundingBox())!;
		const modelo = (await espacos.getByRole('tab').first().boundingBox())!;
		expect(modelo.y).toBeGreaterThanOrEqual(antes.y + antes.height);

		const chooser = page.waitForEvent('filechooser');
		await menuArquivo(page, 'Abrir...');
		await (await chooser).setFiles(path.join(process.cwd(), 'e2e/fixtures/two-layouts.dxf'));
		await expect(espacos.getByRole('tab')).toHaveText(['Model', 'Prancha A1', 'Prancha A2'], {
			timeout: 30_000
		});
		expect((await tela.boundingBox())!.height).toBe(antes.height);
	});
});

test('abrir antes de o upstream terminar de montar espera por ele e abre', async ({ page }) => {
	test.setTimeout(60_000);
	// Atrasa só o pedaço do build que traz o upstream, para o clique chegar antes dele.
	await page.route('**/_app/immutable/**/*.js', async (rota) => {
		const resposta = await rota.fetch();
		const corpo = await resposta.text();
		if (corpo.includes('AcApDocManager')) await new Promise((r) => setTimeout(r, 4000));
		await rota.fulfill({ response: resposta, body: corpo });
	});
	await page.goto('/');
	const tela = page.locator('canvas[data-tela="kernel"]');
	await expect(tela).toBeVisible();

	const chooser = page.waitForEvent('filechooser');
	await menuArquivo(page, 'Abrir...');
	await (await chooser).setFiles(path.join(process.cwd(), 'e2e/fixtures/minimal.dxf'));

	await expect(page.getByText('Desenho carregado com sucesso')).toBeVisible({ timeout: 30_000 });
	await expect(abas(page).getByRole('tab', { name: 'minimal.dxf' })).toBeVisible();
	await expect(page.getByText('ainda não foi inicializado')).toHaveCount(0);
	await expect(page.getByRole('status', { name: 'Carregamento' })).toHaveCount(0);
});

test.describe('barra de menus clássica (I13, I14, I16)', () => {
	const MENUS = ['Arquivo', 'Editar', 'Exibir', 'Desenhar', 'Modificar', 'Janela', 'Ajuda'];

	test('os menus na ordem do AutoCAD, só os que têm item (I13)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const barra = page.getByRole('navigation', { name: 'Menu principal do workspace' });
		await expect(barra.locator('.menu-trigger')).toHaveText(MENUS);
	});

	test('Desenhar e Modificar trazem os comandos do registro (I14)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await page.getByRole('button', { name: 'Desenhar', exact: true }).click();
		await expect(page.getByRole('menu', { name: 'Desenhar' }).getByRole('menuitem')).toHaveText([
			'Linha'
		]);
		await page.getByRole('button', { name: 'Modificar', exact: true }).click();
		await expect(page.getByRole('menu', { name: 'Modificar' }).getByRole('menuitem')).toHaveText([
			'Apagar',
			'Copiar',
			'Espelhar',
			'Deslocamento',
			'Mover',
			'Rotacionar',
			'Escala',
			'Aparar',
			'Estender',
			'Chanfro',
			'Concordância'
		]);
	});

	test('Arquivo > Abrir... e a lista de Janela (I16)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await page.getByRole('button', { name: 'Arquivo', exact: true }).click();
		await expect(page.getByRole('button', { name: 'Abrir...', exact: true })).toBeVisible();

		await page.getByRole('button', { name: 'Janela', exact: true }).click();
		const janelas = page.getByRole('menu', { name: 'Janela' }).getByRole('menuitemradio');
		await expect(janelas).toHaveText(['Início', 'Desenho1']);
		await expect(janelas.nth(1)).toHaveAttribute('aria-checked', 'true');
		await janelas.nth(0).click();
		await expect(abas(page).getByRole('tab', { name: 'Início' })).toHaveAttribute(
			'aria-selected',
			'true'
		);

		await page.getByRole('button', { name: 'Janela', exact: true }).click();
		await expect(janelas.nth(0)).toHaveAttribute('aria-checked', 'true');
		await janelas.nth(1).click();
		await expect(abas(page).getByRole('tab', { name: 'Desenho1' })).toHaveAttribute(
			'aria-selected',
			'true'
		);
	});
});

type Rgb = [number, number, number];
const DESENHO_ESCURO: Rgb = [33, 40, 48];
const DESENHO_CLARO: Rgb = [246, 248, 251];

/** A cor que a página mostra num ponto livre do desenho, perto do canto de cima. */
async function corDoDesenho(page: Page): Promise<Rgb> {
	const caixa = (await page.locator('canvas[data-tela="kernel"]').boundingBox())!;
	const png = await page.screenshot({
		clip: { x: caixa.x + 30, y: caixa.y + 30, width: 1, height: 1 }
	});
	return page.evaluate(async (dados) => {
		const imagem = new Image();
		imagem.src = `data:image/png;base64,${dados}`;
		await imagem.decode();
		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = 1;
		const ctx = canvas.getContext('2d')!;
		ctx.drawImage(imagem, 0, 0);
		const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
		return [r, g, b] as [number, number, number];
	}, png.toString('base64'));
}

function perto(cor: Rgb, esperada: Rgb): boolean {
	return cor.every((v, i) => Math.abs(v - esperada[i]) <= 2);
}

async function fundoDaPagina(page: Page): Promise<Rgb> {
	return page.evaluate(() => {
		const n = getComputedStyle(document.body)
			.backgroundColor.match(/[\d.]+/g)!
			.map(Number);
		return [n[0], n[1], n[2]] as [number, number, number];
	});
}

async function escolherTemaClaro(page: Page) {
	await page.getByRole('button', { name: 'Exibir', exact: true }).click();
	await page.getByRole('menuitemcheckbox', { name: 'Tema claro' }).click();
}

test.describe('tema (I17–I20)', () => {
	test('abre no escuro: interface cinza e desenho rgb(33, 40, 48) (I17)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');

		const [r, g, b] = await fundoDaPagina(page);
		expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThanOrEqual(16);
		expect(Math.max(r, g, b)).toBeLessThanOrEqual(80);
		await expect.poll(async () => perto(await corDoDesenho(page), DESENHO_ESCURO)).toBe(true);
	});

	test('Exibir > Tema claro troca interface e desenho juntos, e volta (I18)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		const item = page.getByRole('menuitemcheckbox', { name: 'Tema claro' });
		await expect(item).toHaveAttribute('aria-checked', 'false');
		await item.click();

		await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
		expect(Math.min(...(await fundoDaPagina(page)))).toBeGreaterThanOrEqual(200);
		await expect.poll(async () => perto(await corDoDesenho(page), DESENHO_CLARO)).toBe(true);

		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await expect(item).toHaveAttribute('aria-checked', 'true');
		await item.click();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
		await expect.poll(async () => perto(await corDoDesenho(page), DESENHO_ESCURO)).toBe(true);
	});

	test('o tema escolhido volta ao reabrir; gravado estranho cai no escuro (I19)', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await escolherTemaClaro(page);
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');

		await page.reload();
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
		await expect.poll(async () => perto(await corDoDesenho(page), DESENHO_CLARO)).toBe(true);

		await page.evaluate(() => window.localStorage.setItem('neocad.tema', 'roxo'));
		await page.reload();
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
	});

	for (const tema of ['escuro', 'claro'] as const) {
		test(`texto com contraste de ao menos 4,5:1 no tema ${tema} (I20)`, async ({ page }) => {
			await page.goto('/');
			await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
			if (tema === 'claro') await escolherTemaClaro(page);
			await expect(page.locator('html')).toHaveAttribute('data-tema', tema);
			const desenho = tema === 'escuro' ? DESENHO_ESCURO : DESENHO_CLARO;
			// Linha de comando, com o histórico do comando à mostra.
			await digitar(page, 'LINE');
			await page.keyboard.press('Escape');
			const linha = await contrastes(
				page,
				'.linha-de-comando .prompt, .linha-de-comando input, .linha-de-comando li',
				desenho
			);
			// Barra de menus, um menu aberto e as abas.
			await page.getByRole('button', { name: 'Exibir', exact: true }).click();
			const menus = await contrastes(
				page,
				'.top-menu .menu-trigger, .menu-dropdown .menu-item, [role="tab"], .status-bar span, .status-bar button',
				desenho
			);
			await page.keyboard.press('Escape');
			// A tela Início.
			await abas(page).getByRole('tab', { name: 'Início' }).click();
			await expect(page.locator('.home-grid h2').first()).toBeVisible();
			const inicio = await contrastes(page, '.home-grid *', desenho);

			const medidos = [...linha, ...menus, ...inicio];
			for (const area of [linha, menus, inicio]) {
				expect(area.length, JSON.stringify(medidos)).toBeGreaterThan(0);
			}
			expect(medidos.filter((m) => m.razao < 4.5)).toEqual([]);
		});
	}
});

test.describe('barra de status (I21–I23)', () => {
	const coordenadas = (page: Page) => page.getByRole('status', { name: 'Coordenadas do cursor' });

	test('fica na faixa de baixo, à direita das abas de espaço (I21)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const faixa = page.locator('.space-strip');
		const barra = page.getByRole('toolbar', { name: 'Barra de status' });
		await expect(barra).toBeVisible();
		const [caixaFaixa, caixaBarra, caixaModelo] = await Promise.all([
			faixa.boundingBox(),
			barra.boundingBox(),
			page.getByRole('tab', { name: 'Model' }).boundingBox()
		]);
		expect(caixaFaixa!.height).toBeLessThanOrEqual(24);
		expect(caixaBarra!.y).toBeGreaterThanOrEqual(caixaFaixa!.y - 0.5);
		expect(caixaBarra!.y + caixaBarra!.height).toBeLessThanOrEqual(
			caixaFaixa!.y + caixaFaixa!.height + 0.5
		);
		expect(caixaBarra!.x).toBeGreaterThan(caixaModelo!.x + caixaModelo!.width);
	});

	test('mostra as coordenadas do cursor, no decimal do modo, e guarda a última (I22)', async ({
		page
	}) => {
		await page.goto('/');
		const tela = page.locator('canvas[data-tela="kernel"]');
		await expect(tela).toBeVisible();
		const escala = Number(((await tela.getAttribute('data-vista')) ?? '').split(' ')[2]);

		const p = await pixel(page, 10, 20);
		await page.mouse.move(p.x, p.y);
		await expect(coordenadas(page)).toHaveText(/^-?\d+\.\d{4}, -?\d+\.\d{4}$/);
		const [x, y] = ((await coordenadas(page).textContent()) ?? '').split(', ').map(Number);
		expect(Math.abs(x - 10)).toBeLessThanOrEqual(1 / escala + 1e-4);
		expect(Math.abs(y - 20)).toBeLessThanOrEqual(1 / escala + 1e-4);

		// Fora do desenho, o último valor fica.
		const antes = await coordenadas(page).textContent();
		await page.mouse.move(5, 5);
		await expect(coordenadas(page)).toHaveText(antes ?? '');

		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await page.getByRole('menuitemcheckbox', { name: 'Vírgula decimal' }).click();
		await page.mouse.move(p.x, p.y);
		await expect(coordenadas(page)).toHaveText(/^-?\d+,\d{4}; -?\d+,\d{4}$/);
	});

	test('Snap ao objeto começa ligado e alterna pelo botão e pelo F3 (I23)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const snap = page.getByRole('button', { name: 'Snap ao objeto' });
		await expect(snap).toHaveAttribute('aria-pressed', 'true');
		await snap.click();
		await expect(snap).toHaveAttribute('aria-pressed', 'false');
		await page.getByRole('textbox', { name: 'Linha de comando' }).focus();
		await page.keyboard.press('F3');
		await expect(snap).toHaveAttribute('aria-pressed', 'true');
	});
});

test.describe('barra de ferramentas (I24, I25)', () => {
	test('entre os menus e as abas, com Desenhar e Modificar na ordem dos menus (I24)', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const barra = page.locator('.barra-de-ferramentas');
		await expect(barra).toBeVisible();
		const [menus, ferramentas, arquivos] = await Promise.all([
			page.locator('.top-menu').boundingBox(),
			barra.boundingBox(),
			abas(page).boundingBox()
		]);
		expect(ferramentas!.height).toBeLessThanOrEqual(28);
		expect(ferramentas!.y).toBeGreaterThanOrEqual(menus!.y + menus!.height - 0.5);
		expect(ferramentas!.y + ferramentas!.height).toBeLessThanOrEqual(arquivos!.y + 0.5);

		for (const nome of ['Desenhar', 'Modificar']) {
			await page.getByRole('button', { name: nome, exact: true }).click();
			const itens = await page
				.getByRole('menu', { name: nome })
				.getByRole('menuitem')
				.allTextContents();
			await page.keyboard.press('Escape');
			const botoes = page.getByRole('toolbar', { name: nome }).getByRole('button');
			await expect(botoes).toHaveCount(itens.length);
			for (const [i, item] of itens.entries()) {
				await expect(botoes.nth(i)).toHaveAccessibleName(item.trim());
			}
		}
	});

	test('cada botão tem ícone e a dica com o nome do comando (I25)', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		const linha = page.getByRole('toolbar', { name: 'Desenhar' }).getByRole('button', {
			name: 'Linha'
		});
		await expect(linha).toHaveAttribute('title', 'Linha (LINE)');
		await expect(linha.locator('svg path')).not.toHaveCount(0);
		const concordancia = page
			.getByRole('toolbar', { name: 'Modificar' })
			.getByRole('button', { name: 'Concordância' });
		await expect(concordancia).toHaveAttribute('title', 'Concordância (FILLET)');
	});
});

test.describe('faixa de opções (I27–I29)', () => {
	const faixa = (page: Page) => page.getByRole('region', { name: 'Faixa de opções' });
	const abasDaFaixa = (page: Page) =>
		faixa(page).getByRole('tablist', { name: 'Abas da faixa de opções' });

	async function alternarFaixa(page: Page) {
		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await page.getByRole('menuitemcheckbox', { name: 'Faixa de opções' }).click();
	}

	test('Exibir > Faixa de opções troca a barra de ferramentas pela faixa e volta; é lembrada (I27)', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await expect(page.locator('.barra-de-ferramentas')).toBeVisible();
		await expect(faixa(page)).toHaveCount(0);
		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await expect(page.getByRole('menuitemcheckbox', { name: 'Faixa de opções' })).toHaveAttribute(
			'aria-checked',
			'false'
		);
		await page.getByRole('menuitemcheckbox', { name: 'Faixa de opções' }).click();

		await expect(faixa(page)).toBeVisible();
		await expect(page.locator('.barra-de-ferramentas')).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Arquivo', exact: true })).toBeVisible();
		const [menus, caixa, arquivos] = await Promise.all([
			page.locator('.top-menu').boundingBox(),
			faixa(page).boundingBox(),
			abas(page).boundingBox()
		]);
		expect(caixa!.y).toBeGreaterThanOrEqual(menus!.y + menus!.height - 0.5);
		expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(arquivos!.y + 0.5);

		await page.reload();
		await expect(faixa(page)).toBeVisible();
		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await expect(page.getByRole('menuitemcheckbox', { name: 'Faixa de opções' })).toHaveAttribute(
			'aria-checked',
			'true'
		);
		await page.keyboard.press('Escape');
		await alternarFaixa(page);
		await expect(faixa(page)).toHaveCount(0);
		await expect(page.locator('.barra-de-ferramentas')).toBeVisible();

		await page.evaluate(() => window.localStorage.setItem('neocad.disposicao', 'ribbon'));
		await page.reload();
		await expect(page.locator('.barra-de-ferramentas')).toBeVisible();
	});

	test('abas e painéis do AutoCAD, só com o que existe, nomes embaixo e 72 px (I28)', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await alternarFaixa(page);
		await expect(abasDaFaixa(page).getByRole('tab')).toHaveText(['Início', 'Exibir']);
		await expect(abasDaFaixa(page).getByRole('tab', { name: 'Início' })).toHaveAttribute(
			'aria-selected',
			'true'
		);
		expect((await faixa(page).boundingBox())!.height).toBeLessThanOrEqual(72);

		const painel = (nome: string) => faixa(page).getByRole('group', { name: nome });
		await expect(painel('Desenhar').getByRole('button')).toHaveCount(1);
		await expect(painel('Modificar').getByRole('button')).toHaveCount(11);
		await expect(painel('Desenhar').getByRole('button', { name: 'Linha' })).toHaveAttribute(
			'title',
			'Linha (LINE)'
		);
		for (const nome of ['Desenhar', 'Modificar']) {
			const titulo = painel(nome).locator('.titulo-do-painel');
			await expect(titulo).toHaveText(nome);
			const [p, t] = await Promise.all([painel(nome).boundingBox(), titulo.boundingBox()]);
			expect(t!.y + t!.height).toBeGreaterThanOrEqual(p!.y + p!.height - 2);
		}
		const medidos = await contrastes(page, '.faixa *', DESENHO_ESCURO);
		expect(medidos.length).toBeGreaterThan(0);
		expect(medidos.filter((m) => m.razao < 4.5)).toEqual([]);

		await abasDaFaixa(page).getByRole('tab', { name: 'Exibir' }).click();
		await expect(painel('Navegar').getByRole('button')).toHaveText(['Ajustar vista ao desenho']);
		await expect(painel('Interface').getByRole('button')).toHaveText([
			'Tema claro',
			'Vírgula decimal'
		]);
		await expect(painel('Desenhar')).toHaveCount(0);
	});

	test('os botões de Exibir fazem o que os itens do menu fazem, e as marcas concordam (I29)', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('canvas[data-tela="kernel"]')).toBeVisible();
		await alternarFaixa(page);
		await abasDaFaixa(page).getByRole('tab', { name: 'Exibir' }).click();
		const tema = faixa(page).getByRole('button', { name: 'Tema claro' });
		await expect(tema).toHaveAttribute('aria-pressed', 'false');
		await tema.click();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
		await expect(tema).toHaveAttribute('aria-pressed', 'true');
		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await expect(page.getByRole('menuitemcheckbox', { name: 'Tema claro' })).toHaveAttribute(
			'aria-checked',
			'true'
		);
		await page.keyboard.press('Escape');

		const virgula = faixa(page).getByRole('button', { name: 'Vírgula decimal' });
		await virgula.click();
		await expect(virgula).toHaveAttribute('aria-pressed', 'true');
		await page.getByRole('button', { name: 'Exibir', exact: true }).click();
		await expect(page.getByRole('menuitemcheckbox', { name: 'Vírgula decimal' })).toHaveAttribute(
			'aria-checked',
			'true'
		);
	});
});
