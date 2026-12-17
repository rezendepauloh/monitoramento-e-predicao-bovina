🌐 **Idioma / Language:** [English](00-elementos-pre-textuais.md) | **Português (PT-BR)**

[Sumário](README.md) | [Capítulo 1 — Introdução →](01-introducao.md)

---

<p align="center">
  <img src="img/logo-ufms-capa.png" alt="Logo UFMS" width="120" />
</p>

# Predição do Comportamento Bovino com Sensores de Posição e Movimentação

**Autor:** Paulo Henrique Gonçalves Rezende  
**Instituição:** Universidade Federal de Mato Grosso do Sul (UFMS) — Faculdade de Computação (FACOM)  
**Programa:** Mestrado Profissional em Computação Aplicada  
**Local e Data:** Campo Grande – MS, Setembro de 2019  
**Orientadora:** Profª. Drª. Hana Karina Salles Rubinsztejn  
**Coorientador:** Prof. Dr. Pedro Paulo Pires  

## Banca Examinadora *(04 de setembro de 2019)*

- **Profª. Drª. Hana Karina Salles Rubinsztejn** — Orientadora (FACOM/UFMS)
- **Prof. Dr. Pedro Paulo Pires** — Coorientador (Embrapa Gado de Corte)
- **Prof. Dr. Irineu Sotoma** — Convidado
- **Prof. Dr. Eraldo Luis Rezende Fernandes** — Convidado

## Ficha Catalográfica

> Paulo Henrique Gonçalves Rezende. *Predição do Comportamento Bovino com Sensores de Posição e Movimentação*. Campo Grande – MS, Setembro de 2019. 108 p. : il. (algumas color.) ; 30 cm. Dissertação (Mestrado) – Universidade Federal de Mato Grosso do Sul – UFMS, Faculdade de Computação, Mestrado em Computação Aplicada, Setembro de 2019.  
> 1. Comportamento animal. 2. Pecuária de precisão. 3. Aprendizado de Máquina. 4. Rede de Sensores sem Fio. CDU 02:141:005.7

## Dedicatória

> *Este trabalho é dedicado às crianças adultas que, quando pequenas, sonharam em se tornar cientistas.*

## Agradecimentos

Primeiramente a Deus, que me deu o dom da vida e, sempre nos momentos mais difíceis, me deu forças para continuar trilhando esse árduo caminho. A minha família, meus pais Astro e Cátia, e ao meu irmão Bruno, por reconhecerem a importância do mestrado e me incentivarem a prosseguir sempre em frente. Aos meus queridos amigos da AGETIC/UFMS, por onde trabalhei alguns anos, em especial à equipe da Sala 11: Egon Dadalt, César Cardoso, Celso Sabanae, Jeferson Soares e Ana Policarpo por me auxiliarem e ajudarem a sanar muitas dúvidas. Aos meus amigos do Ministério Público do Estado de Mato Grosso do Sul, na coordenadoria da SEPLANGE, por acreditarem e incentivarem a concluir o mestrado, e o pessoal da STI, que sempre me auxiliou com solução de dúvidas e auxílio pedagógico, com os conhecimentos aqui adquiridos seremos capazes de integrar ainda mais nossas soluções. Aos meus professores, desde o Ensino Fundamental até essa Pós-Graduação, que moldaram meu saber e caráter em todos esses anos. Esse título também pertence à vocês. A professora Dra. Hana Karina Salles Rubinsztejn, que, além de me orientar, auxiliou com aspectos essenciais para a adição de conteúdo nesse trabalho. Obrigado pela paciência e respeito. Ao Dr. Pedro Paulo Pires, pela humildade e por estar sempre disposto a contribuir com informações para melhorar a aferição de dados. Ao Prof. Dr. Eraldo Luis Rezende Fernandes que auxiliou com informações sobre Aprendizado de Máquina e Inteligência Artificial, e ao apoio e incentivo no final do projeto. Meu agradecimento eterno. A equipe da Embrapa Gado de Corte e do Mangueiro Digital, Quintino Izidio dos Santos Neto e Camilo Carromeu, que estiveram presentes durante os experimentos e contribuíram emocionalmente para a continuação do projeto. Aos meus amigos que ganhei durante o programa do mestrado, Luciano Corrêa, Fernando Fernandes, Fernando Rech, Adair Oliveira, Geazy Menezes, Ederson da Costa, Higor Nucci, Igor Ortiz e outros pelo apoio emocional e força durante as disciplinas que fizemos juntos e nos corredores da UFMS, sempre auxiliando com informações e palavras animadoras. Aos meus melhores amigos, Mária Luísa Marques, Endi Queiroz, Rogger Pelzl, Vandressa Xavier, Lucas Recalde, Bruno Roja, Byanca Goés, nosso grupo intitulado VANGUARDAS, desde o ensino médio. Quero dizer para vocês que ainda continuo esperançoso

para mudar o mundo e esse trabalho, além de homenageá-los, serve como propósito de que continuo nesse caminho.

## Epígrafe

> *"A ciência atua na fronteira entre o conhecimento e a ignorância, sem medo de admitir que não sabemos. Não há nenhuma vergonha nisso. A única vergonha é fingir que temos todas as respostas."*  
> — **Neil DeGrasse Tyson**

## Resumo

No âmbito da Pecuária de Precisão, este trabalho visa a identificação do comportamento bovino, ressaltando o reconhecimento de padrões dos animais no pasto, registrados através de sensores de sua movimentação e utilização de algoritmos de classificação supervisionada. Colares contendo GPS, giroscópio, magnetômetro e acelerômetro foram colocados em animais e em diversos experimentos na Embrapa Gado de Corte para coletar esses dados. Enquanto os bovinos estavam percorrendo o pasto no seu habitat natural, foram registrados manualmente as informações de seu comportamento por meio de um software em dispositivo móvel. Após o experimento, foram reunidos os dados e pré-processados com inclusão de metodologias e métricas para aperfeiçoamento do aprendizado de máquina supervisionado, que foram identificadas como Cenários e então treinados e testados. Dentre eles, o Cenário que melhor apresentou resultados obteve 48% de acertos na média aritmética dos algoritmos testados. Essa pesquisa conta com o apoio e parceria entre Embrapa Gado e Corte e FACOM/UFMS. 

**Palavras-chave:** Pecuária de precisão. Comportamento Bovino. Aprendizado de Máquina. Sensores

## Abstract

Within the scope of Precision Livestock, this work aims to identify bovine behavior, highlighting the recognition of animal patterns in the pasture, recorded through movement sensors and the use of supervised classification algorithms. Necklaces containing GPS, gyroscope, magnetometer and accelerometer were placed on animals and in several experiments at Embrapa Gado de Corte to collect this data. While cattle were roaming the pasture in their natural habitat, their behavior information was manually recorded using software on a mobile device. After the experiment, data were gathered and preprocessed with the inclusion of methodologies and metrics to improve supervised machine learning, which were identified as Scenarios and then trained and tested. Among them, the scenario that presented the best results obtained 48% of correct answers in the arithmetic average of the tested algorithms. This research has the support and partnership between Embrapa Gado de Corte and FACOM/UFMS. Key-words: Precision livestock farming. Cattle behavior. Machine Learning. Sensors.

## Lista de Abreviaturas e Siglas

| Sigla | Significado |
| :--- | :--- |
| **ADC** | Conversor Analógico/Digital |
| **BSD** | Berkeley Software Distribution License |
| **CSMA-CA** | Carrier Sense Multiple Access - Collision Avoidance |
| **e-SAPI** | Sistema Agropecuário de Produção Integrada |
| **EMBRAPA** | Empresa Brasileira de Pesquisa Agropecuária |
| **FACOM** | Faculdade de Computação da UFMS |
| **GDOP** | Geometric Dilution of Precision |
| **GPLv3** | General Public License version 3 |
| **GPS** | Global Positioning System |
| **IA** | Inteligência Artificial |
| **IBGE** | Instituto Brasileiro de Geografia e Estatística |
| **IEEE** | Institute of Electrical and Electronic Engineers |
| **IoT** | Internet of Things |
| **KDD** | Knowledge Discovery in Database |
| **KNN** | K Nearest Neighbors |
| **MAPA** | Ministério da Agricultura, Pecuária e Abastecimento |
| **NMEA** | National Marine Electronics Association |
| **RFID** | Radio-Frequency IDentification |
| **RSSF** | Redes de Sensores Sem Fio |
| **RTF** | Rich Text Format |
| **SVM** | Support Vector Machines |
| **UFMS** | Universidade Federal de Mato Grosso do Sul |
| **WEKA** | Waikato Environment for Knowledge Analysis |
| **WSN** | Wireless Sensor Networks |

---

[Sumário](README.md) | [Capítulo 1 — Introdução →](01-introducao.md)
