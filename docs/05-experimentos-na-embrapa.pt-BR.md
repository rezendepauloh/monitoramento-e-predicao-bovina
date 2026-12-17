🌐 **Idioma / Language:** [English](05-experimentos-na-embrapa.md) | **Português (PT-BR)**

[← Capítulo 4 — Desenvolvimento dos Colares](04-desenvolvimento-dos-colares.md) | [Sumário](README.md) | [Capítulo 6 — Pré-processamento →](06-pre-processamento.md)

---

# 5. Experimentos na Embrapa

Este capítulo apresenta os experimentos realizados na Embrapa Gado e Corte em parceria com a FACOM/UFMS. As técnicas empregadas, bem como os equipamentos citados anteriormente foram colocados em campo para realizar os estudos propostos. Com os colares confeccionados e os devidos testes realizados, os dados foram coletados e tratados posteriormente. Esse capítulo foi segmentado na seguinte estrutura: a Seção 5.1 apresenta o Mangueiro Digital, onde são realizados os experimentos nos animais. A Seção 5.2 informa acerca dos animais utilizados nos experimentos. A Seção 5.3 trata do Software para anotações de comportamento, o Apis. A Seção 5.5 demonstra o tratamento dos dados coletados pelos sensores e a Seção 5.6 conclui o capítulo.

## 5.1 O Mangueiro Digital

O Mangueiro Digital é um laboratório de Pecuária de Precisão desenvolvido pela Embrapa Gado e Corte, em parceria com a Tramasul, em 2015. É um ambiente antiestresse para o manejo dos bovinos seguindo as orientações do Programa de Boas Práticas Agropecuárias (EMBRAPA, 2012).

![Figura 19 — Mangueiro Digital](img/fig19-mangueiro-digital.jpg)

*Figura 19: Mangueiro Digital.*

O pasto abrange uma área de $13.619{,}82\,\text{m}^2$ , constituído por um ambiente com árvores para sombras, bebedouro e capim. A estrutura desse inclui uma balança de passagem e o e-apart, uma infraestrutura composta de mecânica, eletrônica e softwares que estão associados a um chip que identifica os animais por RFID de modo rápido e seguro para o manejo (EMBRAPA, 2015a). A Figura 19 apresenta o principal arranjo de manejo dos animais. Esses adentram em fila indiana pelo percurso até serem encarcerados nesse compartimento, onde veterinários, técnicos da Embrapa e pesquisadores o tratam individualmente, conforme a ilustração mostrada na Figura 20. Aqui é o local onde são adicionados os colares, sendo bem amarrados para evitar que se soltem durante a pesquisa.

![Figura 20 — Seleção de animais no Mangueiro](img/fig20-selecao-animais.jpg)

*Figura 20: Seleção de animais no Mangueiro para a adição dos colares.*

## 5.2 Informações acerca dos animais do experimento

Oito animais estavam no pasto no período dos experimentos e estiveram sob observação, dispostos pelo pasto com alimento necessário, água e tratamento a qualquer momento pelos profissionais da Embrapa. A Figura 21 mostra os animais com os colares aguardando o manejo dos bovinos remanescentes. A escolha dos bovinos foi realizada de forma aleatória, visto que os técnicos da Embrapa deslocavam uma manada de animais até a seleção no Mangueiro Digital. A partir disso, eram colocados de acordo com os primeiros que estavam na manada. O

![Figura 21 — Animais preparados após a inserção dos colares](img/fig21-animais-colares.jpg)

*Figura 21: Animais preparados após a inserção dos colares.*

restante era separado para outra região, a fim de deixar apenas os oito selecionados para a experimentação.

## 5.3 Software Apis

Para realizar a aplicação dos algoritmos de classificação supervisionada, é preciso aplicar as classes que serão analisadas pelo software posteriormente. As instâncias criadas são os comportamentos que os bovinos realizam. Para essa tarefa, é necessário anotar os mesmos no momento em que o experimento é realizado. Nos trabalhos de Godsk e Kjaergaard (2011) foram executados testes similares, porém com anotações feitas por pesquisadores em pranchetas com caneta e papel. Esse procedimento, além do esforço de transferir para informações digitais, pode gerar erros no momento da anotação. Diante desses fatores, Jesus (2014) desenvolveu o primeiro protótipo do Apis, o software de anotações de comportamento. O aplicativo foi desenvolvido para aparelhos Android, possui botões grandes para facilitar o registro no momento da coleta. Mais tarde, Lomba (2015) adicionou mais comportamentos dos originais do trabalho anterior, sendo possível cadastrar até 6 comportamentos, sendo configurados antes da coleta (Figura 22(a)) e também adicionou até 4 colares para serem anotados durante os seus experimentos. Esse trabalho sentiu a necessidade de acrescentar mais 4 colares para os registros

| (a) Pré-Seleção | (b) Botões | (c) Comportamentos |
| :---: | :---: | :---: |
| ![Pré-Seleção](img/fig22a-apis-pre-selecao.png) | ![Botões](img/fig22b-apis-botoes.png) | ![Comportamentos](img/fig22c-apis-comportamentos.png) |

*Figura 22: O Software de Coleta de Comportamento – Apis.*

e a coloração dos botões para a identificação no pasto, conforme é possível analisar na Figura 22(b). Foi adicionado um alerta de notificação para lembrar o analista de efetuar a coleta a cada 5 minutos. Como o software havia sido desenvolvido para versões anteriores ao Android Marshmallow (Versão 6.0), a instalação no aparelho que seria utilizado nos experimentos não

foi bem sucedida. As permissões do GPS, a partir dessa versão, devem ser aceitas no momento da instalação de algum aplicativo, o que bloqueava a instalação original (ANDRIOTIS; SASSE; STRINGHINI, 2016). Foi preciso editar alguns scripts e atualizá-los para o funcionamento dessa versão adiante. Smith et al. (2016) utilizaram uma fonte similar, a aplicação WhatISee. Basicamente, ele pode fazer observações comportamentais de variados objetos no campo. Ao pressionar um botão, é possível registrar o comportamento, a ação, hora, data e o tempo decorrido desde o início da sessão e a localização (latitude, longitude e altitude). Assim como o Apis, é possível editar as classes antes da coleta para que o sistema cadastre conforme o objetivo. Os registros são enviados posteriormente por email e existe um alerta de vibração e/ou som para alertar dos intervalos entre as coletas.

### 5.3.1 Comportamentos

Para adicionar classes para posterior classificação por Aprendizado de Máquina, a anotação no Apis foi realizada. Os comportamentos continuaram sendo os mesmos catalogados por Lomba (2015), sendo: Ruminando (Em pé), Ruminando (Deitado), Andando (Figura 23(d)), Comendo/Procurando (Figura 23(c)), Em Pé (Parado) (Figura 23(b)), Deitado (Parado) (Figura 23(a)). O objetivo era fazer a anotação do comportamento em um intervalo de no máximo 5 minutos. Caso o bovino permanecesse no mesmo comportamento em 5 minutos, um novo registro era adicionado na mesma classe, por exemplo: o animal está deitado e continuou deitado durante o intervalo de 5 minutos, então é registrado ”Deitado” novamente. Se houver a transição de comportamento dentro desse intervalo, esse é registrado, como exemplo se o bovino está deitado e se levantou, nesse instante é registrado o comportamento ”Em Pé”. Algumas vezes não é possível registrar o valor no instante correto, pois a transição pode ser realizada por vários animais sendo observados e o cadastro é individual, contudo um dos cenários que serão discutidos no Capítulo 6 tentará sanar esse problema atribuindo as mesmas classes de comportamento em intervalos das transições, tanto para períodos posteriores à transição quanto anteriores.

### 5.3.2 Dados coletados

O uso do software de coleta simplificou as anotações dos comportamentos. Os registros transcritos são armazenados em um documento de texto na memória interna do aparelho, contendo: ID do Colar anotado; Latitude; Longitude; Data e Hora; Cor do colar anotado e Comportamento.

| (a) Deitado | (b) Parado |
| :---: | :---: |
| ![Deitado](img/fig23a-deitado.jpg) | ![Parado](img/fig23b-parado.jpg) |

| (c) Andando | (d) Comendo |
| :---: | :---: |
| ![Andando](img/fig23c-andando.jpg) | ![Comendo](img/fig23d-comendo.jpg) |

*Figura 23: Os comportamentos bovinos ilustrados no experimento.*

O Apêndice B apresenta a saída final do Apis, com os registros catalogados no momento do experimento.

## 5.4 Disposição do Colar no Animal

A caixa onde é acondicionado os componentes precisa ser posicionada abaixo do pescoço do animal, pois é um padrão onde as coletas foram aplicadas nos trabalhos anteriores (LOMBA, 2015). A posição foi escolhida visto que os sensores registram os 3 eixos cartesianos (X, Y e Z). Se por algum acaso o posicionamento de algum colar estiver fora dessa regra, os dados coletados estarão prejudicados, por que estarão com os registros fora desse padrão, ameaçando sua validade bem como as próximas etapas do projeto.

## 5.5 Dados coletados pelos componentes

As coletas dos dados nos colares foram executadas em experimentos no Mangueiro Digital. As placas dos sensores foram numeradas, bem como os cartões SD para a fácil identificação e futura classificação. Os textos foram divididos por fase de coleta, cada um representado por um dia de experimento.

### 5.5.1 Experimento - Primavera de 2017

O experimento durou aproximadamente 06 horas e 28 minutos e o clima estava com o céu limpo. Foram utilizadas oito vacas, sendo que apenas uma possuía o chifre deteriorado, fazendo com que os peões aplicassem uma pomada para tratamento. Foram coletados 20.320 registros, sendo cinco colares, em algum momento de brusco movimento do animal, fez com que o cartão de memória se soltasse do circuito, não coletando as informações. A Tabela 4 apresenta as características dos animais utilizados no experimento, tais como informações sobre raça, sexo, tempo de funcionamento e quantidade de dados coletados. Os colares com informações zeradas falharam no experimento ou por conta da bateria, ou por conta do cartão não ter registrado a entrada de dados.

**Tabela 4: Características dos animais utilizados no experimento Primavera de 2017**

| ID do Animal | ID do Colar | Raça | Sexo | Duração de tempo do colar | Quantidade de dados coletados |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 2990 | Colar 01 | Nelore | Fêmea | 00:00:00 | 0 |
| 1619 | Colar 02 | Nelore | Fêmea | 00:00:00 | 0 |
| 413 | Colar 03 | Nelore | Fêmea | 05:14:26 | 26.260 |
| 2846 | Colar 04 | Nelore | Fêmea | 00:00:00 | 0 |
| 453 | Colar 05 | Nelore | Fêmea | 01:45:37 | 149 |
| 2573 | Colar 06 | Nelore | Fêmea | 00:00:00 | 0 |
| 619 | Colar 07 | Nelore | Fêmea | 00:19:03 | 5.895 |
| 32 | Colar 08 | Nelore | Fêmea | 00:00:00 | 0 |

Os dados foram divididos em dois lotes: Registros dos sensores de movimentação e registro de posicionamento. As estruturas básicas das informações dos sensores seguiu conforme as instruções determinadas por Lomba (2015). Os registros começam com um identificador $LAGM, seguido por: ID do Colar anotado; Cor do Colar; Eixo X, Y e Z do acelerômetro; Eixo X, Y e Z do magnetômetro; Eixo X, Y e Z do giroscópio; String MGAL (LAGM invertido, um rótulo para facilitar os trabalhos de pré-processamento posteriores); após os sensores de movimentação, surgem os registros do GPS seguindo a estrutura do protocolo NMEA 0183 (BETKE, 2000). Como alguns registros para esse estudo são dispensáveis, foram utilizados apenas: O $GPRMC, que é a informação mínima recomendada para navegação, onde é retirado a Latitude, a Longitude, Hora e Data; O $GPGSA, onde é coletado os DOPs de precisão geométrica, descritos na Subseção 4.1.1; e o $GPVTG que informa a quantidade de velocidade em KM/H. Com relação aos dados, em determinados trechos, os levantados pelos sensores de movimentação registravam duas ou três vezes para cada inserção do sensor de posicionamento. A Figura 24 demonstra um exemplo.

![Figura 24 — Duplicação de sensores](img/fig24-duplicacao-sensores.png)

*Figura 24: Duplicação de informações dos sensores de movimentação na base do colar.*

### 5.5.2 Experimento - Inverno de 2018

O algoritmo do microcontrolador foi aperfeiçoado utilizando a biblioteca TinyGPS++, mesma usada no trabalho de Dadalt (2017). Essa adição, mais o script que invoca os sensores de movimentação, adicionam mais confiabilidade na informação, ocasionando menos falhas nos dados de GPS, um código reduzido e diminuição de recursos utilizados no préprocessamento. A Tabela 5 apresenta as características dos animais do experimento. Vale a observação que nenhum animal foi repetido de um experimento ao outro. Assim como o anterior, os dados zerados não catalogaram registros devido a algum problema durante o experimento, que pode ser bateria ou erro na entrada de dados.

**Tabela 5: Características dos animais utilizados no experimento Inverno de 2018**

| ID do Animal | ID do Colar | Raça | Sexo | Duração de tempo do colar | Quantidade de dados coletados |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 4897 | Colar 01 | Nelore | Fêmea | 08:32:53 | 225.520 |
| 852 | Colar 02 | Nelore | Fêmea | 00:00:00 | 0 |
| 2874 | Colar 03 | Nelore | Fêmea | 00:00:00 | 0 |
| 1953 | Colar 04 | Nelore | Fêmea | 06:55:17 | 26.122 |
| 743 | Colar 05 | Nelore | Fêmea | 06:54:15 | 26.016 |
| 2698 | Colar 06 | Nelore | Fêmea | 07:15:29 | 30.018 |
| 7465 | Colar 07 | Nelore | Fêmea | 06:07:47 | 22.069 |

A estrutura das informações é definida como: a tag INFO identifica o colar e a cor utilizada; $GPS informa as informações de posicionamento; $Acel, $Magn e $Giro são informações das coordenadas cartográficas dos registros de movimentação nos eixos X, Y e Z. Todos possuem uma tag INICIO e FIM para delimitar a informação de um período. A Figura 25 apresenta uma um trecho retirado da saída de dados do colar.

![Figura 25 — Exemplo de dados Inverno 2018](img/fig25-dados-inverno-2018.png)

*Figura 25: Exemplo de dados apresentados no experimento Inverno de 2018.*

O experimento durou 07 horas e 27 minutos e o clima estava ensolarado. Foram utilizadas sete vacas, uma a menos pois um colar apresentou problemas técnicos, impossibilitando sua utilização. Um ponto importante a se observar era a vaca de colar branco, que esteve em todo o processo mais afastada das demais e incomodada quando os analistas que anotavam os comportamentos se aproximavam, apresentando comportamento agressivo. Diferente do primeiro experimento, após a atualização do algoritmo, a coleta apresentou pouca ou nenhuma anulação (dados corrompidos).

![Figura 26 — Circuito destruído após experimento](img/fig26-circuito-destruido.jpg)

*Figura 26: Após experimento, o circuito retornou destruído.*

O colar Amarelo, no final do experimento, voltou destruído, conforme a Figura 26, fruto do possível movimento brusco do animal.

## 5.6 Considerações finais

Neste capítulo foram apresentados os detalhes dos experimentos na Embrapa Gado e Corte, informações sobre os animais, o Mangueiro digital e o espaço do pasto, o software de anotação, informações sobre os comportamentos bovinos, os dados coletados, alguns

problemas encontrados ao receber os dados. O próximo passo é realizar os tratamentos necessários nas bases coletadas para posterior adição na inteligência de máquina.

---

[← Capítulo 4 — Desenvolvimento dos Colares](04-desenvolvimento-dos-colares.md) | [Sumário](README.md) | [Capítulo 6 — Pré-processamento →](06-pre-processamento.md)
