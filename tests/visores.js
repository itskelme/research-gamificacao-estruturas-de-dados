// confere os visualizadores: o estado final de cada um tem que bater com o gabarito (que ja bate com o C)
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const QT = +process.argv[3];
const mod = { exports: {} };
new Function('module', html.match(/<script id="logica">([\s\S]*?)<\/script>/)[1])(mod);
const Sim = mod.exports;
const falha = m => { throw new Error(m); };
let quadros = 0, maior = 0, visores = 0;
const maxPorTema = {};

function checa(v, onde) {
  visores++;
  if (!v.quadros.length) falha('sem quadros' + onde);
  quadros += v.quadros.length;
  maior = Math.max(maior, v.quadros.length);
  maxPorTema[v.titulo] = Math.max(maxPorTema[v.titulo] || 0, v.quadros.length);
  v.quadros.forEach((q, i) => {
    if (!q.l.length && !q.semLinha) falha('quadro sem linha ' + i + onde);
    q.l.forEach(l => { if (!(l >= 0 && l < v.cod.length)) falha('linha invalida' + onde); });
    const t = q.nota + q.fig + q.extra;
    if (/undefined|NaN|\[object|null/.test(t)) falha('quadro quebrado ' + i + onde + ': ' + t.match(/.{30}(undefined|NaN|\[object|null).{20}/));
    if (/->/.test(q.nota.replace(/<[^>]*>/g, '')) && !/-&gt;|->/.test(q.nota)) falha('escape' + onde);
    if (!q.fig.startsWith('<svg')) falha('sem desenho' + onde);
  });
}

for (let s = 1; s <= QT; s++) {
  const q = Sim.gera(s * 104729);
  q.push(Sim.exemplo(10, null, s * 613));
  const d = q.map(x => x.dados), onde = ' seed ' + s * 104729;
  q.forEach((x, i) => {
    x.antes.concat(x.visores).forEach(v => checa(v, ' q' + (i + 1) + onde));
    x.partes.forEach(p => {
      if (!p.espelho) return;
      [[], p.certa.slice(0, 1), p.certa].forEach(r => {
        const e = p.espelho(r);
        if (/undefined|NaN|\[object/.test(e)) falha('espelho quebrado q' + (i + 1) + onde);
      });
    });
    if (!x.lembrar) falha('sem lembrar');
    const ex = Sim.exemplo(i, x.variante, s * 31 + i);
    if (ex.variante !== x.variante) falha('exemplo de outra variante');
  });
  const igual = (a, b, n) => { if (a !== b) falha(n + onde + '\n  visor:    ' + a + '\n  gabarito: ' + b); };
  igual(q[0].visores[0].fim, [d[0].ini, ...d[0].itens].join(' '), 'deque');
  igual(q[1].visores[0].fim, String(d[1].valor), 'misterio');
  igual(q[2].antes[0].fim, d[2].pre.join(' '), 'montagem');
  igual(q[2].visores[0].fim, d[2].saida.join(' '), 'percurso');
  igual(q[3].visores[0].fim, d[3].pre.join(' '), 'remocao');
  igual(q[4].visores[0].fim, d[4].raizes.join(' ') + ' ' + d[4].ret, 'ehABB');
  igual(q[5].visores[0].fim, d[5].cinza.join(' ') + ' | ' + d[5].preto.join(' '), 'profundidade');
  igual(q[5].visores[1].fim, d[5].largura.join(' '), 'largura');
  igual(q[7].visores[0].fim, d[7].fim, 'filas');
  igual(q[8].visores[0].fim, d[8].ins.join(' ') + ' | ' + d[8].rem.join(' '), 'heap');
  igual(q[9].visores[0].fim, d[9].adj.join(' ') + ' | ' + d[9].grau, 'representacao');
  igual(q[10].visores[0].fim, d[10].inv.join(' '), 'inverter');
  igual(q[10].visores[1].fim, d[10].saida.join(' '), 'imprime');
  igual(q[10].visores[2].fim, d[10].caminho.join(' '), 'busca');
  igual(q[6].visores[0].fim, (d[6].alg === 'K' ? d[6].kruskal : d[6].prim).join(' '), 'agm');
}
console.log('provas:', QT, '| visores:', visores, '| quadros:', quadros, '| maior visor:', maior, 'passos');
console.log('maximo por tipo:', JSON.stringify(maxPorTema));
console.log('todos os visores terminam no gabarito');
