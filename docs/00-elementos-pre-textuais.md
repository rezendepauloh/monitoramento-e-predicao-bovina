🌐 **Language / Idioma:** **English** | [Português (PT-BR)](00-elementos-pre-textuais.pt-BR.md)

[Table of Contents](README.md) | [Chapter 1 — Introduction →](01-introducao.md)

---

<p align="center">
  <img src="img/logo-ufms-capa.png" alt="UFMS Logo" width="120" />
</p>

# Cattle Behavior Prediction with Position and Movement Sensors

**Author:** Paulo Henrique Gonçalves Rezende  
**Institution:** Federal University of Mato Grosso do Sul (UFMS) — Faculty of Computing (FACOM)  
**Program:** Professional Master's in Applied Computing  
**Location and Date:** Campo Grande – MS, Brazil, September 2019  
**Advisor:** Prof. Dr. Hana Karina Salles Rubinsztejn  
**Co-advisor:** Prof. Dr. Pedro Paulo Pires  

## Examination Board *(September 4, 2019)*

- **Prof. Dr. Hana Karina Salles Rubinsztejn** — Advisor (FACOM/UFMS)
- **Prof. Dr. Pedro Paulo Pires** — Co-advisor (Embrapa Beef Cattle)
- **Prof. Dr. Irineu Sotoma** — External Examiner
- **Prof. Dr. Eraldo Luis Rezende Fernandes** — External Examiner

## Cataloging Data

> Paulo Henrique Gonçalves Rezende. *Predição do Comportamento Bovino com Sensores de Posição e Movimentação* (*Cattle Behavior Prediction with Position and Movement Sensors*). Campo Grande – MS, September 2019. 108 p. : ill. (some color) ; 30 cm. Thesis (Master's) – Federal University of Mato Grosso do Sul – UFMS, Faculty of Computing, Master's in Applied Computing, September 2019.  
> 1. Animal behavior. 2. Precision livestock farming. 3. Machine Learning. 4. Wireless Sensor Network. UDC 02:141:005.7

## Dedication

> *This work is dedicated to the grown-up children who, when they were young, dreamed of becoming scientists.*

## Acknowledgments

First to God, who gave me the gift of life and, always in the hardest moments, gave me strength to keep walking this arduous path. To my family, my parents Astro and Cátia, and my brother Bruno, for recognizing the importance of the Master's degree and encouraging me to always move forward. To my dear friends at AGETIC/UFMS, where I worked for a few years, especially the Room 11 team: Egon Dadalt, César Cardoso, Celso Sabanae, Jeferson Soares, and Ana Policarpo for helping me and answering many questions. To my friends at the Public Prosecutor's Office of the State of Mato Grosso do Sul (SEPLANGE) and the STI team, for believing in and encouraging me to complete the Master's degree. To my teachers, from elementary school through graduate school, who shaped my knowledge and character over all these years. To Prof. Dr. Hana Karina Salles Rubinsztejn, who, besides advising me, helped with essential aspects of this work—thank you for your patience and respect. To Dr. Pedro Paulo Pires, for his humility and constant willingness to contribute to improving data collection. To Prof. Dr. Eraldo Luis Rezende Fernandes, who helped with Machine Learning and Artificial Intelligence, and for his support at the end of the project. To the Embrapa Beef Cattle and Digital Corral (*Mangueiro Digital*) team, Quintino Izidio dos Santos Neto and Camilo Carromeu, who were present during the experiments and provided great support. To my friends from the Master's program, Luciano Corrêa, Fernando Fernandes, Fernando Rech, Adair Oliveira, Geazy Menezes, Ederson da Costa, Higor Nucci, Igor Ortiz, and others, for their support during classes. And to my best friends, Mária Luísa Marques, Endi Queiroz, Rogger Pelzl, Vandressa Xavier, Lucas Recalde, Bruno Roja, and Byanca Goés (our group VANGUARDAS since high school): I am still hopeful about changing the world, and this work is a tribute to you.

## Epigraph

> *"Science operates on the frontier between knowledge and ignorance, without fear of admitting that we do not know. There is no shame in that. The only shame is pretending that we have all the answers."*  
> — **Neil DeGrasse Tyson**

## Abstract (PT-BR Summary)

Within the scope of Precision Livestock Farming, this work aims to identify cattle behavior, highlighting the recognition of animal patterns in the pasture, recorded through movement sensors and the use of supervised classification algorithms. Collars containing GPS, gyroscope, magnetometer, and accelerometer were placed on animals in several experiments at Embrapa Beef Cattle to collect this data. While cattle were roaming the pasture in their natural habitat, their behavior information was manually recorded using software on a mobile device. After the experiment, data were gathered and preprocessed with the inclusion of methodologies and metrics to improve supervised machine learning, which were identified as Scenarios and then trained and tested. Among them, the scenario that presented the best results obtained 48% accuracy in the arithmetic average of the tested algorithms. This research was supported by the partnership between Embrapa Beef Cattle and FACOM/UFMS.

**Keywords:** Precision livestock farming. Cattle behavior. Machine Learning. Sensors.

## List of Abbreviations and Acronyms

| Acronym | Meaning |
| :--- | :--- |
| **ADC** | Analog-to-Digital Converter |
| **BSD** | Berkeley Software Distribution License |
| **CSMA-CA** | Carrier Sense Multiple Access - Collision Avoidance |
| **e-SAPI** | Integrated Beef Production System |
| **EMBRAPA** | Brazilian Agricultural Research Corporation |
| **FACOM** | Faculty of Computing at UFMS |
| **GDOP** | Geometric Dilution of Precision |
| **GPLv3** | General Public License version 3 |
| **GPS** | Global Positioning System |
| **IA / AI** | Artificial Intelligence |
| **IBGE** | Brazilian Institute of Geography and Statistics |
| **IEEE** | Institute of Electrical and Electronic Engineers |
| **IoT** | Internet of Things |
| **KDD** | Knowledge Discovery in Databases |
| **KNN** | K Nearest Neighbors |
| **MAPA** | Ministry of Agriculture, Livestock, and Supply (Brazil) |
| **NMEA** | National Marine Electronics Association |
| **RFID** | Radio-Frequency Identification |
| **RSSF / WSN** | Wireless Sensor Networks |
| **RTF** | Rich Text Format |
| **SVM** | Support Vector Machines |
| **UFMS** | Federal University of Mato Grosso do Sul |
| **WEKA** | Waikato Environment for Knowledge Analysis |

---

[Table of Contents](README.md) | [Chapter 1 — Introduction →](01-introducao.md)
