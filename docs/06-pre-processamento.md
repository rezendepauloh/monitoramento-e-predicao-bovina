🌐 **Language / Idioma:** **English** | [Português (PT-BR)](06-pre-processamento.pt-BR.md)

[← Chapter 5 — Experiments at Embrapa](05-experimentos-na-embrapa.md) | [Table of Contents](README.md) | [Chapter 7 — Tests and Results Evaluation →](07-testes-e-avaliacao.md)

---

# 6. Data Preprocessing

The data produced by the experiments presented in the previous chapter are now preprocessed to reduce invalid records and add new features for supervised learning, as described in Section 2.3.3. Each experiment contained corrupted data samples, which are selected, cleaned, and transformed into usable data. Scenarios to be tested by Machine Learning were also developed, performing feature selection, discretization, and data cleaning to improve prediction accuracy. Section 6.1 covers splitting Apis data. Section 6.2 presents collar data cleaning. Section 6.3 presents the Scenarios created by preprocessing. Section 6.4 covers constructing new features from GPS information, and Section 6.5 presents final considerations.

## 6.1 Apis Split

Regardless of the experiment conducted, the Apis collection app generates a comma-separated file where each row is an entry recorded during the experiment, separated by collar, date, time, and annotated behavior. Table 6 shows how Apis presents data before splitting, with all collar records grouped together. The goal of this step is to separate each collar into a Pandas DataFrame to facilitate subsequent merging with collar sensor data.

**Table 6: Apis before splitting**

| Collar ID | Latitude | Longitude | Time (GPS) | Date and Time | Collar Color | Behavior |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| Colar 08 | -20.44316559 | -54.72276829 | 1508848331000 | 2017-10-24 09:32:11 GMT-03:00-0300 | VerdeFolha | Walking |
| Colar 07 | -20.44315832 | -54.72279511 | 1508848339000 | 2017-10-24 09:32:19 GMT-03:00-0300 | Branco | Standing (idle) |
| Colar 06 | -20.44315871 | -54.72279338 | 1508848341000 | 2017-10-24 09:32:21 GMT-03:00-0300 | Laranja | Standing (idle) |
| Colar 05 | -20.44315817 | -54.72279469 | 1508848342000 | 2017-10-24 09:32:22 GMT-03:00-0300 | Marrom | Standing (idle) |
| Colar 04 | -20.44315779 | -54.7227958 | 1508848344000 | 2017-10-24 09:32:24 GMT-03:00-0300 | Roxo | Standing (idle) |
| Colar 03 | -20.44315775 | -54.72279594 | 1508848345000 | 2017-10-24 09:32:25 GMT-03:00-0300 | Amarelo | Standing (idle) |
| Colar 02 | -20.44315771 | -54.72279617 | 1508848346000 | 2017-10-24 09:32:26 GMT-03:00-0300 | Verde | Standing (idle) |
| Colar 01 | -20.44315759 | -54.72279651 | 1508848347000 | 2017-10-24 09:32:27 GMT-03:00-0300 | Azul | Standing (idle) |
| Colar 08 | -20.4431522 | -54.72283277 | 1508848469000 | 2017-10-24 09:34:29 GMT-03:00-0300 | VerdeFolha | Walking |
| Colar 08 | -20.44315152 | -54.72283242 | 1508848472000 | 2017-10-24 09:34:32 GMT-03:00-0300 | VerdeFolha | Standing (idle) |
| Colar 07 | -20.44349136 | -54.72298489 | 1508848576000 | 2017-10-24 09:36:16 GMT-03:00-0300 | Branco | Walking |

To automate this separation, a Python script using NumPy and Pandas was developed. It reads the collar CSV files, performs data cleaning, splits and merges records by initial tags, and generates Seaborn plots for exploratory analysis, outputting a clean CSV for Scikit-Learn. The inferred behaviors match Apis: Eating/Foraging, Walking, Standing (idle), Lying (idle), Ruminating (Standing), and Ruminating (Lying).

## 6.2 Collected Data Cleaning

Because the experiments used two microcontroller firmware versions—Lomba (2015) and the improved Dadalt (2017) version—each experiment was processed individually:

### 6.2.1 Autumn 2015 Experiment

Conducted in Autumn 2015 by Lomba (2015) over several days, totaling 169,889 records from 4 collars. It contained many corrupted records (Figure 27), which were either removed for the Original Scenario or replaced with arithmetic means of adjacent records for the Expanded Scenario (Section 6.3).

![Figure 27 — Data before preprocessing Autumn 2015](img/fig27-pre-outono-2015.png)

*Figure 27: Data before preprocessing – Autumn 2015 Experiment.*

### 6.2.2 Spring 2017 Experiment

Conducted in Spring 2017 with 8 collars on 8 cows, collecting 32,304 records in one day. Like the previous experiment, it contained many corrupted records and `NaN` values (Figure 28). Missing tags in some blocks (Figure 29) were reconstructed and imputed with arithmetic means for the Expanded Scenario, and ignored in the Original Scenario.

![Figure 28 — Data before preprocessing Spring 2017](img/fig28-pre-primavera-2017.png)

*Figure 28: Data before preprocessing – Spring 2017 Experiment.*

![Figure 29 — Missing data in a $LAGM block](img/fig29-falta-dados-lagm.png)

*Figure 29: Demonstration of missing data in a collection block: `$LAGM` tag followed by missing GPS tags and then another `$LAGM` tag.*

### 6.2.3 Winter 2018 Experiment

Using the updated microcontroller firmware (Section 5.5.2), this experiment collected 329,745 records from 7 collars in one day with minimal corruption (Figure 30), requiring only minor formatting of date and time. Thus, it was included in the Original and Reduced Scenarios (Section 6.3).

## 6.3 Scenarios Created by Data Preprocessing

In previous studies (JESUS, 2014; LOMBA, 2015), corrupted records were simply discarded. The Scenarios below were proposed to test both imputation of missing/corrupted records and transition-window reduction.

![Figure 30 — Data before preprocessing Winter 2018](img/fig30-pre-inverno-2018.png)

*Figure 30: Data before preprocessing – Winter 2018 Experiment.*

### 6.3.1 Scenarios

- **Original Scenario:** Same format as Jesus (2014) and Lomba (2015), removing all corrupted records and keeping only complete rows.
- **Expanded Scenario:** Repairs corrupted records and imputes missing values using the arithmetic mean of neighboring records (above and below), preserving the 1-second interval integrity.
- **Reduced Scenarios at Transitions:** Reduces repetitive steady-state records by keeping only data around behavior transitions ($\pm 5\,\text{s}$, $\pm 10\,\text{s}$, $\pm 20\,\text{s}$, and $\pm 30\,\text{s}$ around each transition instant $x$), accounting for human annotation delay (Figure 31) and evaluating whether reduced data can save battery without hurting accuracy.

![Figure 31 — Occurrence time vs recording time](img/fig31-tempo-ocorrencia-registro.png)

*Figure 31: Behavior occurrence time vs. behavior recording time.*

### 6.3.2 Methodologies

- **Jesus Methodology:** Uses GPS positioning data plus engineered kinematic features between consecutive records: Movement Type, Angle, Distance, Speed (m/s), Acceleration, and cumulative/summary statistics (Table 7).

**Table 7: Jesus Dataset (sample record)**

| Feature | Value | Feature | Value | Feature | Value |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Collar | Colar03 | Speed KM/H | 0 | % No Mov | 0.865185185 |
| Time | 131322 | Mov Type | Backward | % Backward | 0.134814815 |
| Latitude | 2026.5956 | Angle | 290.220434 | Max Speed | 5808.472146 |
| Longitude | 5443.3916 | Distance | 0.063940676 | Min Speed | 0.067227687 |
| Degrees | 125.7 | Speed M/S | 5.26E-05 | Avg Speed | 3.89E-08 |
| Date | 24102017 | Acceleration | 4.22E-08 | Max Accel | 5808.472146 |
| Min Accel | 0.005614268 | Avg Accel | 5.41E-10 | Cum Mov Alt | 125 |
| Cum Dist | 11618.38139 | Max Dist | 5808.472146 | **Behavior** | **Standing (idle)** |

- **Lomba Methodology:** Adds 9-DOF movement sensors (3-axis accelerometer, magnetometer, gyroscope) to positioning data (Table 8).

**Table 8: Lomba Dataset (sample record)**

| Feature | Value | Feature | Value | Feature | Value |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Collar | Colar03 | Accel X | -2554 | Accel Y | 27912 |
| Accel Z | -2554 | Magn X | 249 | Magn Y | -303 |
| Magn Z | -5 | Gyro X | 1782 | Gyro Y | 2157 |
| Gyro Z | 1782 | Time | 131322 | Latitude | 2026.5956 |
| Longitude | 5443.3916 | Degrees | 125.7 | Date | 24102017 |
| Speed KM/H | 0 | **Behavior** | **Standing (idle)** | | |

- **Rezende Methodology:** Combines Lomba's movement and positioning sensors with Jesus's engineered kinematic features, forming the most complete feature set (Table 9).

**Table 9: Rezende Dataset (sample record)**

| Feature | Value | Feature | Value | Feature | Value |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Collar | Colar03 | Accel X / Y / Z | -2554 / 27912 / -2554 | Magn X / Y / Z | 249 / -303 / -5 |
| Gyro X / Y / Z | 1782 / 2157 / 1782 | Time / Date | 131322 / 24102017 | Lat / Lon | 2026.5956 / 5443.3916 |
| Degrees / Speed KM/H | 125.7 / 0 | Mov Type | Backward | Angle | 290.220434 |
| Distance | 0.063940676 | Speed M/S | 5.26E-05 | Acceleration | 4.22E-08 |
| % No Mov / % Backward | 0.865185 / 0.134815 | Max / Min / Avg Speed | 5808.47 / 0.0672 / 3.89E-08 | Max / Min / Avg Accel | 5808.47 / 0.0056 / 5.41E-10 |
| Cum Dist / Max Dist | 11618.38 / 5808.47 | Cum Mov Alt | 125 | **Behavior** | **Standing (idle)** |

## 6.4 Model Creation for Learning

Combining the Scenarios and Methodologies yields 18 distinct datasets for Machine Learning (Figure 32). Categorical fields (`Collar`, `Movement Type`) are numerically encoded so Scikit-Learn can process them.

![Figure 32 — Models created for machine learning](img/fig32-modelos-ml.png)

*Figure 32: The models created for machine learning.*

## 6.5 Final Considerations

This chapter described the preprocessing pipeline—an essential requirement for Machine Learning. The next chapter presents the Machine Learning experiments and evaluation results.

---

[← Chapter 5 — Experiments at Embrapa](05-experimentos-na-embrapa.md) | [Table of Contents](README.md) | [Chapter 7 — Tests and Results Evaluation →](07-testes-e-avaliacao.md)
