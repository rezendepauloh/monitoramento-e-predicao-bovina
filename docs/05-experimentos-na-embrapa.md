🌐 **Language / Idioma:** **English** | [Português (PT-BR)](05-experimentos-na-embrapa.pt-BR.md)

[← Chapter 4 — Collar Development](04-desenvolvimento-dos-colares.md) | [Table of Contents](README.md) | [Chapter 6 — Data Preprocessing →](06-pre-processamento.md)

---

# 5. Experiments at Embrapa

This chapter presents the experiments conducted at **Embrapa Beef Cattle** in partnership with FACOM/UFMS. The techniques and equipment described previously were deployed in the field to carry out the proposed studies. With the collars built and tested, data were collected and subsequently processed. This chapter is structured as follows: Section 5.1 presents the Digital Corral (*Mangueiro Digital*), where the animal experiments take place. Section 5.2 provides information about the animals used in the experiments. Section 5.3 covers the behavior annotation software, Apis. Section 5.5 demonstrates the processing of sensor-collected data, and Section 5.6 concludes the chapter.

## 5.1 The Digital Corral (*Mangueiro Digital*)

The Digital Corral is a Precision Livestock Farming laboratory developed by Embrapa Beef Cattle in partnership with Tramasul in 2015. It is an anti-stress environment for cattle handling following the guidelines of the Good Agricultural Practices Program (EMBRAPA, 2012).

![Figure 19 — Digital Corral](img/fig19-mangueiro-digital.jpg)

*Figure 19: Digital Corral (Mangueiro Digital).*

The pasture covers an area of $13,619.82\,\text{m}^2$, featuring shade trees, a water trough, and grass. Its structure includes a walk-over weighing scale and *e-apart*, an infrastructure combining mechanics, electronics, and software linked to an RFID chip that identifies animals quickly and safely for handling (EMBRAPA, 2015a). Figure 19 shows the main animal handling layout. Cattle enter in single file along the chute until they are restrained in this compartment, where veterinarians, Embrapa technicians, and researchers handle them individually, as illustrated in Figure 20. Here is where the collars are fitted and securely fastened to prevent them from coming loose during the research.

![Figure 20 — Animal selection at the Corral](img/fig20-selecao-animais.jpg)

*Figure 20: Animal selection at the Corral for fitting the collars.*

## 5.2 Information About the Experiment Animals

Eight animals were in the pasture during the experiments and remained under observation, with access to feed, water, and care at any time from Embrapa professionals. Figure 21 shows the animals wearing the collars while awaiting handling of the remaining cattle. Cattle were selected randomly as Embrapa technicians moved a herd to the Digital Corral selection area, fitting collars on the first animals in the herd. The remaining animals were separated into another area so that only the eight selected animals remained for the experiment.

![Figure 21 — Animals prepared after collar fitting](img/fig21-animais-colares.jpg)

*Figure 21: Animals prepared after fitting the collars.*

## 5.3 Apis Software

To apply supervised classification algorithms, the behavior classes to be analyzed must be recorded. The created instances correspond to the behaviors performed by the cattle, which must be annotated at the time the experiment takes place. In Godsk and Kjaergaard (2011), similar tests were performed using pen-and-paper clipboards, which—besides the effort of digitizing—can introduce annotation errors. Given these factors, Jesus (2014) developed the first prototype of **Apis**, the behavior annotation software. The app was developed for Android devices, featuring large buttons to facilitate recording during collection. Later, Lomba (2015) added more behaviors to the original set—allowing up to 6 behaviors configured before collection (Figure 22(a))—and support for up to 4 collars during experiments. In this work, it was necessary to add 4 more collars for recording and color-code the buttons for pasture identification, as seen in Figure 22(b). A notification alert was also added to remind the analyst to record observations every 5 minutes. Since the software had been developed for Android versions prior to Marshmallow (6.0), installation on the experiment device initially failed because GPS permissions had to be accepted at runtime/install time (ANDRIOTIS; SASSE; STRINGHINI, 2016), requiring script updates for compatibility.

| (a) Pre-Selection | (b) Buttons | (c) Behaviors |
| :---: | :---: | :---: |
| ![Pre-Selection](img/fig22a-apis-pre-selecao.png) | ![Buttons](img/fig22b-apis-botoes.png) | ![Behaviors](img/fig22c-apis-comportamentos.png) |

*Figure 22: The Behavior Collection Software – Apis.*

Smith et al. (2016) used a similar tool, the WhatISee application, which records behavioral observations in the field—capturing behavior, action, time, date, elapsed session time, and location (latitude, longitude, altitude) at the press of a button, with vibration/sound interval alerts and email export.

### 5.3.1 Behaviors

To provide classes for subsequent Machine Learning classification, annotations were performed in Apis using the same six behaviors cataloged by Lomba (2015): Ruminating (Standing), Ruminating (Lying), Walking (Figure 23(d)), Eating/Foraging (Figure 23(c)), Standing (Idle) (Figure 23(b)), and Lying (Idle) (Figure 23(a)). The goal was to annotate behavior at intervals of at most 5 minutes. If the animal remained in the same behavior for 5 minutes, a new record was added for that same class. If a behavior transition occurred within that interval, it was recorded immediately. Sometimes it is not possible to record the exact instant of transition when observing multiple animals simultaneously; one of the scenarios discussed in Chapter 6 addresses this by propagating behavior classes across transition intervals.

### 5.3.2 Collected Data

Using the collection software simplified behavior annotation. Transcribed records are stored in a text document in the device's internal memory containing: Annotated Collar ID; Latitude; Longitude; Date and Time; Annotated Collar Color; and Behavior.

| (a) Lying | (b) Standing |
| :---: | :---: |
| ![Lying](img/fig23a-deitado.jpg) | ![Standing](img/fig23b-parado.jpg) |

| (c) Walking | (d) Eating |
| :---: | :---: |
| ![Walking](img/fig23c-andando.jpg) | ![Eating](img/fig23d-comendo.jpg) |

*Figure 23: Cattle behaviors illustrated in the experiment.*

Appendix B presents the final output of Apis with the records cataloged during the experiment.

## 5.4 Collar Placement on the Animal

The enclosure housing the components must be positioned under the animal's neck, as this is the standard used in previous studies (LOMBA, 2015). This position was chosen because the sensors record the 3 Cartesian axes (X, Y, and Z); if a collar shifts out of this position, collected data are compromised.

## 5.5 Data Collected by the Components

Collar data collections were carried out in experiments at the Digital Corral. Sensor boards and SD cards were numbered for easy identification and future classification, and logs were divided by collection phase (each representing one experiment day).

### 5.5.1 Experiment — Spring 2017

The experiment lasted approximately 6 hours and 28 minutes under clear skies. Eight cows were used, with one having a damaged horn treated with ointment by handlers. A total of 20,320 records were collected; five collars had their memory cards come loose during sudden animal movements, failing to record data. Table 4 presents the characteristics of the animals used in the experiment (breed, sex, operating duration, and number of collected records). Collars with zero records failed due to battery or SD card issues.

**Table 4: Characteristics of animals used in the Spring 2017 experiment**

| Animal ID | Collar ID | Breed | Sex | Collar Duration | Collected Records |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 2990 | Collar 01 | Nelore | Female | 00:00:00 | 0 |
| 1619 | Collar 02 | Nelore | Female | 00:00:00 | 0 |
| 413 | Collar 03 | Nelore | Female | 05:14:26 | 26,260 |
| 2846 | Collar 04 | Nelore | Female | 00:00:00 | 0 |
| 453 | Collar 05 | Nelore | Female | 01:45:37 | 149 |
| 2573 | Collar 06 | Nelore | Female | 00:00:00 | 0 |
| 619 | Collar 07 | Nelore | Female | 00:19:03 | 5,895 |
| 32 | Collar 08 | Nelore | Female | 00:00:00 | 0 |

Data were divided into two batches: movement sensor records and positioning records, following Lomba (2015). Records begin with `$LAGM`, followed by Collar ID, Collar Color, Accelerometer X/Y/Z, Magnetometer X/Y/Z, Gyroscope X/Y/Z, and `MGAL` (inverted `LAGM` delimiter), followed by NMEA 0183 GPS sentences (`$GPRMC` for latitude, longitude, time, date; `$GPGSA` for DOP; `$GPVTG` for speed in km/h). In some segments, movement sensors recorded two or three times per GPS insertion, as shown in Figure 24.

![Figure 24 — Sensor duplication](img/fig24-duplicacao-sensores.png)

*Figure 24: Duplication of movement sensor information in the collar dataset.*

### 5.5.2 Experiment — Winter 2018

The microcontroller algorithm was improved using the `TinyGPS++` library (also used by Dadalt, 2017), increasing data reliability, reducing GPS failures, shrinking code size, and lowering preprocessing overhead. Table 5 presents the animal characteristics for this experiment (no animal was repeated from the previous experiment).

**Table 5: Characteristics of animals used in the Winter 2018 experiment**

| Animal ID | Collar ID | Breed | Sex | Collar Duration | Collected Records |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 4897 | Collar 01 | Nelore | Female | 08:32:53 | 225,520 |
| 852 | Collar 02 | Nelore | Female | 00:00:00 | 0 |
| 2874 | Collar 03 | Nelore | Female | 00:00:00 | 0 |
| 1953 | Collar 04 | Nelore | Female | 06:55:17 | 26,122 |
| 743 | Collar 05 | Nelore | Female | 06:54:15 | 26,016 |
| 2698 | Collar 06 | Nelore | Female | 07:15:29 | 30,018 |
| 7465 | Collar 07 | Nelore | Female | 06:07:47 | 22,069 |

The record structure uses `INFO` (collar and color), `$GPS` (positioning), and `$Acel`, `$Magn`, `$Giro` (X, Y, Z movement coordinates), delimited by `INICIO` and `FIM` tags (Figure 25).

![Figure 25 — Winter 2018 data example](img/fig25-dados-inverno-2018.png)

*Figure 25: Example of data presented in the Winter 2018 experiment.*

The experiment lasted 7 hours and 27 minutes under sunny weather, using seven cows (one collar had technical issues). Notably, the cow with the white collar stayed apart from the herd and showed aggressive behavior when analysts approached. Unlike the first experiment, after the algorithm update, the collection showed little to no corrupted data.

![Figure 26 — Circuit destroyed after experiment](img/fig26-circuito-destruido.jpg)

*Figure 26: After the experiment, the circuit returned destroyed.*

The Yellow collar returned destroyed at the end of the experiment (Figure 26), likely due to sudden animal movement.

## 5.6 Final Considerations

This chapter presented the details of the experiments at Embrapa Beef Cattle, animal information, the Digital Corral and pasture area, the annotation software, cattle behaviors, collected data, and issues encountered. The next step is preprocessing the collected datasets for Machine Learning.

---

[← Chapter 4 — Collar Development](04-desenvolvimento-dos-colares.md) | [Table of Contents](README.md) | [Chapter 6 — Data Preprocessing →](06-pre-processamento.md)
