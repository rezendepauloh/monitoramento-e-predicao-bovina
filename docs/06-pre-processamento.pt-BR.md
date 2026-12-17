🌐 **Idioma / Language:** [English](06-pre-processamento.md) | **Português (PT-BR)**

[← Capítulo 5 — Experimentos na Embrapa](05-experimentos-na-embrapa.md) | [Sumário](README.md) | [Capítulo 7 — Testes e Avaliação →](07-testes-e-avaliacao.md)

---

# 6. Pré-processamento dos dados coletados

Os dados produzidos pelos experimentos apresentados no capítulo anterior serão agora pré-processados com o objetivo de reduzir dados inválidos e acrescentar novos atributos para o processo da aprendizagem supervisionada, conforme a Subseção 2.3.3. Em cada experimento, houve amostras de dados corrompidos, esses serão selecionados e limpos, bem como transformados em dados reaproveitáveis. Também foi desenvolvido os Cenários que serão testados pelo aprendizado de máquina, onde esse seleciona os atributos, faz a discretização, a limpeza de dados com o propósito de melhorar as assertivas de predição. Neste capítulo é apresentada a forma como esses dados foram tratados. A Seção 6.1 informa a separação dos dados do Apis. A Seção 6.2 apresenta o tratamento dos dados dos colares. A Seção 6.3 apresenta os Cenários criados pelo pré-processamento. A Seção 6.4 aborda a construção de novos atributos a partir de informações já conhecidas do GPS e a Seção 6.5 apresenta as considerações finais.

## 6.1 Divisão do Apis

Independente do experimento realizado, o programa de coleta Apis gera um arquivo separado por vírgulas onde cada atributo é uma inserção selecionada no ato do experimento, separado por colar, data, hora e o comportamento anotado. A Tabela 6 informa como o Apis apresenta os dados antes da separação, onde os registros de colares estão todos agrupados. A intenção dessa etapa é separar cada colar em um DataFrame do Pandas, a fim de facilitar o trabalho de união posterior com os dados recebidos dos colares.

**Tabela 6: Apis antes da separação**

| ID Colar | Latitude | Longitude | Tempo (GPS) | Data e Hora | Cor Colar | Comportamento |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| Colar 08 | -20.44316559 | -54.72276829 | 1508848331000 | 2017-10-24 09:32:11 GMT-03:00-0300 | VerdeFolha | Andando |
| Colar 07 | -20.44315832 | -54.72279511 | 1508848339000 | 2017-10-24 09:32:19 GMT-03:00-0300 | Branco | Em pé (parado) |
| Colar 06 | -20.44315871 | -54.72279338 | 1508848341000 | 2017-10-24 09:32:21 GMT-03:00-0300 | Laranja | Em pé (parado) |
| Colar 05 | -20.44315817 | -54.72279469 | 1508848342000 | 2017-10-24 09:32:22 GMT-03:00-0300 | Marrom | Em pé (parado) |
| Colar 04 | -20.44315779 | -54.7227958 | 1508848344000 | 2017-10-24 09:32:24 GMT-03:00-0300 | Roxo | Em pé (parado) |
| Colar 03 | -20.44315775 | -54.72279594 | 1508848345000 | 2017-10-24 09:32:25 GMT-03:00-0300 | Amarelo | Em pé (parado) |
| Colar 02 | -20.44315771 | -54.72279617 | 1508848346000 | 2017-10-24 09:32:26 GMT-03:00-0300 | Verde | Em pé (parado) |
| Colar 01 | -20.44315759 | -54.72279651 | 1508848347000 | 2017-10-24 09:32:27 GMT-03:00-0300 | Azul | Em pé (parado) |
| Colar 08 | -20.4431522 | -54.72283277 | 1508848469000 | 2017-10-24 09:34:29 GMT-03:00-0300 | VerdeFolha | Andando |
| Colar 08 | -20.44315152 | -54.72283242 | 1508848472000 | 2017-10-24 09:34:32 GMT-03:00-0300 | VerdeFolha | Em pé (parado) |
| Colar 07 | -20.44349136 | -54.72298489 | 1508848576000 | 2017-10-24 09:36:16 GMT-03:00-0300 | Branco | Andando |

Para evitar um trabalho extenso para realizar essa distinção, foi desenvolvido um

script Python utilizando Numpy e Pandas que possibilita realizar essa tarefa de forma automática. O programa começa capturando os arquivos separados por vírgulas do colar, executando a limpeza de dados, separando e unindo os registros de acordo com as Tags iniciais e apresentando gráficos do Seaborn para análise e exploração dos dados. No final é gerado um novo arquivo separado por vírgulas que será utilizado pelo Scikit-Learn para a próxima etapa. Os comportamentos inferidos pela aplicação serão os mesmos apontados pelo Apis, ou seja, Comendo/Procurando, Andando, Em pé (parado), Deitado (parado), Ruminando (Em pé), Ruminando (deitado).

## 6.2 Tratamento dos dados coletados

Como os experimentos foram realizados com duas versões de código do microcontrolador, a primeira com a versão do Lomba (2015) e a segunda com a versão aprimorada por Dadalt (2017), foi preciso tratar cada experimento de forma isolada, conforme apresentado a seguir:

### 6.2.1 Experimento Outono - 2015

Esse experimento foi realizado no outono de 2015 por Lomba (2015), dividido em vários dias e contou com 169.889 registros de 4 colares. Ele apresentou muitos dados corrompidos, conforme a Figura 27 ilustra, o que levou a ser executada a limpeza de dados, eliminando-os para Cenário Original ou trocando-os para médias aritméticas dos registros adjacentes para o Cenário Expandido (Ver Seção 6.3).

![Figura 27 — Dados antes do pré-processamento Outono 2015](img/fig27-pre-outono-2015.png)

*Figura 27: Os dados antes do pré-processamento – Experimento Outono de 2015.*

### 6.2.2 Experimento Primavera - 2017

Na primavera de 2017, foi executado outro experimento com 8 colares, distribuídos em 8 vacas distintas. Foram coletados 32.304 registros em um dia. Bem como o experimento anterior, esse apontou muitos dados corrompidos, como pode-se observar na Figura 28. Os dados rotulados como NaN são nulos.

![Figura 28 — Dados antes do pré-processamento Primavera 2017](img/fig28-pre-primavera-2017.png)

*Figura 28: Os dados antes do pré-processamento – Experimento Primavera de 2017.*

O tratamento levou em consideração os dados defeituosos. Uma limpeza de dados foi executada, eliminando os dados corrompidos para o Cenário Original ou reaproveitandoos com discretização, utilizando-se de média aritmética. Algumas tags faltaram em alguns blocos de código, conforme Figura 29, obrigaram a criar essas tags faltantes e adicionar a mesma discretização para o Cenário Expandido. No Cenário Original, ele foi ignorado.

![Figura 29 — Falta de dados de um bloco $LAGM](img/fig29-falta-dados-lagm.png)

*Figura 29: Demonstração de falta de dados de um bloco de coleta. É perceptível a tag `$LAGM`, depois a falta de informações das tags de GPS e, em seguida, outra tag `$LAGM`.*

### 6.2.3 Experimento Inverno - 2018

Após a nova versão do software do microcontrolador, descrita na Subseção 5.5.2, foi executada nesse experimento. Os registros das coletas apresentaram uma quantidade menor de dados corrompidos, o que relata a Figura 30, onde é possível observar que os registros estão alinhados e conectados, seguindo o padrão inicialmente estabelecido pelos blocos de coleta Inicio e Fim. Em um dia, foram coletados 329.745 registros, de 7 colares. Graças a essa melhoria, a limpeza de dados foi mínima, a somente a discretização de alguns valores foram feitas, como a formatação da data e a hora. Nesse sentido, esse experimento contou apenas com o Cenário Original e os Cenários reduzidos (Ver Seção 6.3).

## 6.3 Cenários criados pelo Pré-processamento dos dados

Nos trabalhos anteriores (JESUS, 2014; LOMBA, 2015), houve perda de dados por conta do algoritmo utilizado pelo microcontrolador, que resultou em seu pré-processamento a eliminação desses registros, deixando apenas os dados que apresentavam valor. A adição dos Cenários foi proposta pensando em utilizar os registros corrompidos e faltantes

![Figura 30 — Dados antes do pré-processamento Inverno 2018](img/fig30-pre-inverno-2018.png)

*Figura 30: Os dados antes do pré-processamento – Experimento Inverno de 2018.*

adicionando uma média aritmética nesses, acrescentando um valor correspondente ao contexto, com o objetivo de fazer o aprendizado de máquina ser mais preciso. Também fora considerado a adição das metodologias utilizadas anteriormente e uma união entre elas, que serão descritas a seguir.

### 6.3.1 Cenários

- Cenário Original: Esse conjunto de dados consiste no mesmo formato empregado pelos trabalhos de Jesus (2014) e Lomba (2015), em que usaram os sensores de posicionamento e movimentação. Os dados corrompidos são eliminados pela Limpeza de Dados e são mantidos pela Seleção de atributos apenas os que possuem todas as informações íntegras;

- Cenário Expandido: Corrige os dados corrompidos e acrescenta dados onde existem dados ausentes, aumentando a base de dados. Para isso, utilizou-se a Limpeza de Dados para eliminar os atributos corrompidos e depois usou a técnica de Construção de atributos, utilizando-se da média aritmética dos registros vizinhos - superior e inferior - garantindo a integridade da informação, pois os dados tinham um intervalo de 1 segundo;

- Cenário Reduzido nas transições: Esse conceito surgiu com o questionamento, contrário ao anterior que aumentou a base. Neste, a ideia é reduzir dados repetitivos que podem não fazer diferença na aprendizagem da máquina. O intuito era utilizar os registros nas transições dos comportamentos, onde cada novo comportamento tem sua particularidade tanto de sensores de movimentação quanto informações de

GPS. O objetivo de sua criação é verificar sua necessidade, caso esse apresente resultados de predição melhores ou equivalentes aos anteriores, dado que a coleta de 1 a 1 segundo acaba por drenar os recursos energéticos da bateria. Outro questionamento relevante é o momento exato da transição de comportamento, pois o bovino pode realizar a mudança, mas em decorrência de muitos fatores (fadiga do coletador, lentidão do aparelho utilizado, tempo para pressionar todos os botões de seleção do comportamento) a anotação do comportamento pode não ter sido realizada no momento em que ela foi efetivamente efetuada, como a Figura 31 ilustra. Como o Apis possui a mudança de transição de comportamento, o Cenário Reduzido foi dividido em pequenas mudanças de transições, considerando esse segundo questionamento, variando de 5 a 30 segundos, ou seja, para uma mudança de comportamento ocorrida em um instante x, o pré-processamento entenderá que de x até x - 5 será esse comportamento, bem como de x até x + 5 também o será, e descartará o restante. Esse procedimento também fora adotado para as reduções de 10, 20 e 30 segundos, criando, portanto, quatro novos Cenários Reduzidos.

![Figura 31 — Tempo de ocorrência vs registro](img/fig31-tempo-ocorrencia-registro.png)

*Figura 31: O tempo de ocorrência do comportamento e o tempo de registro desse comportamento.*

Esses Cenários aumentam as possibilidades de resultados esperados, visando os recursos que o projeto possui.

### 6.3.2 Metodologias

- Metodologia Jesus: Jesus (2014) desenvolveu seu trabalho utilizando apenas dados de posicionamento. Para diversificar esses dados e adicionar alguma previsibilidade para aumentar as predições assertivas, foram construídos novos atributos utilizando-se de um registro e do registro posterior, ou seja, são calculados dois registros para gerar essas propriedades. Esses novos atributos são: Tipo Movimento, onde define para qual o lado que o animal está andando; Ângulo, que informa qual a angulação que esse movimento fez; Distância, o percurso de um registro para outro; Velocidade em M/s, sua velocidade; Aceleração, a variação de velocidade exercida durante esse intervalo; Percentuais dos registros anteriores, onde é calculado cada informação desses já criados, como média, o maior, o menor e valores acumulados. A Tabela 7 demonstra os atributos usados nessa metodologia.

**Tabela 7: Dataset Jesus (exemplo de registro)**

| Atributo | Valor | Atributo | Valor | Atributo | Valor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Colar | Colar03 | Vel KM/H | 0 | % Sem Mov | 0.865185185 |
| Hora | 131322 | Tipo Mov | Para trás | % Para Trás | 0.134814815 |
| Latitude | 2026.5956 | Ângulo | 290.220434 | Maior Vel | 5808.472146 |
| Longitude | 5443.3916 | Distância | 0.063940676 | Menor Vel | 0.067227687 |
| Graus | 125.7 | Speed M/S | 5.26E-05 | Média Vel | 3.89E-08 |
| Data | 24102017 | Aceleração | 4.22E-08 | Maior Acel | 5808.472146 |
| Menor Acel | 0.005614268 | Média Acel | 5.41E-10 | Acum Alt Mov | 125 |
| Dist Acum | 11618.38139 | Maior Dist Perc | 5808.472146 | **Comportamento** | **Em pé (parado)** |

- Metodologia Lomba: O trabalho de Lomba (2015) acrescentou os sensores de movimentação, a partir daqui era possível coletar dados de posicionamento e de movimento. Esses são os três eixos do acelerômetro, magnetômetro e giroscópio, ilustrado na Tabela 8.

**Tabela 8: Dataset Lomba (exemplo de registro)**

| Atributo | Valor | Atributo | Valor | Atributo | Valor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Colar | Colar03 | Acel X | -2554 | Acel Y | 27912 |
| Acel Z | -2554 | Magn X | 249 | Magn Y | -303 |
| Magn Z | -5 | Gyro X | 1782 | Gyro Y | 2157 |
| Gyro Z | 1782 | Hora | 131322 | Latitude | 2026.5956 |
| Longitude | 5443.3916 | Graus | 125.7 | Data | 24102017 |
| Vel KM/H | 0 | **Comportamento** | **Em pé (parado)** | | |

- Metodologia Rezende: Neste trabalho atual os dados de movimentação e posicionamento foram unidos, bem como a adição dos novos atributos proposta pela Metodologia Jesus, sendo essa a mais completa no quesito recursos de dados para o aprendizado de máquina. É possível observar esses dados na Tabela 9. Com os Cenários e as Metodologias, são desenvolvidos os modelos para o aprendizado de máquina.

**Tabela 9: Dataset Rezende (exemplo de registro)**

| Atributo | Valor | Atributo | Valor | Atributo | Valor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Colar | Colar03 | Acel X / Y / Z | -2554 / 27912 / -2554 | Magn X / Y / Z | 249 / -303 / -5 |
| Gyro X / Y / Z | 1782 / 2157 / 1782 | Hora / Data | 131322 / 24102017 | Lat / Lon | 2026.5956 / 5443.3916 |
| Graus / Vel KM/H | 125.7 / 0 | Tipo Mov | Para trás | Ângulo | 290.220434 |
| Distância | 0.063940676 | Speed M/S | 5.26E-05 | Aceleração | 4.22E-08 |
| % Sem Mov / % Para Trás | 0.865185 / 0.134815 | Maior / Menor / Média Vel | 5808.47 / 0.0672 / 3.89E-08 | Maior / Menor / Média Acel | 5808.47 / 0.0056 / 5.41E-10 |
| Dist Acum / Maior Dist | 11618.38 / 5808.47 | Acum Alt Mov | 125 | **Comportamento** | **Em pé (parado)** |

## 6.4 Criação do modelo para aprendizado

Após a execução do pré-processamento, o modelo é criado. Com três cenários e três metodologias diferentes, existem nove modelos criados para a aprendizagem de máquina (simbolicamente, pois no total são 18 se for levado em conta a divisão do Cenário Reduzido em 4 mudanças de comportamento). A Figura 32 os ilustra.

![Figura 32 — Modelos criados para aprendizado de máquina](img/fig32-modelos-ml.png)

*Figura 32: Os modelos criados para o aprendizado de máquina.*

Por último, para que o Scikit-Learn possa reconhecer todos os dados, os dados precisam ser do tipo numérico, pois ele não reconhece formato de texto. Foi aplicado a transformação de dados nos registros Tipo de Movimento e Colar, transformando-os em numéricos. Assim sendo, o dado classificado como ”Colar01” passou a ser ”1” e assim por adiante, bem como ”Para Trás” tornou-se ”1”, ”Sem movimento” ficou com ”2”, ”Para frente”, ficou como ”3”. Esse processo aumenta as características e peculiaridades de cada registro dando mais conhecimento para o aprendizado de máquina.

## 6.5 Considerações finais

Nesse capítulo foi descrito o trabalho executado no pré-processamento, um dos requisitos essenciais para o aprendizado de máquina. No próximo capítulo será o aprendizado de máquina e a avaliação dos resultados que esses obtiveram.

---

[← Capítulo 5 — Experimentos na Embrapa](05-experimentos-na-embrapa.md) | [Sumário](README.md) | [Capítulo 7 — Testes e Avaliação →](07-testes-e-avaliacao.md)
