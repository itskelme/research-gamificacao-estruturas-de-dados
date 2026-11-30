# Verificação técnica

Estes testes conferem se a **Torre da P2 está correta e funciona como previsto**. Eles **não medem aprendizagem**. Os resultados abaixo são da versão 0.1.0, de 30/11/2026.

## Resultados

| Teste | O que confere | Resultado |
|---|---|---|
| [`gera.js`](../tests/gera.js) e [`confere.cpp`](../tests/confere.cpp) | Respostas de 9 andares e do assunto extra do treino, comparadas com funções em C compiladas | 20.000 casos idênticos, em 2.000 simulados |
| [`gera.js`](../tests/gera.js) | Kruskal e Prim: custo mínimo por força bruta e ordem de escolha das arestas | 2.000 simulados corretos |
| [`visores.js`](../tests/visores.js) | Se a execução de cada visualizador termina no gabarito, com linhas de código válidas | 16.000 visualizadores e 237.772 quadros, sem divergência |
| [`previsoes.js`](../tests/previsoes.js) | Perguntas de previsão: formato de todas e resposta certa comparada com os gabaritos conferidos, conforme o assunto | 156.246 perguntas, sem divergência |
| [`jogo.js`](../tests/jogo.js) | Jogo completo, treino, XP, sons, toques nos desenhos, cena e mascote | quatro rodadas sem erros |
| [`salvar.js`](../tests/salvar.js) | Progresso salvo ao fechar e reabrir a página | 26 verificações com animações e 25 com movimento reduzido, sem erros |

A verificação extra de `salvar.js` confere a interrupção no meio da correção, que só existe quando há animação.

### Rodadas de `jogo.js`

Todas foram feitas em um celular emulado com Chromium, com toque e sem internet:

| Largura | Tema | Animações |
|---:|---|---|
| 360 px | claro | ligadas |
| 412 px | escuro | ligadas |
| 320 px | escuro | reduzidas |
| 390 px | claro | reduzidas |

Em cada rodada, o robô:

- erra de propósito em cada um dos 10 andares e confere a volta ao andar 1, com valores novos;
- percorre os 11 assuntos do treino, acertando, errando e pulando previsões;
- chega ao topo, respondendo também pelos desenhos;
- confere XP, combo, estrelas, recorde e medalhas;
- procura rolagem horizontal, pedidos de rede e erros de JavaScript.

## Como repetir

É preciso ter Node.js, um compilador de C++ e um Chromium instalado. Os comandos abaixo são para um terminal Bash:

```bash
cd tests
npm install

# 1. respostas comparadas com C; Kruskal e Prim comparados com força bruta
g++ -O1 -o confere confere.cpp
node gera.js ../simulado/simulado-p2.html 2000 .
./confere < in.txt > out.txt
diff --strip-trailing-cr exp.txt out.txt && echo "idêntico"

# 2. visualizadores e previsões
node visores.js ../simulado/simulado-p2.html 1000
node previsoes.js ../simulado/simulado-p2.html 1500

# 3. jogo e progresso salvo: informe o caminho do Chromium
mkdir -p saida
node jogo.js ../simulado/simulado-p2.html /caminho/do/chromium saida light normal 360
node jogo.js ../simulado/simulado-p2.html /caminho/do/chromium saida dark normal 412
node jogo.js ../simulado/simulado-p2.html /caminho/do/chromium saida dark calmo 320
node jogo.js ../simulado/simulado-p2.html /caminho/do/chromium saida light calmo 390
node salvar.js ../simulado/simulado-p2.html /caminho/do/chromium saida normal
node salvar.js ../simulado/simulado-p2.html /caminho/do/chromium saida calmo
```

Os testes lógicos usam sementes fixas, então os simulados gerados são os mesmos. Os testes no navegador sorteiam valores novos a cada rodada. As rodadas com animações podem levar vários minutos.

## De onde vem cada comparação

| Andar | Comparação |
|---|---|
| 1 a 6, 8 e 10 | Funções em C baseadas no material da disciplina, sem as mensagens e com pequenas adaptações para registrar os resultados |
| 7 | Todas as combinações de 5 arestas, para confirmar o custo mínimo, e a ordem de escolha de cada algoritmo |
| 9 | Funções do `heap.c` entregue em um [trabalho em grupo](https://github.com/itskelme/ufsm-si-estrutura-de-dados/tree/main/trabalhos/t2-filas-de-prioridade), com a inserção e a remoção sem a leitura do teclado |
| Treino extra | Funções em C para inverter, imprimir e buscar em uma árvore |

## Problemas encontrados durante os testes

| Problema | Correção |
|---|---|
| A alternativa certa era a mais longa em 57% das questões de múltipla escolha | Os textos foram revisados, e a taxa caiu para 5% (o acaso daria cerca de 25%) |
| Números cobriam a ponta de algumas setas nos grafos direcionados | Os números foram para fora do grafo |
| O mascote encostava em alguns números em telas de 320 px | O mascote foi reposicionado |
| Estilos antigos anulavam os cantos em pixels | A ordem dos estilos foi corrigida, e o teste passou a conferir os cantos |
| Vários avisos cobriam a cena final | As notificações de nível, recorde e medalhas passaram a aparecer uma por vez |

## Limites

- Os testes não mostram se o jogo **ensina**, motiva ou prepara para uma prova.
- Um erro que apareça tanto no jogo quanto na referência pode não ser detectado.
- As explicações e as alternativas sobre conceitos foram revisadas, mas não podem ser comprovadas por um programa.
- O emulador não substitui celulares físicos. Som, vibração e gravação do progresso podem variar entre aparelhos e navegadores.
- Leitores de tela e o uso completo pelo teclado ainda não foram testados.
