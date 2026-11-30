# Gamificação guiada por harness em disciplinas técnicas: ensaio exploratório com Estruturas de Dados

**Autor:** Diego Kelme Santos da Silva
**Vínculo:** estudante de Sistemas de Informação, Universidade Federal de Santa Maria (UFSM)
**Contexto:** Estruturas de Dados "A" (ELC1066), Profª Deise de Brum Saccol, 2026/2
**Versão:** 0.1.0, 30 de novembro de 2026
**Natureza:** ensaio e pesquisa inicial, sem participantes e sem revisão por pares

## Resumo

Este ensaio explora como um conjunto de regras de design para aprendizagem, organizado como um *harness*, pode orientar a criação de um jogo para uma disciplina técnica. O caso é um jogo em um único arquivo HTML, usado para praticar a leitura e a explicação de código em C sobre filas, árvores, heaps e grafos. Ele reúne questões com valores sorteados, reinício completo depois de qualquer erro, um visualizador passo a passo que só abre depois da resposta e um treino que pede previsões. As respostas foram comparadas com funções em C compiladas, e os algoritmos de Kruskal e Prim, com força bruta. Essas verificações tratam apenas da correção técnica: nenhum efeito na aprendizagem foi medido. O ensaio registra onde o jogo segue ou se afasta das regras, mostra como o custo do reinício completo cresce com o número de questões e propõe um estudo com participantes.

**Palavras-chave:** gamificação; estruturas de dados; ensino de computação; visualização de algoritmos; prática de recuperação; aprendizagem baseada em jogos; harness de aprendizagem.

O resumo em inglês está em [README.en.md](../README.en.md#abstract).

## 1. Introdução

Em uma disciplina técnica, reconhecer a resposta certa não basta. Para ler um trecho de código, é preciso acompanhar ponteiros, índices e chamadas recursivas e explicar por que a estrutura muda. Reler slides não exige fazer isso.

A gamificação pode ajudar a organizar essa prática, mas também pode atrapalhar, se os pontos se tornarem mais importantes que o conteúdo. Este ensaio parte de três perguntas:

1. As regras de um harness de aprendizagem conseguem orientar um jogo para uma disciplina técnica?
2. Como gerar questões variadas e manter o gabarito correto?
3. Qual é o custo de voltar ao início depois de cada erro?

O trabalho surgiu durante o estudo para uma prova. O autor é também o público inicial do jogo, e isso limita as conclusões (seção 6).

## 2. Fundamentação

**Gamificação.** Deterding et al. (2011) definem gamificação como o uso de elementos de design de jogos em contextos que não são jogos. Na meta-análise de Sailer e Homner (2020), a gamificação teve efeitos pequenos e positivos nos resultados cognitivos, motivacionais e comportamentais. Na análise restrita aos estudos com mais rigor metodológico, apenas o efeito cognitivo se manteve estável. Esses resultados não permitem prever o efeito deste jogo.

**Prática de recuperação.** Em Roediger e Karpicke (2006), fazer testes sobre um texto favoreceu a retenção depois de dias, enquanto reler foi melhor no teste feito cinco minutos depois. Na revisão de Dunlosky et al. (2013), testar a si mesmo e distribuir o estudo ao longo do tempo foram as técnicas avaliadas como de alta utilidade.

**Exemplos resolvidos.** A teoria da carga cognitiva recomenda exemplos resolvidos para iniciantes (Sweller; Ayres; Kalyuga, 2011). Em matemática, uma meta-análise encontrou efeito positivo dos exemplos resolvidos no desempenho (Barbieri et al., 2023).

**Visualização de algoritmos.** A meta-análise de Hundhausen, Douglas e Stasko (2002) indica que a forma como os estudantes usam a visualização importa mais do que aquilo que ela mostra. Naps et al. (2002) propõem níveis de engajamento, entre eles responder perguntas sobre a visualização, como prever o próximo passo. Sorva, Karavirta e Malmi (2013) revisam sistemas de visualização de programas para o ensino introdutório e também discutem o engajamento.

**Mistura de problemas.** Em Rohrer e Taylor (2007), misturar tipos de problemas de matemática melhorou o desempenho em um teste feito depois. O jogo muda os valores e, em alguns andares, a versão do problema, mas mantém a ordem dos assuntos. Por isso, ele não testa esse efeito.

## 3. O harness

O [gamified-learning-harness](https://github.com/itskelme/gamified-learning-harness) reúne regras de design, formatos de atividade, presets e skills para agentes. Cada regra traz uma nota para a evidência que a sustenta: **A**, **B** ou **C**. A nota C indica uma inferência de design, não um resultado de pesquisa.

Este jogo é um produto do harness: usa suas regras e o preset `strict-kelme`, que recomeça tudo com números novos. Ele **não usa** o motor, o esquema de lição nem o build do projeto. O próprio harness descreve o `strict-kelme` como uma preferência do autor, sem evidência comparativa. A relação completa está em [Decisões de design](DESIGN.md).

## 4. Desenvolvimento

### 4.1 Seleção do conteúdo

Os assuntos foram escolhidos por três critérios:

- **Programa e escopo da prova:** de filas até árvore de amplitude mínima.
- **Material da disciplina:** listas de exercícios, gabaritos e códigos.
- **Provas antigas:** duas provas de outros docentes, de 2016 e 2018. Elas serviram só como indício, porque tinham formatos diferentes.

A ideia foi começar pelo conteúdo considerado mais provável na prova. Essa escolha é uma **heurística de estudo**, não uma previsão validada.

### 4.2 Geração das questões

Cada questão parte de uma semente que define os valores. O gerador descarta sorteios que não servem ao objetivo. Na remoção em ABB, por exemplo, o nó escolhido sempre tem dois filhos e o ponteiro auxiliar precisa avançar. Assim, os valores mudam e o raciocínio exigido continua o mesmo.

### 4.3 Interação

Cada questão segue esta ordem:

1. **Responder** a três partes, sem ver a execução. Se precisar, o estudante pode abrir um exemplo parecido, e esse uso fica registrado.
2. **Receber a correção** de cada parte, com a resposta certa.
3. **Acompanhar a execução**, com a estrutura e a linha do código lado a lado.
4. **Explicar em voz alta** e comparar com um modelo.

No treino, várias etapas só aparecem depois que o estudante prevê o resultado ou escolhe pular a pergunta. Errar uma previsão não tira nada.

### 4.4 Elementos de jogo

O jogo tem torre, XP, níveis, combo, estrelas e medalhas. Um erro interrompe a subida, mas não apaga o que já foi conquistado. Não há cronômetro, ranking nem bônus por velocidade. Abrir um exemplo, ou treinar o andar em que a subida está pausada, tira a estrela e o bônus daquele andar. Assim, o resultado com ajuda fica separado do resultado sem ajuda.

### 4.5 Uso de inteligência artificial

O código, os testes e os textos foram produzidos com o apoio de um agente de IA, a partir dos pedidos e das decisões do autor. As respostas do jogo foram conferidas por programas, como descreve a seção 5. O autor é responsável pelo conteúdo publicado.

## 5. Resultados técnicos

### 5.1 Correção

Em 2.000 simulados sorteados, os 20.000 casos comparados com funções em C compiladas foram idênticos. Nos mesmos simulados, Kruskal e Prim foram comparados com a busca por força bruta. As perguntas de previsão também foram comparadas com as respostas já conferidas. O jogo completo foi testado em um celular emulado, sem internet, e a gravação do progresso foi testada com a página sendo fechada em vários momentos. Os números e os comandos estão em [Verificação](VERIFICACAO.md).

Os testes também revelaram problemas durante o desenvolvimento. No começo, a alternativa certa era a mais longa em 57% das questões de múltipla escolha, o que permitiria adivinhar pelo tamanho. Depois da revisão dos textos, essa taxa caiu para 5%. O acaso daria cerca de 25%, então a certa agora *raramente* é a mais longa, o que também pode ser uma pista. Na revisão das telas, percebeu-se que números cobriam a ponta de algumas setas nos grafos. Eles foram mudados de lugar.

### 5.2 Custo do reinício completo

Considere uma sequência de *n* questões. Suponha que a chance de acertar cada uma seja sempre *p* e que os acertos sejam independentes. A chance de acertar todas em uma tentativa é *pⁿ*. O número médio de questões respondidas até completar a sequência, contando as tentativas que falharam, é:

$$E = \frac{1 - p^n}{p^n (1 - p)}$$

| Chance por questão (*p*) | 7 questões: chance | 7 questões: média | 10 questões: chance | 10 questões: média |
|---:|---:|---:|---:|---:|
| 95% | 69,8% | 8,6 | 59,9% | 13,4 |
| 90% | 47,8% | 10,9 | 34,9% | 18,7 |
| 80% | 21,0% | 18,8 | 10,7% | 41,6 |
| 70% | 8,2% | 37,1 | 2,8% | 114,7 |
| 60% | 2,8% | 86,8 | 0,6% | 411,0 |

O modelo é simples e **não considera que o estudante aprende** entre uma tentativa e outra. Também não leva em conta que cada questão tem três partes e uma dificuldade diferente. Ele não prevê o desempenho de ninguém, mas mostra que o custo cresce rápido para quem ainda erra bastante. Esse resultado apoia duas decisões: parar em 10 questões e oferecer um treino sem reinício. Também indica que o reinício completo pode ser uma escolha ruim para iniciantes.

## 6. Limitações

- **Sem participantes:** não há medida de aprendizagem, motivação ou usabilidade com estudantes.
- **Um único caso:** uma disciplina, um conjunto de assuntos e um autor, que também é usuário.
- **Formato da prova:** o jogo treina leitura e explicação de código, mas não a escrita. Ele não é um substituto para os exercícios de programação.
- **Explicação sem correção:** o jogo mostra um modelo, mas não avalia o que o estudante explica.
- **Múltipla escolha:** parte das perguntas pede para reconhecer a resposta, não para lembrar dela.
- **Reinício completo:** não foi comparado com outras formas de lidar com o erro.
- **Sem revisão espaçada:** o jogo não sugere quando voltar a um assunto.
- **Testes em emulador:** o jogo não foi testado em celulares físicos nem com leitores de tela.
- **Testes e jogo feitos no mesmo processo:** a comparação com C e a força bruta reduzem o risco de repetir um erro, mas não substituem uma revisão independente.

## 7. Proposta de estudo com participantes

Esta etapa **não foi realizada**. Uma pesquisa com estudantes deve passar antes pela avaliação ética aplicável, como a de um Comitê de Ética em Pesquisa (CEP), e contar com orientação docente, participação voluntária e consentimento. Participar ou não participar não pode afetar a nota.

**Perguntas possíveis**

1. O reinício completo leva a resultados diferentes dos obtidos quando o estudante repete só a questão que errou?
2. Prever os passos melhora a leitura de código, em comparação com apenas assistir à execução?
3. Os elementos de jogo mudam o tempo de prática ou os resultados, quando o conteúdo é o mesmo?

**Desenho inicial:** grupos definidos por sorteio, teste antes da prática, o mesmo conteúdo em todas as condições e testes posteriores com questões novas. O tamanho da amostra e o plano de análise devem ser definidos antes da coleta.

**Medidas, relatadas separadamente, como recomenda o harness:**

- tempo até atingir o critério;
- retenção depois de 7 e 30 dias;
- transferência para problemas novos, inclusive de escrita de código;
- respostas com e sem ajuda;
- abandono e carga percebida, para identificar possíveis efeitos negativos.

## 8. Considerações finais

Neste caso, as regras do harness ajudaram a orientar decisões concretas: pedir a previsão antes de mostrar o passo, separar respostas com e sem ajuda, não contar uma entrada inválida como erro e evitar ranking e pressão de tempo. Comparar o jogo com código executável permitiu variar os valores sem depender de gabaritos feitos à mão.

O resultado é um **protótipo testado tecnicamente e aberto a críticas**, não uma evidência de eficácia. O próximo passo é comparar as formas de lidar com o erro em um estudo aprovado e com orientação.

## Referências

A lista completa, com DOIs e o material da disciplina, está em [Referências](REFERENCIAS.md).
