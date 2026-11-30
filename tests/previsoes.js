// confere as perguntas de previsao contra os gabaritos que ja batem com o C
const fs = require('fs');
const mod = { exports: {} };
new Function('module', fs.readFileSync(process.argv[2], 'utf8').match(/<script id="logica">([\s\S]*?)<\/script>/)[1])(mod);
const Sim = mod.exports, QT = +process.argv[3];
const falha = m => { throw new Error(m); };
let total = 0, primeira = 0, livres = 0;
const porTitulo = {};

for (let s = 1; s <= QT; s++) {
  const q = Sim.gera(s * 15485863 % 4294967291);
  q.push(Sim.exemplo(10, null, s * 919));
  const onde = ' (caso ' + s + ')';
  const igual = (a, b, n) => { if (String(a) !== String(b)) falha(n + onde + ': ' + a + ' != ' + b); };
  const P = (i, v, filtro) => q[i].visores[v].quadros.map(x => x.prev).filter(p => p && (!filtro || p.t.includes(filtro)));
  q.forEach((x, i) => x.antes.concat(x.visores).forEach(v => {
    let n = 0;
    v.quadros.forEach((k, j) => {
      const p = k.prev;
      if (!p) return;
      if (j > 0) n++;
      total++;
      if (!p.ops.includes(p.c)) falha('certa fora das opcoes q' + (i + 1) + onde + JSON.stringify(p));
      if (p.ops.length < 2 || p.ops.length > 4 || new Set(p.ops).size !== p.ops.length) falha('opcoes q' + (i + 1) + JSON.stringify(p));
      if (/undefined|NaN|\[object|null|<|>(?!\w)/.test((p.t + p.ops.join()).replace(/->/g, ''))) falha('texto q' + (i + 1) + JSON.stringify(p));
      if (p.ops.some(o => /^-/.test(o))) falha('opcao negativa q' + (i + 1) + JSON.stringify(p));
    });
    (porTitulo[v.titulo] = porTitulo[v.titulo] || []).push(n);
  }));

  // 1: refaz a fila com as respostas das previsoes de insercao
  const d = q.map(x => x.dados);
  let f = [], ini = 0;
  const prevs = P(0, 0);
  let ip = 0;
  d[0].ops.forEach(o => {
    const ins = o.op.startsWith('insere');
    const nome = 'fila2_' + o.op + '(f' + (ins ? ', ' + o.v : '') + ')';
    const p = prevs[ip] && prevs[ip].t.startsWith(nome + ':') ? prevs[ip++] : null;
    if (ins && !p) falha('insercao sem previsao' + onde);
    if (o.op === 'insere_fim') { igual(p.c, (ini + f.length) % 5, 'deque fim'); f.push(o.v); }
    if (o.op === 'insere_ini') { ini = (ini + 4) % 5; igual(p.c, ini, 'deque ini'); f.unshift(o.v); }
    if (o.op === 'retira_ini') { const v = f.shift(); ini = (ini + 1) % 5; if (p) igual(p.c, v, 'retira ini'); }
    if (o.op === 'retira_fim') { const v = f.pop(); if (p) igual(p.c, v, 'retira fim'); }
  });
  igual(ip, prevs.length, 'previsoes do deque');
  // 2: a ultima previsao e o retorno da raiz
  igual(P(1, 0).pop().c, d[1].valor, 'retorno da raiz');
  // 3: entradas seguem a pre-ordem; prints seguem a saida
  const entra = P(2, 0, 'entra agora').map(p => p.c);
  igual(entra, d[2].pre.slice(1).slice(0, entra.length), 'entradas');
  const tela = P(2, 0, 'aparece na tela').map(p => p.c);
  let cursor = -1;
  tela.forEach(x => { const k = d[2].saida.map(String).indexOf(x); if (k <= cursor) falha('ordem dos prints' + onde); cursor = k; });
  // 4: antecessor, e os casos terminam em folha ou um filho
  igual(P(3, 0, 'vai subir')[0].c, d[3].pred, 'antecessor');
  const casos = P(3, 0, 'Qual caso').map(p => p.c[5]);
  if (casos.length !== 2 || casos[0] !== '3' || !'12'.includes(casos[1])) falha('casos ' + casos + onde);
  // 5: so a ultima resposta pode ser Sim, e so quando nao e ABB
  const testes = P(4, 0).map(p => p.c);
  igual(testes.filter(x => x === 'Sim').length, d[4].ret ? 0 : 1, 'ehABB');
  if (!d[4].ret) igual(testes[testes.length - 1], 'Sim', 'ehABB fim');
  // 6: quem entra pelas arestas + inicios = todos os vertices
  const sim6 = P(5, 0).filter(p => p.c === 'Sim').map(p => p.t.match(/adjacente é o (\d)/)[1]);
  igual(sim6, d[5].cinza.filter(v => sim6.includes(String(v))), 'profundidade');
  const ini6 = q[5].visores[0].quadros.filter(x => x.nota.startsWith('No segundo for')).length;
  igual(sim6.length + ini6, 6, 'profundidade total');
  const sim6l = P(5, 1, 'entra na fila').filter(p => p.c === 'Sim').map(p => p.t.match(/adjacente é o (\d)/)[1]);
  igual(sim6l, d[5].largura.filter(v => sim6l.includes(String(v))), 'largura');
  const sai = P(5, 1, 'sai da fila').map(p => p.c);
  igual(sai, d[5].largura.filter(v => sai.includes(String(v))), 'ordem de saida');
  // 7
  if (d[6].alg === 'K') igual(P(6, 0).filter(p => p.c === 'Escolhe').map(p => p.t.slice(7).split(':')[0]), d[6].kruskal, 'kruskal');
  else {
    const pr = P(6, 0).map(p => p.c);
    igual(pr, d[6].prim.filter(x => pr.includes(x)), 'prim');
    if (pr.length < 3) falha('prim com poucas previsoes');
  }
  // 8
  const fp = P(7, 0).map(p => p.c);
  if (d[7].qual === 'ordenar') {
    const todos = d[7].f1.concat(d[7].f2).sort((a, b) => a - b);
    igual(fp, todos.slice(0, fp.length), 'ordenar');
  } else {
    const alt = [];
    for (let k = 0; k < Math.min(d[7].f1.length, d[7].f2.length); k++) alt.push(d[7].f1[k], d[7].f2[k]);
    igual(fp, alt, 'combina');
  }
  // 9: refaz as trocas a partir das respostas
  let h = d[8].h.concat([d[8].x]), i = h.length - 1;
  P(8, 0, 'upHeap').forEach(p => {
    const up = (i - 1) >> 1, troca = h[i] > h[up];
    igual(p.c, troca ? 'Troca com o pai' : 'Para', 'upheap');
    if (troca) { [h[i], h[up]] = [h[up], h[i]]; i = up; }
  });
  igual(h, d[8].ins, 'heap depois do insere');
  igual(P(8, 0, 'vai para a raiz')[0].c, h[h.length - 1], 'raiz');
  h[0] = h.pop(); i = 0;
  P(8, 0, 'Com quem').forEach(p => {
    if (p.c === 'Não troca') return;
    const j = h.indexOf(+p.c);
    if ((j - 1) >> 1 !== i) falha('downheap nao e filho' + onde);
    [h[i], h[j]] = [h[j], h[i]]; i = j;
  });
  igual(h, d[8].rem, 'heap depois do remove');
  // 10
  igual(P(9, 0, 'entra na lista').map((p, j) => (p.c === 'Sim' ? j : -1)).filter(j => j >= 0), d[9].adj, 'adjacentes');
  igual(+P(9, 0, 'saem')[0].c + +P(9, 0, 'chegam')[0].c, d[9].grau, 'grau');
  igual(P(9, 0, 'o que muda').map(p => p.c === 'Nada muda').sort(), [false, true], 'remocoes');
  // extra
  const lados = q[10].visores[2].quadros.map(x => x.prev).filter(Boolean).map(p => p.c);
  igual(lados.length, d[10].caminho.length, 'busca');
  lados.forEach((l, k) => igual(l, d[10].caminho[k] > d[10].x ? 'Esquerda' : 'Direita', 'lado da busca'));
}
console.log('casos:', QT, '| previsoes conferidas:', total);
Object.keys(porTitulo).forEach(t => {
  const v = porTitulo[t];
  console.log('  ' + t + ': ' + Math.min(...v) + ' a ' + Math.max(...v) + ' perguntas');
});
