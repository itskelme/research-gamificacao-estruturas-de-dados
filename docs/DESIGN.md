# Decisões de design: do harness ao jogo

Esta página compara a Torre da P2 com as [regras de design](https://github.com/itskelme/gamified-learning-harness/blob/main/references/design-rules.md) do [gamified-learning-harness](https://github.com/itskelme/gamified-learning-harness).

As notas são do harness. **A:** meta-análise ou estudo em sala que testa a própria afirmação. **B:** estudos controlados consistentes, em condições mais restritas. **C:** inferência de design.

## Regras

| Regra | Nota | Situação | No jogo |
|---|---|---|---|
| **R1.** Ver um exemplo resolvido antes de praticar e retirar o apoio aos poucos | A para a sequência; C para o ponto em que o apoio começa a sair | Parcial | Há treino e exemplos parecidos, mas eles são opcionais, e o apoio não diminui aos poucos. |
| **R2.** Todo exercício termina com uma explicação do erro, e nunca se recomeça sem ela | A | Parcial | Cada parte mostra a resposta certa, e o jogo mostra a execução antes do recomeço. Não há um diagnóstico para cada tipo de erro. |
| **R3.** Na nova tentativa, a ordem dos passos se mantém, os dados mudam e a resposta é recalculada | C | Parcial | Os andares seguem a mesma ordem, e cada sorteio recalcula o gabarito e respeita restrições. Alguns andares também podem mudar a versão do problema. |
| **R4.** Em quizzes de conteúdo declarativo, embaralhar questões e opções | B | Parcial | As alternativas são embaralhadas. A ordem dos andares é fixa. |
| **R5.** Entrada inválida não conta como erro | C | Segue | O botão de responder só é liberado quando todas as partes estão preenchidas e os números são válidos. Não há tempo limite. |
| **R6.** Misturar tipos de exercício fáceis de confundir, depois de praticar cada um | A em matemática; B em outras áreas | Não atende | Os assuntos aparecem sempre na mesma ordem. |
| **R7.** Preferir lembrar ou construir a resposta em vez de reconhecê-la | A | Parcial | Há sequências e números, mas também múltipla escolha. Nas sequências, os valores possíveis ficam visíveis. |
| **R8.** Refazer sem consultar e oferecer revisões futuras | B | Parcial | Dá para repetir o exercício, mas o jogo não agenda revisões. |
| **R9.** Dica no primeiro erro e passo resolvido no segundo | C | Não usa | O preset `strict-kelme` não tem dicas. A execução aparece logo no primeiro erro. |
| **R10.** Separar respostas com e sem ajuda | C | Parcial | Com ajuda, o andar não dá estrela nem bônus. O jogo não mede tempo, retenção ou transferência. |
| **R11.** A simulação informa seus limites e pede uma previsão antes | B | Parcial | Nas questões, a execução só abre depois da resposta. No treino, as previsões podem ser desligadas ou puladas, inclusive pela barra de passos. |
| **R12.** Usar mnemônicos de vocabulário apenas com recuperação repetida | B, em laboratório | Não se aplica | O jogo não ensina vocabulário. |

## Reinício completo

O jogo usa o preset [`strict-kelme`](https://github.com/itskelme/gamified-learning-harness/blob/main/rules/presets/strict-kelme.json). O harness registra que ele é uma preferência do autor, **não tem evidência comparativa** e pode custar muito para iniciantes. O padrão recomendado para procedimentos é outro: `research-hybrid`.

Três decisões reduzem esse custo:

- **Limite de 10 questões.** O harness recomenda o reinício completo em quizzes declarativos de até cerca de 10 itens. Como o jogo também tem procedimentos, esse limite é uma adaptação.
- **Treino sem reinício,** que pode ser aberto antes da subida ou depois de um erro.
- **Progresso mantido:** um erro não apaga XP, estrelas, medalhas nem recorde.

O [ensaio](ENSAIO.md#52-custo-do-reinício-completo) mostra como esse custo cresce.

## Gamificação

| Orientação do harness | No jogo |
|---|---|
| Mostrar o progresso e o fim | Torre, barra de andares e tela final |
| Recomeçar com dados novos | Valores sorteados a cada tentativa |
| Separar o resultado com e sem ajuda | Estrelas, bônus e uma medalha para quem chega ao topo sem ajuda |
| Evitar ranking e competição | Não há |
| Evitar pontos por velocidade | Não há cronômetro |
| Evitar punição por faltar um dia | Não há sequência diária |
| **Evitar animação decorativa** | **O jogo se afasta desta regra** |

### Onde o jogo se afasta da regra

A cena em pixels, as partículas e os fogos são decorativos e foram uma escolha do autor. Para reduzir distrações:

- os desenhos das estruturas continuam nítidos, sem efeito de pixel;
- o visualizador não avança sozinho: o estudante controla cada passo;
- um pequeno personagem acompanha o nó atual nas árvores. O teste verifica se ele não cobre de forma relevante os nós e os números;
- com a opção de reduzir movimento ativada no aparelho, as animações são desligadas;
- o som e a vibração podem ser desligados.

Não se sabe se esses efeitos ajudam ou atrapalham. Essa é uma das perguntas propostas para um estudo futuro.

## Acessibilidade

- As respostas pelo desenho também podem ser dadas por botões.
- Os estados dos desenhos têm rótulos, números ou bordas, e não só cores.
- Os desenhos têm descrição em texto, e cada questão respondida tem um resumo escrito.
- O jogo tem temas claro e escuro.

**O que ainda falta testar:** leitor de tela, uso completo pelo teclado, contraste com ferramenta própria e celulares físicos.

## Arte e sons

![Cena em pixels: o personagem sobe para o andar 4, cai depois de um erro e chega ao topo](img/cena.png)

O personagem Nozinho, o cenário, as letras em pixels e os sons são originais. Eles são gerados no navegador com Canvas e Web Audio, sem arquivos externos.

## Progresso salvo

O jogo usa `localStorage` e não envia dados a servidores. Ele salva:

- XP, recorde, maior combo, estrelas, medalhas, erros por assunto e preferências;
- na subida em andamento: semente, andar, combo, exemplos abertos e respostas marcadas.

O resultado é salvo antes de aparecer na tela. Por isso, recarregar a página não apaga um erro. Se o arquivo mudar e as questões salvas não forem mais as mesmas, só a subida em andamento é descartada. Se o navegador impedir a gravação, o jogo avisa e continua funcionando.
