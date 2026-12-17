🌐 **Idioma / Language:** [English](04-desenvolvimento-dos-colares.md) | **Português (PT-BR)**

[← Capítulo 3 — Trabalhos Relacionados](03-trabalhos-relacionados.md) | [Sumário](README.md) | [Capítulo 5 — Experimentos na Embrapa →](05-experimentos-na-embrapa.md)

---

# 4. Desenvolvimento dos Colares

Os colares possuem um microcontrolador central que controla os sensores de movimentação e de posicionamento que serão detalhados adiante. Esse capítulo irá apresentar o desenvolvimento dos colares. A Seção 4.1 mostrará os sensores utilizados em nosso experimento. A Seção 4.2 apresentará a confecção dos colares. A Seção 4.3 detalhará o processo de produção das placas de circuitos. A Seção 4.4 informará a programação incluída nas placas e testes do sistema e a Seção 4.5 concluirá a experiência.

## 4.1 Sensores utilizados

Os colares usaram sensores, como descritos na Seção 2.1, para as coletas de informações dos experimentos que serão detalhados a seguir. O módulo GPS é o sensor de posicionamento e o MinIMU é o sensor de movimentação.

### 4.1.1 Módulo GPS

Foi empregado o módulo receptor de GPS da SparkFun, o Vênus (Figura 13). É um sensor de baixo custo e também consome pouca energia, bastando uma tensão de 3,3 V e consumo máximo de 6 mA. Sua arquitetura apresenta o chipset Venus638FLPx com taxa de atualização de 1 Hz, podendo ser configurado para até 20 Hz, facilitando também a integração com Arduinos (ELETRONICS, 2015c).

![Figura 13 — SparkFun Venus GPS](img/fig13-sparkfun-venus-gps.png)

*Figura 13: SparkFun Vênus GPS (ELETRONICS, 2015c).*

A precisão do módulo GPS é importante para a identificação das atividades, visto que um erro nos registros que se torna constante pode influenciar nas predições do comportamento. De acordo com a Sparkfun Electronics, a acurácia do módulo é de 2,5m.

Para quantificar a taxa de erro que o GPS pode obter, existe, dentre outras formas de análise, o GDOP (Geometric Dilution Of Precision, ou Diluição de precisão Geométrica), que está contido no protocolo NMEA 0183 (BETKE, 2000). O GDOP descreve o erro causado pela posição relativa dos satélites GPS sob o receptor, onde quanto mais satélites esse puder captar, mais preciso serão os dados por ele registrados. A Tabela 2 demonstra os níveis de granularidade do DOP, sendo que o mais baixo é mais preciso.

**Tabela 2: Níveis de precisão do DOP**

| Nível DOP | Qualidade | Descrição |
| :---: | :--- | :--- |
| `< 1` | Ideal | Nível de confiança mais alto; máxima precisão possível em todos os momentos. |
| `1–2` | Excelente | Medições precisas |
| `2–5` | Bom | Medições com precisão adequadas |
| `5–10` | Moderado | Qualidade moderada. Correção recomendada |
| `10–20` | Fraco | Nível de confiança baixo. Considere descartar dados |
| `> 20` | Ruim | Precisão muito baixa. Erros podem atingir 300 metros |

### 4.1.2 Sensores de Movimentação

O MinIMU 9DOF v3 da Pololu (Figura 14) é a placa de sensores de movimentação, aplicados em um componente do tamanho de uma moeda. O chip LSM303D faz o trabalho de capturar os movimentos de aceleração e magnetômetro, enquanto o chip L3GD20H pelo giroscópio. O consumo de energia é similar ao Vênus da SparkFun, com tensões entre 2,5 V até 5,5 V e consumo de até 6mA (ELETRONICS, 2015a).

![Figura 14 — Pololu MiniIMU 9DOF v3](img/fig14-pololu-miniimu.png)

*Figura 14: Pololu MiniIMU 9DOF v3 (ELETRONICS, 2015a).*

### 4.1.3 Armazenamento de dados coletados

Para o armazenamento dos dados coletados nos experimentos, foi empregado o OpenLog da SparkFun Eletronics (Figura 15). Permite registrar as informações seriais recebidas de 2.400 a 115.200 bps e suporta cartões Micro SD de até 16 GB (ELETRONICS, 2015b).

![Figura 15 — SparkFun OpenLog](img/fig15-sparkfun-openlog.png)

*Figura 15: SparkFun OpenLog (ELETRONICS, 2015b).*

### 4.1.4 Arduino Fio

O processador central é o Arduino Fio (Figura 16), um microcontrolador opensource de prototipagem eletrônica baseado no ATmega328V, funcionando a 3,3V e frequência de 8 MHz. Dispõe de 14 pinos de entrada/saída digitais, 8 entrada analógicas, um ressonador1 on-board, um botão de reinicialização e alguns furos para posterior adição de cabeçotes de pino. Possui conexões para uma bateria de lítio e também um circuito para carregamento USB. Na parte traseira, uma tomada XBee para conexões sem fio usando a tecnologia ZigBee. O Arduino Fio foi projetado por Shigeru Kobayashi e fabricado pela SparkFun Electronics (ARDUINO, 2015).

![Figura 16 — Arduino Fio](img/fig16-arduino-fio.png)

*Figura 16: Arduino Fio (ARDUINO, 2015).*

Quando a solução estiver completa, poder-se-á usar os chips citados para desenvolver uma prototipação em um circuito dedicado para miniaturização, tendo apenas os componentes necessários para o processo da coleta.

## 4.2 Confecção dos Colares

Foram usados cintos de couro com caixas acopladas e fechadas com uma fita de polietileno e trama de tecido com adesivo à base de resina e borracha, conhecida como Silver Tape. Essas servem para armazenar os componentes eletrônicos que serão operados para adicionar as informações no pasto. O cinto possui um comprimento de 130 cm, 4cm de largura e 0,5 cm de espessura. O material, já utilizado nos trabalhos de Oliveira (2013), Jesus (2014), Lomba (2015), permite o manuseio facilitado no Mangueiro Digital e 1

Ressonador é um dispositivo que exibe a ressonância ou o comportamento ressonante, oscilando em determinadas frequências, conhecidas como frequências de ressonância, sendo suas amplitudes maiores que as demais.

os animais já estão acostumados a utilizá-los, o que não interferirá em seu comportamento nos experimentos.

![Figura 17 — Colares identificados por cores](img/fig17-colares-cores.jpg)

*Figura 17: Colares identificados por cores.*

Como oito colares no pasto seriam difíceis de identificar à distância, foi proposto que esses fossem pintados em cores diferentes, como representado pela Figura 17, facilitando a sua identificação nos cadastros e também na diminuição dos erros destes. O colar é constituído também da antena do módulo GPS, lacrada para fora da caixa com a Silver Tape, pois não havia espaço o suficiente nela para a adição, bem como ameaçaria atrapalhar o sinal recebido. Como sugeriu Lomba (2015), a posição de adição dos colares nos bovinos foi definida para que a antena do GPS ficasse exposta na região superior do bovino, enquanto a caixa com as placas de sensores ficasse fixada abaixo do pescoço. A identificação dos oito colares foi dada pela nomenclatura identificada na Tabela 3.

## 4.3 Produção das placas de circuitos

A construção dos circuitos foi prensada em placas de fenolite perfuradas, com componentes soldados. A utilização de fios de cobre fortalece as conexões entre os componentes. Conforme a orientação informada por Lomba (2015), os componentes foram soldados diretamente nas placas, para evitar problemas de mal contato e possuírem mais estabilidade nos experimentos na Embrapa.

**Tabela 3: Identificação dos colares segundo as cores**

| ID Colar | Cor |
| :--- | :--- |
| Colar 01 | Azul |
| Colar 02 | Verde |
| Colar 03 | Amarelo |
| Colar 04 | Roxo |
| Colar 05 | Marrom |
| Colar 06 | Laranja |
| Colar 07 | Branco |
| Colar 08 | Verde Folha |

As placas desenvolvidas por Lomba (2015) receberam mudanças em seu design. Para torná-las compactas, foi aproximado os circuitos do microcontrolador na placa perfurada. Isso tornou capaz de caixas menores serem adicionadas, evitando que os circuitos sofram com impactos durante os experimentos em campo no Mangueiro Digital.

![Figura 18 — Placas identificadas por numeração](img/fig18-placas-circuitos.jpg)

*Figura 18: Placas identificadas por numeração.*

## 4.4 Implementação do código

Os códigos dos sensores registravam também as informações das cores dos colares, o que facilita nas identificações das classificações supervisionadas. O algoritmo na versão 1 pode ser analisado no Apêndice A, as versões posteriores integraram novas bibliotecas que sanavam problemas de conflito nos dados. Como o microcontrolador possui apenas um canal de comunicação Serial2 , todos os componentes, com exceção dos sensores de Movimentação (utiliza a comunicação $\text{I}^2\text{C}$ 2

Comunicação Serial é o processo de envio de dados bit a bit, de forma sequencial, num canal de comunicação ou barramento de dados.

), concorrem pelo mesmo barramento. Foi desenvolvido um algoritmo para que as comunicações entre dispositivos não conflitem uns com os outros. Um dos problemas, também enfrentados por Lomba (2015) foi a integração entre os registros dos sensores e do GPS. Em alguns casos, a cada registro armazenado pelo GPS, existem até três registros dos sensores de movimentação. A Seção 5.5 apresentará com mais detalhes esse problema. Dadalt (2017) solucionou esse problema utilizando a biblioteca TinyGPS++, que fornece métodos simples para extrair informações dos recursos disponíveis do protocolo NMEA. É herdeiro do TinyGPS - utilizado nos trabalhos anteriores -, contudo seus métodos são mais simples de serem utilizados, tornando-se uma alternativa que elimina informações desnecessárias ao experimento, bem como redução da quantidade de dados defeituosos na saída (HART, 2014).

## 4.5 Considerações finais

Nesse capítulo foram descritos os materiais e a confecção do equipamento, bem como os modelos dos sensores e suas respectivas características, e o estado como foram recebidos dos trabalhos anteriores. O desenvolvimento das identificações de cada colar, como a pintura, também foi relatada e o desenvolvimento das placas de circuitos, desde a compactação dos sensores e a implementação do código que fará a coleta dos dados nos experimentos em campo. Sugestões como o desenvolvimento de um circuito único, minimizando o espaço dos componentes, foi proposto para trabalhos futuros, podendo, com os experimentos corretos, sofrer menos danos no Mangueiro Digital, visto a instabilidade com que esses são expostos aos bovinos. No entanto, ainda existe um problema ao implementar a RSSF junto com os sensores de movimentação. Os dados são transmitidos pelo sensor de rede quando utilizamos apenas os sensores de posicionamento, entretanto quando são acrescentados os sensores de movimentação, o envio é cessado. Testes futuros serão feitos a fim de resolver esse problema.

3

Inter-Integrated Circuit - É um protocolo de barramento que utiliza um modelo de trabalho masterslave, onde sempre haverá um dispositivo trabalhando como master e os demais atuando como slave. O master coordena a comunicação, enviando informações para os slaves e permitindo sua transmissão. No Arduino, esse tipo de comunicação é extremamente útil, pois reduz a quantidade de pinos de conexão, pois será usado os mesmos fios, sendo esse 1 ou até 127 dispositivos ligados nesse barramento.

---

[← Capítulo 3 — Trabalhos Relacionados](03-trabalhos-relacionados.md) | [Sumário](README.md) | [Capítulo 5 — Experimentos na Embrapa →](05-experimentos-na-embrapa.md)
