🌐 **Idioma / Language:** [English](07-testes-e-avaliacao.md) | **Português (PT-BR)**

[← Capítulo 6 — Pré-processamento](06-pre-processamento.md) | [Sumário](README.md) | [Capítulo 8 — Conclusão →](08-conclusao.md)

---

# 7. Testes e Avaliação dos resultados

Esse capítulo apresenta a avaliação e os testes feitos com os modelos desenvolvidos no capítulo anterior. Cada cenário e metodologia será primeiramente agrupado por características e depois treinado e testado. Essas características incluem: O ano do experimento; O experimento, numerado do mais antigo para o mais novo e o número do colar. Após esse processo, será apresentado o resultado e esse avaliado. No futuro, o objetivo é agrupar os dados anteriores e posteriores para desenvolver uma base consolidada de informação pré-processada, o que começou nesse trabalho. A Seção 7.1 apresenta os critérios para a seleção dos modelos. A Seção 7.2 aborda algumas técnicas importantes que ajudam (ou atrapalham) as predições de acordo com os algoritmos escolhidos. A Seção 7.3, então, mostra os resultados obtidos por cada treino e cada cenário desenvolvido. E a Seção 7.4 finaliza o capítulo.

## 7.1 Critério para seleção dos modelos

Foram dispostas as 6 classes (Comendo/Procurando, Deitado [parado], Ruminando [Deitado], Em pé [parado], Andando e Ruminando [Em pé]) dos modelos que a aprendizagem de máquina supervisionada fará uso. Todos os modelos criados serão treinados e testados. O critério utilizado para analisar as assertivas foi a união das bases de dados (Outono de 2015, Primavera de 2017 e Inverno de 2018) como treino e teste. A Figura 33 apresenta um fluxograma do critério. Como os dados dos experimentos recentes não seriam suficientes e, com o intuito de desenvolver uma base de dados grande para a análise do comportamento, optou-se por essa junção. Futuras bases também poderão ser adicionadas a esse modelo. A avaliação será composta utilizando o método Cross-Validation para a base unificada com os melhores algoritmos utilizados por Lomba (2015).

## 7.2 Métodos utilizados para refinar os parâmetros da aprendizagem

Para aperfeiçoar os modelos, foram utilizadas algumas das estruturas propostas na Subseção 2.3.6 que refinam os dados e auxiliam a apresentar predições melhores. Também fora aproveitado a utilização de métodos de pré-processamento do Scikit-Learn para ordenar os dados. Serão listados, a seguir, os métodos utilizados para realizar esse procedimento:

![Figura 33 — Cross-Validation](img/fig33-cross-validation.png)

*Figura 33: O modelo apresentado: As bases são treinadas e testadas com o Cross-Validation.*

- Cross-Validation: A biblioteca GroupKFold() identifica uma classificação prévia dos registros a fim de identificá-los com mais facilidade. As características feitas para o agrupamento foram o Ano da execução do experimento, o Colar utilizado e o Experimento. Essas são:

$$

\text{Experimento} = \{1, 2, 3, 4, 5, 6\}

$$

$$

\text{Colar} = \{1, 2, 3, 4, 5, 6, 7, 8\}

$$

$$

\text{Ano} = \{2015, 2017, 2018\}

$$

Onde os Experimentos 1, 2, 3, e 4 são do experimento ocorrido no Outono de 2015; 5 identifica Primavera de 2017 e 6, o Inverno de 2018. Cada colar está definido com o seu número e cada ano identificado com o seu número correspondente. A partir dessa premissa, é usado o método groupby() do Pandas para ordená-lo e resultará em 19 grupos de dados; Em seguida, é aplicado o GroupKFold() que gera os índices desses grupos que serão utilizados no Cross-Validation dos algoritmos de classificação posteriormente. A Figura 34 informa o porquê de 19 grupos, onde cada colar é definido pelo experimento, que este é definido pelo ano. O intuito é embaralhar os dados fazendo com que esses estejam dispostos de uma maneira natural, fazendo com que o algoritmo de Aprendizagem de Máquina disponha de dados coletados de forma aleatória, aumentando sua taxa de aprendizagem e

![Figura 34 — Groupby 19 grupos](img/fig34-groupby-19-grupos.png)

*Figura 34: O `groupby()` sendo descrito e mostrando os 19 grupos.*

adaptabilidade. A Figura 35 apresenta a saída gerada após a execução desse trecho no Jupyter.

![Figura 35 — Resultado do GroupKFold](img/fig35-groupkfold.png)

*Figura 35: O resultado do `GroupKFold()` para o grupo de treino.*

- Grid Search: Essa biblioteca permite que seja testada uma série de combinações de hiper-parâmetros nos modelos a fim de encontrar os melhores parâmetros (BERGSTRA; BENGIO, 2012). Caso não seja usada, o Scikit-Learn se encarrega de aplicar os parâmetros padrões de cada algoritmo. Dessa forma, é possível selecionar os espa-

ços de hiper-parâmetros que possibilitem a melhor pontuação de Cross-Validation.

## 7.3 Resultados

Cada modelo foi treinado e abaixo foi apresentado as métricas de classificação. É importante frisar que o Groupkfold() trouxe a união dos experimentos, que contém datas, tempos de observação e animais diferentes. O trabalho foi executado em 10 máquinas distintas, com poderes de processamento diferentes. A Tabela 10 a seguir informa as especificações das estações utilizadas.

**Tabela 10: Lista de computadores utilizados no treino-teste**

| Qtd. | Modelo | Sistema Operacional | Processador | Memória | Armazenamento |
| :---: | :--- | :--- | :--- | :---: | :---: |
| 1 | HP EliteBook 8560w | Microsoft Windows 10 Pro | Intel Core i7-2820QM @ 2.30GHz | 12 GB | SSD 120 GB |
| 5 | Dell OptiPlex 7050 | Microsoft Windows 10 Pro for Workstations | Intel Core i5-7500T @ 2.70GHz | 8 GB | HDD 500 GB |
| 3 | HP EliteDesk 800 G3 DM 35W | Microsoft Windows 10 Pro | Intel Core i5-7500T @ 2.70GHz | 8 GB | SSD 250 GB |
| 1 | Dell Inspiron 15 7000 | Linux Ubuntu 18.04.2 LTS | Intel Core i5-5200U @ 2.20GHz | 8 GB | SSD 250 GB |

No total de coletas pré-processadas pelos experimentos realizados nesse trabalho, o Cenário Original possui 129.693 registros, o Expandido detêm 138.167 registros e os Cenários Reduzidos possuem uma parcela menor. A Tabela 11 informa o comparativo do total de registros por classe em relação aos Cenários, bem como o percentual de cada uma. Nota-se que a classe ”Comendo/Procurando” é a que mais possui registros catalogados, o que pode ocasionar um viés para essa, que será tratado adiante.

**Tabela 11: Comparativo de classes em relação aos Cenários**

| Classe | Original | Aumentado | Reduzido 5s | Reduzido 10s | Reduzido 20s | Reduzido 30s | Total | % Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Andando | 21.513 | 27.389 | 9.090 | 9.840 | 13.120 | 15.750 | 96.702 | 11% |
| Em Pé | 72.028 | 89.936 | 5.975 | 7.060 | 10.000 | 12.660 | 197.659 | 22% |
| Deitado | 24.964 | 43.865 | 235 | 470 | 900 | 1.350 | 71.784 | 8% |
| Comendo/Procurando | 150.780 | 323.039 | 4.735 | 6.000 | 9.560 | 12.540 | 506.654 | 56% |
| Ruminando (Em pé) | 10.930 | 12.382 | 250 | 500 | 1.000 | 1.500 | 26.562 | 3% |
| Ruminando (Deitado) | 18.197 | 39.306 | 200 | 400 | 800 | 1.170 | 60.073 | 7% |
| **Total** | **280.215** | **496.611** | **20.285** | **23.870** | **34.580** | **43.800** | **899.361** | **100%** |

### 7.3.1 Avaliação do Cenário Original

Os três modelos não apresentaram mudanças significativas nas acurácias. A Tabela 12 apresenta os resultados de cada algoritmo, onde o que apresentou a melhor predição foi o Random Forest. A Metodologia Jesus mostrou o melhor resultado, mesmo que não muito significativo. Analisando isoladamente, é possível analisar que todos possuírem um viés muito forte para a classe ”Comendo/Procurando”, que possui a maior quantidade de registros,

**Tabela 12: Resultados do treino para o Cenário Original**

| Algoritmo | Metodologia Jesus | Metodologia Lomba | Metodologia Rezende | Média |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 45% | 42% | 43% | 43,33% |
| DecisionTreeClassifier | 42% | 41% | 39% | 40,66% |
| RandomForestClassifier | 46% | 46% | 44% | 45,33% |
| KNeighborsClassifier | 35% | 36% | 36% | 35,66% |
| **Média** | **42%** | **41,25%** | **40,5%** | **41,25%** |

fazendo com que os algoritmos escolham sempre esse valor e errem muito, como mostra a Tabela 13, que ilustra a matriz de confusão do Logistic Regression da Metodologia Rezende, onde os outros algoritmos das outras metodologias apresentam resultados semelhantes. A exceção fica com o K Neighbors Classifier, que apesar da acurácia ser menor em relação aos outros, conseguiu uma distribuição melhor nas classes, conforme a Tabela 14 apresenta.

**Tabela 13: Matriz de confusão do Cenário Original (Metodologia Rezende) — Logistic Regression**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 0 | 8.125 | 6 | 1 | 0 | 4 | a = Andando | 0,00% |
| 6 | 96.216 | 631 | 12 | 864 | 167 | b = Comendo/Procurando | 98,28% |
| 4 | 22.985 | 1.599 | 0 | 2 | 368 | c = Deitado (parado) | 6,41% |
| 4 | 13.170 | 405 | 2 | 5 | 145 | d = Em pé (parado) | 0,01% |
| 0 | 18.195 | 0 | 0 | 0 | 2 | e = Ruminando (Deitado) | 0,00% |
| 0 | 8.852 | 49 | 0 | 0 | 34 | f = Ruminando (Em pé) | 0,38% |

**Tabela 14: Matriz de confusão do Cenário Original (Metodologia Rezende) — KNN**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 107 | 11.993 | 690 | 343 | 790 | 89 | a = Andando | 0,76% |
| 3.349 | 242.511 | 9.479 | 4.449 | 8.686 | 1.681 | b = Comendo/Procurando | 89,77% |
| 405 | 37.316 | 2.491 | 728 | 2.393 | 528 | c = Deitado (parado) | 5,68% |
| 335 | 28.102 | 1.587 | 371 | 1.005 | 239 | d = Em pé (parado) | 1,17% |
| 406 | 34.298 | 1.660 | 552 | 1.920 | 470 | e = Ruminando (Deitado) | 4,88% |
| 145 | 10.577 | 639 | 177 | 580 | 264 | f = Ruminando (Em pé) | 2,13% |

A análise do Cenário revela que ele não obteve um resultado satisfatório, considerando a utilização do Cross-Validation. O tempo total de processamento desse Cenário foi de 126 horas, aproximadamente.

### 7.3.2 Avaliação do Cenário Expandido

Esse Cenário obteve os melhores resultados, mostrando apenas um deslocamento sucinto entre as metodologias. A Tabela 15 mostra a acurácia dos desses bem como as médias aritméticas.

**Tabela 15: Resultados do treino para o Cenário Expandido**

| Algoritmo | Metodologia Jesus | Metodologia Lomba | Metodologia Rezende | Média |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 47% | 47% | 47% | 47% |
| DecisionTreeClassifier | 54% | 52% | 50% | 52% |
| RandomForestClassifier | 49% | 48% | 49% | 48% |
| KNeighborsClassifier | 46% | 45% | 48% | 46% |
| **Média** | **49%** | **48%** | **49%** | **48%** |

Observa-se que a média total ficou em 48%, e houve uma distribuição equilibrada dentre todos os algoritmos utilizados. Assim como o Cenário anterior, este teve um viés alto para a classe ”Comendo/Procurando”, como é possível perceber pela Tabela 16 que mostra a matriz de confusão do Decision Tree da Metodologia Rezende. A maior parte das classes foram rotuladas como ”Comendo/Procurando”, o que resultou na escolha principal da máquina no teste, embora a seleção tenha espalhado as escolhas de forma mais abrangente que o Cenário anterior. Como outro exemplo, o K Neighbors Classifier manteve essa perspectiva, assim como a Tabela 17 apresenta.

**Tabela 16: Matriz de confusão do Cenário Expandido (Metodologia Rezende) — Decision Tree**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 622 | 9.758 | 644 | 2.036 | 618 | 334 | a = Andando | 4,44% |
| 12.602 | 191.586 | 17.470 | 26.020 | 12.529 | 9.948 | b = Comendo/Procurando | 70,92% |
| 654 | 25.896 | 8.080 | 3.907 | 4.760 | 564 | c = Deitado (parado) | 18,42% |
| 878 | 22.266 | 5.046 | 1.675 | 1.037 | 737 | d = Em pé (parado) | 5,29% |
| 1.228 | 25.821 | 3.795 | 3.040 | 2.962 | 2.460 | e = Ruminando (Deitado) | 7,54% |
| 271 | 8.717 | 1.232 | 1.373 | 398 | 391 | f = Ruminando (Em pé) | 3,16% |

**Tabela 17: Matriz de confusão do Cenário Expandido (Metodologia Rezende) — KNN**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 107 | 11.993 | 690 | 343 | 790 | 89 | a = Andando | 0,76% |
| 3.349 | 242.511 | 9.479 | 4.449 | 8.686 | 1.681 | b = Comendo/Procurando | 89,77% |
| 405 | 37.316 | 2.491 | 728 | 2.393 | 528 | c = Deitado (parado) | 5,68% |
| 335 | 28.102 | 1.587 | 371 | 1.005 | 239 | d = Em pé (parado) | 1,17% |
| 406 | 34.298 | 1.660 | 552 | 1.920 | 470 | e = Ruminando (Deitado) | 4,88% |
| 145 | 10.577 | 639 | 177 | 580 | 264 | f = Ruminando (Em pé) | 2,13% |

O Cenário Expandido melhorou os resultados em 6,33%, em relação ao Cenário Original. Porém o modelo ainda não está satisfatório, o que aponta que o problema estão nas características dos registros que são muito complexas de serem aprendidas. O processamento levou cerca de 415 horas para ser finalizado nesse Cenário.

### 7.3.3 Avaliação do Cenário Reduzido em 5 segundos

O Cenário Reduzido em 5 segundos obteve um resultado improdutivo. Os dados utilizados para esse Cenário foram de 5 segundos entre os pontos de transição, isto é, 5 segundos após a transição e 5 segundos antes de transição. Os outros registros foram eliminados, sendo essa a maior redução executada. A Tabela 18 apresenta os resultados das metodologias.

**Tabela 18: Resultados do treino para o Cenário Reduzido em 5 segundos**

| Algoritmo | Metodologia Jesus | Metodologia Lomba | Metodologia Rezende | Média |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 27% | 28% | 27% | 27,33% |
| DecisionTreeClassifier | 24% | 24% | 27% | 25% |
| RandomForestClassifier | 24% | 22% | 27% | 24,33% |
| KNeighborsClassifier | 25% | 25% | 25% | 25% |
| **Média** | **25%** | **24,75%** | **26,50%** | **25,41%** |

Esse Cenário apresentou uma média aritmética de 25,41%, com destaques para o algoritmo Logistic Regression que obteve a melhor média. A redução de registros não satisfez a expectativa de melhora, uma vez que sua redução trouxe dificuldade no aprendizado da máquina, sendo que na Tabela 19 é visto que ainda houve o viés na classe ”Comendo/Procurando”. Os resultados foram abaixo do esperado em relação aos outros Cenários já apresentados, conforme pode ser observado na Tabela 20, onde o algoritmo K Nearest Neighbors, que obteve uma distribuição de classes escolhidas de forma espalhada nos outros cenários, nesse houve a pressão da classe ”Comendo/Procurando”, bem como a redução dos dados, trouxe uma dificuldade maior para o aprendizado. Analisando o Cenário, é perceptível que retirando dados de continuidade e deixando apenas 5 segundos de transição de classes fez com que os algoritmos não se adequassem, perdendo muito em precisão. Como a base de dados é menor, o processamento durou cerca de 3 horas para a geração dos resultados.

**Tabela 19: Matriz de confusão do Cenário Reduzido em 5 segundos (Metodologia Jesus) — Random Forest**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 86 | 741 | 0 | 33 | 0 | 0 | a = Andando | 28,00% |
| 112 | 1.075 | 0 | 38 | 0 | 0 | b = Comendo/Procurando | 33,00% |
| 23 | 201 | 0 | 1 | 0 | 0 | c = Deitado (parado) | 0,00% |
| 79 | 796 | 3 | 27 | 0 | 0 | d = Em pé (parado) | 25,00% |
| 0 | 200 | 0 | 0 | 0 | 0 | e = Ruminando (Deitado) | 0,00% |
| 10 | 200 | 0 | 10 | 0 | 0 | f = Ruminando (Em pé) | 0,00% |

**Tabela 20: Matriz de confusão do Cenário Reduzido em 5 segundos (Metodologia Jesus) — KNN**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 395 | 323 | 40 | 102 | 0 | 0 | a = Andando | 30,00% |
| 475 | 510 | 70 | 170 | 0 | 0 | b = Comendo/Procurando | 33,00% |
| 51 | 120 | 19 | 35 | 0 | 0 | c = Deitado (parado) | 10,00% |
| 267 | 398 | 55 | 185 | 0 | 0 | d = Em pé (parado) | 32,00% |
| 52 | 101 | 10 | 37 | 0 | 0 | e = Ruminando (Deitado) | 0,00% |
| 58 | 110 | 0 | 52 | 0 | 0 | f = Ruminando (Em pé) | 0,00% |

### 7.3.4 Avaliação do Cenário Reduzido em 10 segundos

O Cenário Reduzido em 10 segundos também não obteve um resultado satisfatório. Como o anterior, esse teve uma redução para registros de até 10 segundos para cada transição de comportamento do animal. Os valores podem ser vistos na Tabela 21.

**Tabela 21: Resultados do treino para o Cenário Reduzido em 10 segundos**

| Algoritmo | Metodologia Jesus | Metodologia Lomba | Metodologia Rezende | Média |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 26% | 27% | 25% | 26% |
| DecisionTreeClassifier | 24% | 25% | 26% | 25% |
| RandomForestClassifier | 25% | 22% | 34% | 27% |
| KNeighborsClassifier | 25% | 25% | 25% | 25% |
| **Média** | **25%** | **24,75%** | **27,50%** | **25,75%** |

O cenário obteve uma média aritmética de 25,75%, um pouco a mais que o Cenário reduzido de 5 segundos. O algoritmo que alcançou o melhor resultado foi o Random Forest, com uma média de 27%. Uma melhora pouco significativa ocorreu no aumento de 5 segundos nos registros de transição, que melhorou a média em 0,34%. Para exemplificar, a Tabela 22 apresenta a matriz de confusão do algoritmo Decision Tree da Metodologia

Lomba, onde por mais que acertou a maior quantidade de resultados em algumas classes, os exemplos ainda estão perdidos, não encontrando um padrão e tendo a computação em todos as classes possíveis, que repercute em acurácias baixas, conforme a tabela mostra. Entretanto, nesse cenário a classe ”Comendo/Procurando” não interferiu nos resultados, visto que a maior parte das escolhas da máquina não estão atreladas a essa classe, o que é um ponto positivo para o Cenário Reduzido de 10 segundos.

**Tabela 22: Matriz de confusão do Cenário Reduzido em 10 segundos (Metodologia Lomba) — Decision Tree**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 631 | 494 | 50 | 199 | 119 | 207 | a = Andando | 37,12% |
| 836 | 611 | 139 | 346 | 161 | 327 | b = Comendo/Procurando | 25,25% |
| 122 | 117 | 55 | 76 | 43 | 37 | c = Deitado (parado) | 12,22% |
| 675 | 446 | 135 | 287 | 111 | 146 | d = Em pé (parado) | 15,94% |
| 91 | 105 | 59 | 99 | 17 | 29 | e = Ruminando (Deitado) | 4,25% |
| 79 | 157 | 43 | 81 | 37 | 43 | f = Ruminando (Em pé) | 9,77% |

O Cenário se sobressaiu sobre o de 5 segundos em pequenos aspectos, contudo ainda deixou a desejar nos resultados, muito abaixo dos Cenários Original e Expandido. Esse cenário levou 4 horas de processamento dos computadores utilizados.

### 7.3.5 Avaliação do Cenário Reduzido em 20 segundos

O Cenário Reduzido em 20 segundos também não obteve um resultado satisfatório, também fora o pior resultado dentre os cenários reduzidos, com 21,91% de acurácia. Esse cenário reduziu a base de dados em 20 segundos para as transições de comportamento. Os resultados podem ser observados na Tabela 23.

**Tabela 23: Resultados do treino para o Cenário Reduzido em 20 segundos**

| Algoritmo | Metodologia Jesus | Metodologia Lomba | Metodologia Rezende | Média |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 16% | 22% | 22% | 20% |
| DecisionTreeClassifier | 25% | 27% | 26% | 26% |
| RandomForestClassifier | 14% | 24% | 16% | 18% |
| KNeighborsClassifier | 23% | 24% | 24% | 23,66% |
| **Média** | **19,50%** | **24,25%** | **22%** | **21,91%** |

O algoritmo em destaque foi o Decision Tree, com a média de 26% de precisão. Ao verificar os casos isolados, o fator de viés para a classe ”Comendo/Procurando” surgiu novamente, pois ao aumentar a quantidade de dados, aumentou-se também a quantidade de registros para se aprender e, como essa é a classe com mais exemplos, foi natural esse

problema ressurgir. Essa análise é possível ser realizada observando na Tabela 24 onde o algoritmo Decision Tree escolheu a maior parte dos resultados na classe ”Comendo/Procurando”.

**Tabela 24: Matriz de confusão do Cenário Reduzido em 20 segundos (Metodologia Rezende) — Decision Tree**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 713 | 1.329 | 93 | 616 | 140 | 389 | a = Andando | 21,74% |
| 849 | 2.064 | 192 | 921 | 338 | 476 | b = Comendo/Procurando | 42,64% |
| 193 | 310 | 102 | 208 | 32 | 55 | c = Deitado (parado) | 11,33% |
| 615 | 1.575 | 125 | 683 | 195 | 287 | d = Em pé (parado) | 19,63% |
| 175 | 221 | 128 | 135 | 76 | 65 | e = Ruminando (Deitado) | 9,50% |
| 222 | 392 | 6 | 91 | 15 | 154 | f = Ruminando (Em pé) | 17,50% |

Esse cenário apresentou uma queda na tendência que estava se formando com os Cenários reduzidos, pois o cenário de 10 segundos obteve uma média melhor na acurácia em relação ao de 5 segundos, que deveria se repetir nesse, visto que, ao aumentar a quantidade de informações na transição, a precisão dos cenários deveria aumentar, o que não ocorreu nesse. Foram 8 horas de processamento das máquinas usadas para a geração desses resultados.

### 7.3.6 Avaliação do Cenário Reduzido em 30 segundos

O último treino foi o Cenário Reduzido de 30 segundos, que reduziu a base de dados em 30 segundos para as transições de comportamento feitas pelos animais. Esse se superou em relação ao anterior, apresentando uma leve melhora, atingindo 23,75% de precisão nos resultados, como é analisado na Tabela 25.

**Tabela 25: Resultados do treino para o Cenário Reduzido em 30 segundos**

| Algoritmo | Metodologia Jesus | Metodologia Lomba | Metodologia Rezende | Média |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 17% | 24% | 24% | 21,66% |
| DecisionTreeClassifier | 18% | 25% | 24% | 22,33% |
| RandomForestClassifier | 39% | 25% | 16% | 26,66% |
| KNeighborsClassifier | 23% | 25% | 25% | 24,33% |
| **Média** | **24,25%** | **24,75%** | **22,25%** | **23,75%** |

O melhor algoritmo desse cenário foi o Random Forest, com uma média de 26,66% de acurácia. Como previsto anteriormente, ao aumentar a quantidade de segundos entre as transições, o viés do ”Comendo/Procurando” se torna novamente um problema, fazendo com que a máquina escolha essa classe, como é visto na Tabela 26 que mostra a matriz de

confusão do algoritmo Random Forest da Metodologia Jesus, onde a maioria das escolhas foi para a classe ”Comendo/Procurando”. Para efeito de comparação, o fenômeno que acontece nos cenários Original e Expandido se repetem nesse, que é o mais próximo desses citados, o algoritmo K Neighbors Classifier espalha os valores escolhidos pela máquina, como é observado na Tabela 27.

**Tabela 26: Matriz de confusão do Cenário Reduzido em 30 segundos (Metodologia Jesus) — Random Forest**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 229 | 4.601 | 0 | 0 | 0 | 0 | a = Andando | 4,74% |
| 463 | 6.674 | 0 | 3 | 0 | 0 | b = Comendo/Procurando | 93,47% |
| 176 | 1.174 | 0 | 0 | 0 | 0 | c = Deitado (parado) | 0,00% |
| 146 | 4.986 | 0 | 28 | 0 | 0 | d = Em pé (parado) | 0,54% |
| 0 | 1.170 | 0 | 0 | 0 | 0 | e = Ruminando (Deitado) | 0,00% |
| 59 | 1.261 | 0 | 0 | 0 | 0 | f = Ruminando (Em pé) | 0,00% |

**Tabela 27: Matriz de confusão do Cenário Reduzido em 30 segundos (Metodologia Jesus) — KNN**

| a | b | c | d | e | f | ← Classificado como | Acurácia (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 1.235 | 942 | 1.020 | 1.577 | 49 | 7 | a = Andando | 25,57% |
| 1.651 | 1.850 | 1.222 | 2.183 | 63 | 171 | b = Comendo/Procurando | 25,91% |
| 178 | 530 | 298 | 341 | 2 | 1 | c = Deitado (parado) | 22,07% |
| 1.070 | 1.712 | 816 | 1.432 | 6 | 124 | d = Em pé (parado) | 27,75% |
| 42 | 439 | 122 | 567 | 0 | 0 | e = Ruminando (Deitado) | 0,00% |
| 78 | 246 | 225 | 767 | 3 | 1 | f = Ruminando (Em pé) | 0,08% |

Diferente do Cenário anterior, esse obteve um resultado melhor, mas não melhor que o Cenário de 10 segundos, o que prova que a redução dos dados precisa de uma dosagem adequada. É preciso encontrar um valor ideal para redução para verificar a possibilidade de utilizar um cenário reduzido, embora a precisão ainda está longe de ser um atrativo para gastar recursos no treinamento desses cenários. Esse cenário gerou 8 horas de processamento.

### 7.3.7 Tempo de processamento decorrido de cada avaliação

O tempo disposto para o processamento dos Cenários variou pelo tamanho dos datasets. O Scikit-Learn permite trabalhar com paralelismo (SENGER, 2009), o que acelerou a aquisição dos resultados. A Tabela 28 informa o tempo decorrido de cada cenário somado, para efeito de comparação, como o tempo foi medido em segundos, a conversão trouxe as casas decimais que se mantiveram por questões de precisão.

**Tabela 28: Tempo de processamento de cada Cenário considerando as horas e dias decorridos**

| Cenário | Horas | Dias |
| :--- | :---: | :---: |
| Original | 126,028 | 5,25 |
| Expandido | 415,427 | 17,30 |
| Reduzido em 5 seg | 3,407 | 0,14 |
| Reduzido em 10 seg | 4,653 | 0,19 |
| Reduzido em 20 seg | 8,227 | 0,34 |
| Reduzido em 30 seg | 11,921 | 0,49 |

## 7.4 Considerações finais

É possível notar que os Cenários reduzidos não obtiveram os resultados desejados, bem como a maior eficiência dos Cenários Expandidos, porém ainda são resultados que não entregaram a acurácia prometida devido à complexidade do problema diante dos atributos que cada metodologia trouxe. A seguir será listado algumas justificativas que explicam o baixo desempenho dos algoritmos:

- Animais diferentes: Como são 5 experimentos combinados, existem muitas probabilidades de os animais não serem os mesmos, salvo algumas exceções do trabalho de Lomba (2015) que aconteceram em um espaço de tempo menor de um para outro experimento.

- Colares diferentes e dificuldade de identificá-los: Sendo 5 experimentos executados em dias, meses e anos diferentes, bem como dois acadêmicos distintos e sob versões diferentes do código adotado pelo microcontrolador, pode ser uma informação válida para o baixo desempenho.

- Períodos de tempo diferentes: São épocas de ano diferentes, anos e meses diferentes. Nesse intervalo é possível que também tenha mudanças de estações do ano, que alteram o clima e, consequemente, o comportamento dos animais. É preciso analisar essas informações coletadas dos resultados, adicionar novos atributos e filtrar os datasets pelos períodos do ano, e assim treinar e testar novamente para comparar os resultados obtidos. Identificar o comportamento bovino ainda é um processo complexo e trabalhoso.

---

[← Capítulo 6 — Pré-processamento](06-pre-processamento.md) | [Sumário](README.md) | [Capítulo 8 — Conclusão →](08-conclusao.md)
