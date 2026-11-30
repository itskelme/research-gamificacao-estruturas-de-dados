// fecha e reabre a pagina em varios momentos e confere o que ficou salvo
const { chromium } = require('playwright-core');
const path = require('path');
const { pathToFileURL } = require('url');
const [, , arquivo, exe, dir, modo] = process.argv;

(async () => {
  const nav = await chromium.launch({ executablePath: exe });
  const opts = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, offline: true,
    reducedMotion: modo === 'calmo' ? 'reduce' : 'no-preference' };
  const erros = [], feitos = [];
  const ok = (c, m) => { (c ? feitos : erros).push(m); };
  const url = pathToFileURL(arquivo).href;

  const abre = async (ctx, antes) => {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => erros.push('pagina: ' + e));
    await pg.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {}, { once: true });
      let s; // guarda as questoes assim que Sim existir
      Object.defineProperty(window, 'Sim', { configurable: true, get: () => s, set: v => {
        s = v; const g = v.gera; v.gera = x => (window.__q = g(x));
      } });
    });
    if (antes) await pg.addInitScript(antes);
    await pg.goto(url);
    return pg;
  };
  const ctx = await nav.newContext(opts);
  let pg = await abre(ctx);
  const salvo = () => pg.evaluate(() => JSON.parse(localStorage.getItem('simulado-p2-10')));
  const onde = () => pg.locator('#onde').innerText();
  const placar = () => pg.locator('#placar').innerText();
  const reabre = async () => { await pg.close(); pg = await abre(ctx); };
  const gab = i => pg.evaluate(k => window.__q[k].partes.map(p => ({ tipo: p.tipo, opcoes: p.opcoes, certa: p.certa })), i);
  const responde = async (i, errar) => {
    const partes = await gab(i);
    for (let p = 0; p < partes.length; p++) {
      const cx = pg.locator('.parte').nth(p), q = partes[p], mal = errar === p;
      if (q.tipo === 'seq') for (const c of (mal ? q.certa.slice().reverse() : q.certa)) await cx.locator('.chip').nth(q.opcoes.indexOf(c)).tap();
      else if (q.tipo === 'num') await cx.locator('input').fill(String(q.certa + (mal ? 1 : 0)));
      else await cx.locator('.op').nth(mal ? (q.certa + 1) % 4 : q.certa).tap();
    }
  };
  const marcado = () => pg.evaluate(() => [...document.querySelectorAll('.parte')].map(p => {
    const s = p.querySelector('.saida'), n = p.querySelector('input[type=text]');
    return s ? [...s.querySelectorAll('span')].map(x => x.textContent).join('|') : n ? n.value
      : [...p.querySelectorAll('.op')].findIndex(o => o.getAttribute('aria-pressed') === 'true');
  }));
  const passa = async i => {
    await responde(i, -1);
    await pg.locator('.responder').tap();
    await pg.locator('.grande.sobe').waitFor();
  };

  // 1) respostas marcadas e nao enviadas, nos 10 andares, com a pagina fechada em cada um
  ok((await pg.locator('.continua').count()) === 0, 'sem subida, nao oferece continuar');
  await pg.locator('.nova').tap();
  for (let i = 0; i < 10; i++) {
    await responde(i, -1);
    const antes = [JSON.stringify(await gab(i)), JSON.stringify(await marcado()), await placar()];
    const s1 = await salvo();
    await reabre();
    if (i === 3) await pg.screenshot({ path: path.join(dir, 's-inicio.png') });
    const txt = await pg.locator('.continua').innerText();
    if (txt !== 'Continuar no andar ' + (i + 1)) erros.push('botao continuar: ' + txt);
    await pg.locator('.continua').tap();
    const dep = [JSON.stringify(await gab(i)), JSON.stringify(await marcado()), await placar()];
    ['questao', 'respostas', 'placar'].forEach((n, k) => { if (antes[k] !== dep[k]) erros.push(n + ' mudou no andar ' + (i + 1) + ': ' + antes[k] + ' / ' + dep[k]); });
    if ((await onde()) !== 'Andar ' + (i + 1) + ' de 10') erros.push('andar errado ' + (await onde()));
    if (await pg.locator('.responder').isDisabled()) erros.push('Responder travado depois de voltar, andar ' + (i + 1));
    if ((await salvo()).tentativas !== s1.tentativas) erros.push('continuar contou tentativa');
    await pg.locator('.responder').tap();
    await pg.locator('.grande.sobe').waitFor();
    if (i < 9) await pg.locator('.grande.sobe').tap();
  }
  ok(true, '10 andares fechados e reabertos com as mesmas questoes e respostas');
  // fecha depois do andar 10, antes de tocar em "Chegar ao topo"
  let a = await salvo();
  await reabre();
  ok((await pg.locator('.continua').innerText()) === 'Chegar ao topo', 'fechar antes do topo: oferece chegar ao topo');
  await pg.locator('.continua').tap();
  let d = await salvo();
  ok(d.gabaritos === a.gabaritos + 1 && d.xp === a.xp + 200 && d.subida === null, 'topo contado uma vez (XP +' + (d.xp - a.xp) + ')');
  ok(d.melhorCombo === 30 && d.medalhas.sozinho === true, 'combo 30 e medalha sem ajuda mesmo reabrindo a pagina');
  await reabre();
  ok((await pg.locator('.continua').count()) === 0 && (await salvo()).gabaritos === d.gabaritos, 'reabrir depois do topo nao repete o premio');

  // 2) recarregar logo depois de errar nao salva da queda
  await pg.locator('.nova').tap();
  await passa(0);
  await pg.locator('.grande.sobe').tap();
  await responde(1, 2);
  a = await salvo();
  await pg.locator('.responder').tap();
  await reabre();
  d = await salvo();
  ok((await pg.locator('.continua').count()) === 0 && d.subida === null && (d.quedas[1] || 0) === (a.quedas[1] || 0) + 1, 'recarregar durante a correcao de um erro: a queda vale');

  // 3) fechar durante a correcao de uma questao certa: o andar vale uma vez
  await pg.locator('.nova').tap();
  await responde(0, -1);
  a = await salvo();
  await pg.locator('.responder').tap();
  await reabre();
  if (modo !== 'calmo') ok((await salvo()).subida.certa === true, 'correcao interrompida fica marcada');
  ok((await pg.locator('.continua').innerText()) === 'Continuar no andar 2', 'correcao certa interrompida: continua no andar 2');
  await pg.locator('.continua').tap();
  d = await salvo();
  ok((await onde()) === 'Andar 2 de 10' && d.acertos[0] === a.acertos[0] + 1 && d.subida.combo === 3, 'andar, estrela e combo contados uma vez');
  await reabre();
  await pg.locator('.continua').tap();
  ok((await salvo()).acertos[0] === d.acertos[0] && (await salvo()).xp === d.xp, 'continuar de novo nao da premio extra');

  // 4) exemplo aberto, treino do mesmo andar e pausa
  await pg.locator('.exemplo').tap();
  await reabre();
  ok((await salvo()).subida.ajudas[1] === true, 'exemplo aberto continua marcado depois de fechar');
  await pg.locator('.continua').tap();
  await passa(1);
  ok(!(await pg.locator('.ganho').innerText()).includes('Sem exemplo'), 'andar com exemplo nao ganha o bonus');
  await pg.locator('.pausa').tap();
  ok((await pg.locator('.continua').innerText()) === 'Continuar no andar 3', 'pausar depois de passar leva ao proximo andar');
  await pg.locator('.andar').nth(7).tap(); // andar 3
  ok((await salvo()).subida.ajudas[2] === true && (await pg.getByText('Sua subida está parada neste andar').count()) === 1, 'treinar o andar parado conta como ajuda');
  await pg.getByText('Voltar ao início').tap();
  await pg.locator('.andar').nth(5).tap(); // andar 5
  ok(!(await salvo()).subida.ajudas[4], 'treinar outro andar nao conta');
  await pg.getByText('Voltar ao início').tap();
  await pg.locator('.continua').tap();
  ok((await placar()).startsWith('Combo 6'), 'combo volta depois da pausa: ' + (await placar()));
  await pg.locator('.pausa').tap();
  a = await salvo();
  await pg.locator('.nova').tap();
  ok((await onde()) === 'Andar 1 de 10' && (await salvo()).tentativas === a.tentativas + 1, 'recomecar abandona a subida e conta tentativa');

  // 5) dados estragados ou de outra versao
  for (const [nome, mexe] of [
    ['questoes de outra versao', 's => { s.subida.marca = 1; }'], ['andar invalido', 's => { s.subida.atual = 99; }'],
    ['semente invalida', 's => { s.subida.seed = "x"; }'], ['subida nao e objeto', 's => { s.subida = 5; }']]) {
    await pg.evaluate(m => {
      const s = JSON.parse(localStorage.getItem('simulado-p2-10'));
      eval(m)(s);
      localStorage.setItem('simulado-p2-10', JSON.stringify(s));
    }, mexe);
    const xp = (await salvo()).xp;
    await reabre();
    ok((await pg.locator('.continua').count()) === 0 && (await salvo()).xp === xp, nome + ': descarta so a subida');
    await pg.locator('.nova').tap();
  }
  await pg.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('simulado-p2-10'));
    s.subida.resp = [[0, 0, 99], 'abc', { x: 1 }];
    s.subida.ajudas = 'x';
    localStorage.setItem('simulado-p2-10', JSON.stringify(s));
  });
  await reabre();
  await pg.locator('.continua').tap();
  ok(await pg.locator('.responder').isDisabled(), 'respostas estragadas sao ignoradas');
  await pg.evaluate(() => localStorage.setItem('simulado-p2-10', '{quebrado'));
  await reabre();
  ok((await pg.locator('.nova').count()) === 1, 'texto invalido no localStorage nao trava o jogo');
  await ctx.close();

  // 6) navegador que nao deixa salvar
  const ctx2 = await nav.newContext(opts);
  pg = await abre(ctx2, () => { Storage.prototype.setItem = () => { throw new Error('bloqueado'); }; });
  ok((await pg.locator('.sem-salvar').count()) === 1, 'avisa quando nao da para salvar');
  await pg.screenshot({ path: path.join(dir, 's-sem-salvar.png') });
  await pg.locator('.nova').tap();
  await passa(0);
  ok((await pg.locator('.grande.sobe').innerText()) === 'Subir para o andar 2', 'sem salvar, o jogo funciona mesmo assim');
  await ctx2.close();

  console.log(feitos.map(x => '  ok: ' + x).join('\n'));
  console.log('erros:', erros.length ? [...new Set(erros)] : 'nenhum');
  await nav.close();
})().catch(e => { console.error('FALHOU', e); process.exit(1); });
