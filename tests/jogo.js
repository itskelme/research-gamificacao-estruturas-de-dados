// joga a torre inteira num celular emulado, sem internet
const { chromium } = require('playwright-core');
const path = require('path');
const { pathToFileURL } = require('url');
const [, , arquivo, exe, dir, tema, modo, larguraTela] = process.argv;

(async () => {
  const nav = await chromium.launch({ executablePath: exe });
  const ctx = await nav.newContext({
    viewport: { width: +(larguraTela || 360), height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, offline: true,
    colorScheme: tema, reducedMotion: modo === 'calmo' ? 'reduce' : 'no-preference'
  });
  const pg = await ctx.newPage();
  const erros = [], rede = [];
  pg.on('pageerror', e => erros.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  pg.on('request', q => { if (!q.url().startsWith('file:')) rede.push(q.url()); });
  await pg.addInitScript(() => {
    window.__osc = 0;
    const o = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () { window.__osc++; return o.call(this); };
  });
  const gancho = () => pg.evaluate(() => {
    const g = Sim.gera, e = Sim.exemplo;
    Sim.gera = s => (window.__q = g(s));
    Sim.exemplo = (i, v, s) => (window.__ex = e(i, v, s));
  });
  const salvo = () => pg.evaluate(() => JSON.parse(localStorage.getItem('simulado-p2-10') || '{}'));
  const osc = () => pg.evaluate(() => window.__osc);
  const foto = (n, full) => pg.screenshot({ path: path.join(dir, n), fullPage: !!full });
  const texto = s => pg.locator(s).first().innerText();
  const largura = async nome => {
    const r = await pg.evaluate(() => {
      const t = document.querySelector('.topo');
      const o = t.querySelector('b'), s = t.querySelector('span').getBoundingClientRect(), m = t.querySelector('.som').getBoundingClientRect(); return [document.documentElement.scrollWidth, innerWidth, Math.max(o.scrollWidth - o.clientWidth, m.right - innerWidth, s.right - m.left), 0];
    });
    if (r[0] > r[1]) erros.push('rolagem horizontal: ' + nome + ' ' + r);
    if (r[2] > r[3]) erros.push('cabecalho estourou: ' + nome + ' ' + r);
  };

  // placar da versao anterior tem que continuar valendo
  await pg.goto(pathToFileURL(arquivo).href);
  await pg.evaluate(() => localStorage.setItem('simulado-p2-10', JSON.stringify({ tentativas: 4, gabaritos: 1, semAjuda: 0, medalhas: null })));
  await pg.reload();
  await gancho();
  if (!(await pg.locator('.numeros').innerText()).includes('1')) erros.push('perdeu o placar antigo');
  await largura('inicio');

  // som: desligado nao toca, ligado toca, e a escolha fica salva
  await pg.locator('#som').tap();
  let a = await osc();
  await pg.getByText('Treinar com previsões').tap();
  if ((await osc()) !== a) erros.push('tocou com som desligado');
  await pg.reload();
  await gancho();
  if ((await pg.locator('#som').getAttribute('aria-pressed')) !== 'false') erros.push('som nao ficou salvo');
  await pg.locator('#som').tap();
  if ((await osc()) === 0) erros.push('nao tocou ao ligar o som');

  // responde; tocar = usa o desenho quando existir
  let toquesDesenho = 0;
  const responde = async (i, errar, tocar) => {
    const partes = await pg.evaluate(k => window.__q[k].partes.map(p => ({ tipo: p.tipo, opcoes: p.opcoes, certa: p.certa })), i);
    for (let p = 0; p < partes.length; p++) {
      const cx = pg.locator('.parte').nth(p), q = partes[p], mal = errar === p;
      if (q.tipo === 'seq') {
        const certa = mal ? q.certa.slice().reverse() : q.certa;
        const temAlvo = await cx.locator('.espelho [data-v]').count();
        if (tocar && temAlvo) {
          const alvo = v => cx.locator('.espelho [data-v="' + v + '"]').first();
          await alvo(certa[0]).tap(); // toca de novo para tirar
          await alvo(certa[0]).tap();
          if (!(await cx.locator('.saida').getAttribute('class')).includes('vazia')) erros.push('toque nao tirou, q' + (i + 1));
          const antes = await osc();
          for (const c of certa) { await alvo(c).tap(); toquesDesenho++; }
          if ((await osc()) - antes < certa.length) erros.push('toque sem som, q' + (i + 1));
        } else {
          await cx.locator('.chip').first().tap();
          await cx.getByText('Desfazer').tap();
          for (const c of certa) await cx.locator('.chip').nth(q.opcoes.indexOf(c)).tap();
        }
        const mostrado = (await cx.locator('.saida span').allInnerTexts()).join('|');
        if (mostrado !== certa.join('|')) erros.push('resposta montada errada q' + (i + 1) + ': ' + mostrado);
      } else if (q.tipo === 'num') await cx.locator('input').fill(String(q.certa + (mal ? 1 : 0)));
      else await cx.locator('.op').nth(mal ? (q.certa + 1) % 4 : q.certa).tap();
    }
  };
  const cenaOk = async nome => {
    await pg.waitForTimeout(80);
    const r = await pg.evaluate(() => {
      const c = document.querySelector('canvas.cena');
      if (!c) return null;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, cores = new Set();
      for (let i = 0; i < d.length; i += 4) cores.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]);
      return [c.getBoundingClientRect().width * devicePixelRatio / c.width, cores.size];
    });
    if (!r) erros.push('sem cena: ' + nome);
    else if (Math.abs(r[0] - Math.round(r[0])) > 0.01 || r[1] < 8) erros.push('cena ' + nome + ': ' + r);
  };
  const corrige = async () => {
    await pg.locator('.responder').tap();
    await pg.locator('.aviso').waitFor();
    await cenaOk('correcao');
  };

  // 1) erra em cada andar
  await pg.locator('.nova').tap();
  if (!(await pg.locator('.responder').isDisabled())) erros.push('Responder ativo sem resposta');
  for (let alvo = 0; alvo < 10; alvo++) {
    for (let i = 0; i < alvo; i++) {
      await responde(i, -1, false);
      await corrige();
      await pg.locator('.grande.sobe').tap();
    }
    const antes = await salvo();
    await responde(alvo, alvo % 3, false);
    await largura('andar ' + (alvo + 1));
    await corrige();
    const dep = await salvo();
    if (!(await texto('.aviso')).includes('Você errou no andar ' + (alvo + 1))) erros.push('aviso de erro no andar ' + (alvo + 1));
    if (await pg.locator('.grande.sobe').count()) erros.push('deixou subir depois do erro');
    if ((await pg.locator('.parte.errada').count()) !== 1 || (await pg.locator('.parte.certa').count()) !== 2) erros.push('partes do andar ' + (alvo + 1));
    if ((dep.quedas[alvo] || 0) !== (antes.quedas[alvo] || 0) + 1) erros.push('queda nao contada ' + alvo);
    if (dep.xp <= antes.xp) erros.push('partes certas sem XP');
    if (dep.recorde !== alvo) erros.push('recorde ' + dep.recorde + ' no andar ' + alvo);
    await largura('erro ' + (alvo + 1));
    if (alvo === 4) { await pg.waitForTimeout(1500); await pg.locator('.aviso').scrollIntoViewIfNeeded(); await foto('j-erro.png'); }
    if (alvo === 6) {
      await pg.locator('.grande.treinar').tap();
      if (!(await texto('h1')).includes('amplitude')) erros.push('treino do erro abriu outro assunto');
      await pg.getByText('Voltar ao início').tap();
      await pg.waitForTimeout(3500);
      await foto('j-inicio.png', true);
      await largura('inicio com progresso');
      await pg.locator('.nova').tap();
    } else await pg.locator('.grande.perigo').tap();
    if ((await texto('#onde')) !== 'Andar 1 de 10') erros.push('nao voltou ao andar 1');
  }
  await pg.reload();
  await gancho();

  // 2) treino: 11 assuntos, com previsoes certas, erradas e puladas
  let certas = 0, erradas = 0, puladas = 0, mascotes = 0;
  await pg.getByText('Treinar com previsões').tap();
  for (let i = 0; i < 11; i++) {
    await pg.locator('.op').nth(i).tap();
    const n = await pg.locator('.visor').count();
    for (let k = 0; k < n; k++) {
      const v = pg.locator('.visor').nth(k);
      const quadros = await pg.evaluate(j => window.__ex.antes.concat(window.__ex.visores)[j].quadros.map(x => x.prev || null), k);
      for (let j = 1; j < quadros.length; j++) {
        await v.locator('.prox').tap();
        const p = quadros[j], aberta = await v.locator('.previsao').count();
        if (!!p !== !!aberta) erros.push('previsao do passo ' + j + ' em ' + i);
        if (p) {
          if (!(await v.locator('.controles span').innerText()).startsWith(j + ' de')) erros.push('mostrou o passo antes da previsao');
          const xp = (await salvo()).xp, vez = (certas + erradas + puladas) % 5;
          if (i === 8 && j < 6) await v.screenshot({ path: path.join(dir, 'j-previsao.png') });
          if (vez === 4) { await v.getByText('Pular').tap(); puladas++; }
          else {
            const ops = await v.locator('.previsao .chip').allInnerTexts();
            if (ops.slice().sort().join('|') !== p.ops.slice().sort().join('|')) erros.push('opcoes trocadas');
            const esc = vez === 3 ? ops.findIndex(o => o !== p.c) : ops.indexOf(p.c);
            await v.locator('.previsao .chip').nth(esc).tap();
            if (vez === 3) erradas++; else certas++;
            const ganho = (await salvo()).xp - xp;
            if (ganho !== (vez === 3 ? 0 : 2)) erros.push('XP da previsao: ' + ganho);
            if (!(await v.locator('.previu').count())) erros.push('sem retorno da previsao');
            if (i === 8 && vez === 3) await v.screenshot({ path: path.join(dir, 'j-previu.png') });
          }
        }
        if (modo !== 'calmo') await pg.waitForTimeout(420);
        const masc = await v.evaluate(e => {
          const m = e.querySelector('.mascote'), no = e.querySelector('svg[data-mascote] circle.no.atual');
          const vis = getComputedStyle(m).visibility === 'visible';
          if (vis !== !!no) return 'visivel ' + vis + ', no ' + !!no;
          if (!vis) return '';
          const a = m.getBoundingClientRect(), base = e.getBoundingClientRect();
          if (a.left < base.left || a.right > base.right) return 'fora do quadro';
          for (const x of e.querySelectorAll('svg[data-mascote] circle.no, svg[data-mascote] .selo-f')) {
            const b = x.getBoundingClientRect();
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (w > 5 && h > 5) return 'cobre ' + Math.round(w) + 'x' + Math.round(h) + ' de ' + (x.classList.contains('selo-f') ? 'selo' : x === no ? 'no atual' : 'outro no');
          }
          return 'ok';
        });
        if (masc && masc !== 'ok') erros.push('mascote (' + i + '): ' + masc);
        if (masc === 'ok') mascotes++;
        const est = await v.evaluate(e => {
          const pr = e.querySelector('pre').getBoundingClientRect(), al = (e.querySelector('pre .agora') || e.querySelector('pre')).getBoundingClientRect();
          return [e.querySelector('.controles span').textContent, al.top >= pr.top - 1 && al.bottom <= pr.bottom + 1, document.documentElement.scrollWidth <= innerWidth];
        });
        if (!est[0].startsWith(j + 1 + ' de') || !est[1] || !est[2]) erros.push('treino ' + i + ' visor ' + k + ' passo ' + j + ': ' + est);
      }
    }
    if (i === 10) { // desligar previsoes
      await pg.locator('.marcar input').uncheck();
      await pg.getByText('Outro exemplo').tap();
      const v = pg.locator('.visor').nth(2);
      await v.locator('.prox').tap();
      if (await v.locator('.previsao').count()) erros.push('perguntou com previsoes desligadas');
      await pg.locator('.marcar input').check();
    }
    await pg.getByText('Escolher outro assunto').tap();
  }
  await pg.getByText('Voltar ao início').tap();

  const cantos = await pg.evaluate(() => ['.grande', '.andar', '.nivel'].map(s => {
    const c = getComputedStyle(document.querySelector(s));
    return c.borderTopLeftRadius + ' ' + c.borderTopWidth + ' ' + (c.clipPath !== 'none');
  }));
  if (cantos.some(x => x !== '0px 3px true')) erros.push('cantos: ' + cantos);
  // 3) sobe ate o topo, tocando nos desenhos
  await pg.locator('.nova').tap();
  for (let i = 0; i < 10; i++) {
    if (i === 1) { await pg.locator('.exemplo').tap(); await pg.locator('.exemplo').tap(); }
    const raio = await pg.evaluate(() => [...document.querySelectorAll('.parte,.chip,.op,.visor,.saida')].filter(e => getComputedStyle(e).borderTopLeftRadius !== '0px').length);
    if (raio) erros.push('cantos redondos no andar ' + (i + 1) + ': ' + raio);
    const estrelas = (await salvo()).acertos[i] || 0;
    await responde(i, -1, true);
    if (i === 5) { await pg.locator('.parte').nth(0).scrollIntoViewIfNeeded(); await foto('j-toque.png'); }
    const xp = (await salvo()).xp;
    await corrige();
    const d = await salvo();
    // combo de 3*i+1 a 3*i+3, mais o andar e o bonus sem exemplo
    let esperado = 10 * (i + 1) + (i === 1 ? 0 : 10);
    for (let c = 3 * i + 1; c <= 3 * i + 3; c++) esperado += 5 + Math.min(c, 10);
    if (d.xp - xp !== esperado) erros.push('XP do andar ' + (i + 1) + ': ' + (d.xp - xp) + ' != ' + esperado);
    if ((d.acertos[i] || 0) !== estrelas + (i === 1 ? 0 : 1)) erros.push('estrela do andar ' + (i + 1));
    await largura('certo ' + (i + 1));
    if (i === 6) { await pg.waitForTimeout(900); await pg.locator('.aviso').scrollIntoViewIfNeeded(); await foto('j-certo.png'); }
    await pg.locator('.grande.sobe').tap();
  }
  if (!(await pg.locator('canvas.cena').count())) erros.push('sem cena no topo');
  const total = () => pg.evaluate(() => Number(document.querySelector('.fx').dataset.total || 0));
  const px1 = await total();
  await pg.waitForTimeout(500);
  await foto('j-topo.png');
  await largura('topo');
  const titulo = await texto('h1');
  await pg.waitForTimeout(11000);
  const px2 = await total();
  if (modo === 'calmo' ? px2 !== 0 : px2 - px1 < 100) erros.push('fogos: ' + px1 + ' -> ' + px2);
  if (await pg.locator('.toast').count()) erros.push('aviso nao sumiu');
  await pg.reload();
  await foto('j-inicio-fim.png', true);
  const d = await salvo();
  console.log(titulo, '| XP', d.xp, '| recorde', d.recorde, '| combo', d.melhorCombo, '| medalhas', Object.keys(d.medalhas).join(','));
  console.log('previsoes certas/erradas/puladas:', certas + '/' + erradas + '/' + puladas, '(salvas: ' + d.previsoes + ')',
    '| mascote conferido:', mascotes, '| toques em desenho:', toquesDesenho, '| tentativas', d.tentativas, '| topo', d.gabaritos);
  if (d.previsoes !== certas) erros.push('previsoes salvas');
  console.log('rede:', rede.length, '| erros:', erros.length ? [...new Set(erros)] : 'nenhum');
  await nav.close();
})().catch(e => { console.error('FALHOU', e); process.exit(1); });
