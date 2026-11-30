const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const QT = +process.argv[3], dir = process.argv[4];
const src = html.match(/<script id="logica">([\s\S]*?)<\/script>/)[1];
const mod = { exports: {} };
new Function('module', src)(mod);
const Sim = mod.exports;
const inp = [], exp = [], cnt = {};
let longas = 0, mcs = 0;
const soma = k => { cnt[k] = (cnt[k] || 0) + 1; };
const falha = m => { throw new Error(m); };
const t0 = Date.now();

for (let s = 1; s <= QT; s++) {
  const q = Sim.gera(s * 7919);
  if (q.length !== 10 || Sim.temas.length !== 10) falha('nao sao 10');
  q.push(Sim.exemplo(10, null, s * 613)); // extra do treino
  q.forEach((x, i) => {
    const onde = ' q' + (i + 1) + ' seed ' + s * 7919;
    if (x.partes.length !== 3) falha('partes' + onde);
    x.partes.forEach(p => {
      if (!Sim.confere(p, p.tipo === 'num' ? String(p.certa) : p.certa)) falha('gabarito rejeitado' + onde);
      if (p.tipo === 'seq') {
        if (new Set(p.opcoes).size !== p.opcoes.length) falha('chip repetido' + onde);
        p.certa.forEach(c => { if (!p.opcoes.includes(c)) falha('chip ausente' + onde); });
        if (p.certa.length > 1 && Sim.confere(p, p.certa.slice().reverse())) falha('aceitou invertido' + onde);
        if (Sim.confere(p, p.certa.slice(1))) falha('aceitou incompleto' + onde);
      }
      if (p.tipo === 'num' && Sim.confere(p, String(p.certa + 1))) falha('aceitou errado' + onde);
      if (p.tipo === 'mc') {
        if (p.opcoes.length !== 4 || new Set(p.opcoes).size !== 4) falha('mc' + onde);
        for (let k = 0; k < 4; k++) if (Sim.confere(p, k) !== (k === p.certa)) falha('mc confere' + onde);
        mcs++;
        const L = p.opcoes.map(o => o.length);
        if (L[p.certa] === Math.max(...L)) longas++;
      }
    });
    if (/undefined|NaN|\[object/.test(x.enunciado + x.explica + x.modelo + x.partes.map(p => p.pergunta).join()))
      falha('texto quebrado' + onde);
  });

  let d = q[0].dados;
  inp.push('D ' + d.ops.map(o => o.op + (o.v ? ' ' + o.v : '')).join(' '));
  exp.push(['D', d.ini, ...d.itens].join(' '));
  d = q[1].dados;
  inp.push(['M', d.qual, d.pre.length, ...d.pre, ...d.sim].join(' '));
  exp.push('M ' + d.valor);
  soma('misterio_' + d.qual);
  d = q[2].dados;
  inp.push(['T', d.qual, d.pre.length, ...d.pre, ...d.sim].join(' '));
  exp.push(['T', ...d.saida].join(' '));
  soma('percurso_' + d.qual);
  d = q[3].dados;
  inp.push(['B', d.vals.length, ...d.vals, d.alvo].join(' '));
  exp.push(['B', ...d.pre].join(' '));
  d = q[4].dados;
  inp.push(['E', d.pre.length, ...d.pre, ...d.sim].join(' '));
  exp.push(['E', ...d.raizes, d.ret].join(' '));
  soma('ehABB_' + d.ret);
  if (d.sim.every((v, i) => !i || d.sim[i - 1] < v) !== d.ret) falha('ehABB x simetrica');
  d = q[5].dados;
  inp.push('G ' + d.m.flat().join(' '));
  exp.push('G ' + d.cinza.join(' ') + ' | ' + d.preto.join(' ') + ' | ' + d.largura.join(' '));

  d = q[7].dados;
  inp.push(['F', d.qual, d.f1.length, ...d.f1, d.f2.length, ...d.f2].join(' '));
  exp.push('F ' + d.fim);
  soma('filas_' + d.qual);
  d = q[8].dados;
  inp.push(['H', d.h.length, ...d.h, d.x].join(' '));
  exp.push('H ' + d.ins.join(' ') + ' | ' + d.rem.join(' '));
  for (const v of [d.h, d.ins, d.rem]) v.forEach((y, i) => { if (i && v[(i - 1) >> 1] < y) falha('nao e heap'); });
  d = q[9].dados;
  inp.push(['R', d.ops.length, ...d.ops.flat(), d.V, d.W].join(' '));
  exp.push('R ' + d.adj.join(' ') + ' | ' + d.grau);
  d = q[10].dados;
  inp.push(['I', d.cresce ? 'cresc' : 'decr', d.pre.length, ...d.pre, ...d.sim, d.x].join(' '));
  exp.push('I ' + d.inv.join(' ') + ' | ' + d.saida.join(' ') + ' | ' + d.caminho.join(' ') + ' ' + (d.achou ? 'achou' : 'NULL'));
  soma('inverter_' + (d.cresce ? 'cresc' : 'decr'));

  // AGM: forca bruta em todas as combinacoes de 5 arestas
  d = q[6].dados;
  soma('agm_' + d.alg);
  const V = 'ABCDEF', es = d.es;
  let best = Infinity;
  for (let b = 0; b < 512; b++) {
    const c = es.filter((_, i) => (b >> i) & 1);
    if (c.length !== 5) continue;
    const pai = [0, 1, 2, 3, 4, 5];
    const raiz = x => (pai[x] === x ? x : raiz(pai[x]));
    let ok = true;
    for (const e of c) {
      const a = raiz(V.indexOf(e.u)), z = raiz(V.indexOf(e.v));
      if (a === z) { ok = false; break; }
      pai[a] = z;
    }
    if (ok) best = Math.min(best, c.reduce((t, e) => t + e.p, 0));
  }
  const peso = l => l.map(x => +x.match(/\((\d+)\)/)[1]);
  const total = l => peso(l).reduce((a, b) => a + b, 0);
  if (best !== d.total || total(d.kruskal) !== best || total(d.prim) !== best) falha('AGM nao minima');
  if (peso(d.kruskal).some((x, i, a) => i && a[i - 1] > x)) falha('ordem kruskal');
  const dentro = new Set(['A']);
  for (const a of d.prim) {
    const u = a[0], v = a[2];
    const corte = es.filter(e => dentro.has(e.u) !== dentro.has(e.v)).map(e => e.p);
    if (dentro.has(u) === dentro.has(v) || Math.min(...corte) !== peso([a])[0]) falha('passo prim');
    dentro.add(u); dentro.add(v);
  }
}
fs.writeFileSync(dir + '/in.txt', inp.join('\n') + '\n');
fs.writeFileSync(dir + '/exp.txt', exp.join('\n') + '\n');
console.log('provas:', QT, '| casos para o C:', inp.length, '| ms por prova:', ((Date.now() - t0) / QT).toFixed(2));
console.log(JSON.stringify(cnt));
console.log('alternativa certa e a mais longa em', (100 * longas / mcs).toFixed(0) + '% (acaso = 25%)');
