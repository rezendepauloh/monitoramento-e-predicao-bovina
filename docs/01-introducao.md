🌐 **Language / Idioma:** **English** | [Português (PT-BR)](01-introducao.pt-BR.md)

[← Pre-textual Elements](00-elementos-pre-textuais.md) | [Table of Contents](README.md) | [Chapter 2 — Theoretical Foundation →](02-fundamentacao-teorica.md)

---

# 1. Introduction

Livestock farming is one of the main economic activities in Brazil. The Ministry of Agriculture, Livestock, and Supply (MAPA) reported that agriculture and livestock in 2017 had a GDP expansion of 13.4% compared to 2016, while industry grew only 0.9%. Exports also grew, with projections indicating steady annual beef growth of 3.0% (35% from 2017 to 2027), positioning Brazil as the world's largest beef exporter (MAPA, 2017). In the state of Mato Grosso do Sul, according to IBGE (2017), cattle slaughter represented 11.1% of the national share, behind only Mato Grosso (14.5%) and followed by Goiás (10.6%).

Regarding predominant breeds in Brazil, the Nelore breed (*Bos indicus*), originating from India, accounts for 80% of the national herd (SILVEIRA, 2012). Other breeds include Gir and Brahman. Because Nelore adapted best to the Brazilian Cerrado climate (MACHADO et al., 2017), research aims to increase its production, quality, added value, sustainability, and animal welfare. **Precision Livestock Farming** (*Pecuária de Precisão*) can help ranchers meet these demands through animal monitoring and behavior systems using Information and Communication Technology (ICT), georeferenced positioning, and herd automation—reducing production costs and environmental impacts while increasing productivity (CÁCERES et al., 2011).

Embrapa (Brazilian Agricultural Research Corporation) and FACOM/UFMS have collaborated for over 10 years on Precision Livestock Farming technologies, including Portal e-SAPI, Sistema Taurus, the Thermus platform (RFID temperature monitoring), the Cerberus middleware, the e-Cattle IoT platform, and cattle behavior monitoring.

## 1.1 Motivation

Traditional manual livestock management is limited by human visual contact, which is tedious and error-prone. Precision management continuously monitors cattle behavior in their natural pasture environment using sensors (SMITH et al., 2016). Observing behavioral patterns related to welfare, breeding, and nutrition allows early detection of anomalies—such as reduced social interaction indicating illness—enabling timely intervention.

This work uses movement and positioning sensors to infer cattle behavior, applying Machine Learning tools to transform large volumes of sensor data into actionable management knowledge. It builds upon continuous project evolution (JESUS, 2014; LOMBA, 2015) integrating Wireless Sensor Networks (WSN) and mobile behavior collection.

## 1.2 Objectives

The main objective of this work is to integrate previous studies (JESUS, 2014; LOMBA, 2015) in determining cattle behavior and to improve Machine Learning inferences through data preprocessing to identify the best prediction approach.

### 1.2.1 Specific Objectives

- Perform data cleaning and preprocessing;
- Improve the preprocessing of data used in inferences;
- Apply varied dataset Scenarios, split them into groups, train, test, and analyze the predictions.

## 1.3 Text Organization

- **Chapter 2** discusses the theoretical foundations (sensors, animal behavior, Machine Learning).
- **Chapter 3** presents related work that inspired this research.
- **Chapter 4** details the construction of the collars and sensors used to capture cattle data.
- **Chapter 5** describes the field experiments conducted at Embrapa Beef Cattle.
- **Chapter 6** defines how the data were preprocessed into Scenarios for Machine Learning algorithms.
- **Chapter 7** presents the developed models and evaluation results.
- **Chapter 8** presents the conclusions and suggestions for future work.

---

[← Pre-textual Elements](00-elementos-pre-textuais.md) | [Table of Contents](README.md) | [Chapter 2 — Theoretical Foundation →](02-fundamentacao-teorica.md)
