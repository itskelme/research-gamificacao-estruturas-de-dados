# Gamificação em Estruturas de Dados: pesquisa inicial com harness de aprendizagem

> Ensaio acadêmico exploratório sobre **gamificação no ensino de disciplinas técnicas**, com um jogo educacional de **Estruturas de Dados em C** que roda no celular, sem internet. É um produto do [gamified-learning-harness](https://github.com/itskelme/gamified-learning-harness).

**[▶ Jogar agora](https://itskelme.github.io/research-gamificacao-estruturas-de-dados/)**

[English version](README.en.md) · [Ensaio](docs/ENSAIO.md) · [Decisões de design](docs/DESIGN.md) · [Verificação](docs/VERIFICACAO.md) · [Referências](docs/REFERENCIAS.md)

**Contexto:** UFSM · Sistemas de Informação · Estruturas de Dados "A" (ELC1066) · Profª Deise de Brum Saccol · 2026/2

**Situação:** pesquisa inicial. Não houve estudo com participantes, e nenhum efeito na aprendizagem foi medido.

![Quatro telas do jogo no celular: início com o personagem na torre, queda depois de um erro, visualizador de remoção em árvore binária de busca e chegada ao topo](docs/img/telas.png)

*Telas com dados de demonstração.*

## Sobre

Como transformar a preparação para uma prova de código em **prática ativa**, sem perder o rigor do conteúdo? Este repositório explora essa pergunta com um caso concreto: a **Torre da P2**, um jogo para praticar a **leitura e a explicação de código em C** em filas, árvores e grafos.

As decisões seguem as regras do `gamified-learning-harness`, um conjunto de regras, formatos e skills para criar material de estudo interativo. O [ensaio](docs/ENSAIO.md) apresenta a fundamentação, o método, os limites e uma proposta de estudo com participantes.

## O jogo

[`simulado/simulado-p2.html`](simulado/simulado-p2.html) é um arquivo HTML único, sem dependências.

- **Torre de 10 andares:** cada andar é uma questão com 3 partes. Quem erra uma parte volta ao início, com **valores novos**.
- **Visualizador de algoritmos:** mostra a execução passo a passo, com a linha atual do código marcada. Nas questões, ele só aparece depois da resposta.
- **Treino com previsões:** antes de vários passos, o jogo pergunta o que vai acontecer.
- **Respostas no desenho:** em parte das questões, dá para tocar em nós, vértices, arestas e elementos da fila.
- **Progresso salvo no navegador (`localStorage`):** XP, nível, estrelas, medalhas e recorde, além da subida em andamento com as respostas já marcadas.
- **Pixel art e sons 8-bit originais**, gerados pelo próprio código. O som pode ser desligado, e as animações respeitam a opção de reduzir movimento.
- **Sem cronômetro, ranking ou bônus por velocidade.**

### Conteúdo

| Andar | Assunto |
|---|---|
| 1 | Fila dupla (deque) em vetor circular |
| 2 | Recursão em árvore binária |
| 3 | Montagem e percursos: pré-ordem, ordem simétrica e pós-ordem |
| 4 | Remoção em árvore binária de busca (ABB) |
| 5 | Verificar se uma árvore é ABB |
| 6 | Busca em profundidade (DFS) e em largura (BFS) |
| 7 | Árvore de amplitude mínima: Kruskal e Prim |
| 8 | Combinar filas e juntar filas ordenadas |
| 9 | Heap binário de máximo (fila de prioridade) |
| 10 | Matriz de adjacência, vértices adjacentes e grau |
| Treino | Inverter uma ABB, imprimir e buscar |

## Como jogar

**On-line:** abra <https://itskelme.github.io/research-gamificacao-estruturas-de-dados/> no celular ou no computador.

**Sem internet:** baixe [`simulado/simulado-p2.html`](simulado/simulado-p2.html) e abra o arquivo em um navegador. Em alguns celulares, a prévia do aplicativo de arquivos não executa o jogo.

O progresso fica salvo no navegador usado. A versão on-line e o arquivo baixado têm progressos separados.

## Relação com o gamified-learning-harness

| | |
|---|---|
| **O que vem do harness** | As [regras de design](https://github.com/itskelme/gamified-learning-harness/blob/main/references/design-rules.md) e o preset [`strict-kelme`](https://github.com/itskelme/gamified-learning-harness/blob/main/rules/presets/strict-kelme.json), que recomeça tudo com números novos |
| **O que foi feito para este caso** | O jogo, os geradores de questões, os visualizadores, a arte, os sons e os testes |
| **O que não foi usado** | O motor, o esquema de lição e o build do harness |

As regras seguidas, adaptadas e não atendidas estão em [Decisões de design](docs/DESIGN.md).

## O que foi verificado

Os testes são **técnicos**: conferem se o jogo está correto, não se ele ensina melhor.

| Verificação | Resultado |
|---|---|
| Respostas comparadas com funções em C compiladas | 20.000 casos idênticos, em 2.000 simulados |
| Kruskal e Prim comparados com força bruta | custo mínimo e ordem corretos nos 2.000 simulados |
| Perguntas de previsão comparadas com as respostas conferidas | 156.246 sem divergência |
| Jogo completo em celular emulado, sem internet | sem erros em quatro rodadas (320, 360, 390 e 412 px) |
| Fechar e reabrir a página em vários momentos | 26 verificações sem erros |

O método, os comandos e os limites estão em [Verificação](docs/VERIFICACAO.md).

## Estrutura do projeto

| Caminho | Conteúdo |
|---|---|
| [`simulado/`](simulado) | O jogo, em um arquivo HTML |
| [`index.html`](index.html) | Página inicial do site, que leva ao jogo |
| [`docs/ENSAIO.md`](docs/ENSAIO.md) | Ensaio: resumo, fundamentação, método, limites e próximos passos |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Cada regra do harness e como ela aparece no jogo |
| [`docs/VERIFICACAO.md`](docs/VERIFICACAO.md) | Testes, resultados e como repetir |
| [`docs/REFERENCIAS.md`](docs/REFERENCIAS.md) | Literatura e material da disciplina |
| [`tests/`](tests) | Scripts de teste em JavaScript e C++ |
| [`CITATION.cff`](CITATION.cff) | Dados para citação |

## Vínculo acadêmico e material da disciplina

O autor é estudante de **Sistemas de Informação da Universidade Federal de Santa Maria (UFSM)**. O trabalho surgiu durante o estudo para a segunda prova de **Estruturas de Dados "A" (ELC1066)**, ministrada pela Profª Deise de Brum Saccol em 2026/2.

- **Códigos:** os trechos da disciplina foram publicados com autorização da professora. Isso não significa que ela tenha orientado, revisado ou endossado este trabalho.
- **Material protegido:** slides, listas e gabaritos protegidos por senha são citados nas [referências](docs/REFERENCIAS.md), mas **não são distribuídos aqui**.
- **Heap:** o código vem de um trabalho em grupo da disciplina. Os autores estão no [repositório original](https://github.com/itskelme/ufsm-si-estrutura-de-dados/tree/main/trabalhos/t2-filas-de-prioridade).
- **Instituição:** este repositório não representa a posição da UFSM.

Outros estudos da graduação estão em [ufsm-si](https://github.com/itskelme/ufsm-si).

## Como citar

> SANTOS DA SILVA, Diego Kelme. **Gamificação guiada por harness em disciplinas técnicas: ensaio exploratório com Estruturas de Dados**. Versão 0.1.0. 2026. Disponível em: <https://github.com/itskelme/research-gamificacao-estruturas-de-dados>.

O GitHub também gera a citação pelo botão **Cite this repository**, com os dados de [`CITATION.cff`](CITATION.cff).

## Autor

Diego Kelme Santos da Silva, [@itskelme](https://github.com/itskelme)

## Licença

Textos, jogo, arte e testes originais: [CC BY-NC 4.0](LICENSE). Os códigos da disciplina, o código do trabalho em grupo e as obras citadas pertencem aos seus autores e **não fazem parte dessa licença**.
