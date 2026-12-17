🌐 **Language / Idioma:** **English** | [Português (PT-BR)](07-testes-e-avaliacao.pt-BR.md)

[← Chapter 6 — Data Preprocessing](06-pre-processamento.md) | [Table of Contents](README.md) | [Chapter 8 — Conclusion →](08-conclusao.md)

---

# 7. Tests and Results Evaluation

This chapter presents the evaluation and tests conducted with the models developed in the previous chapter. Each scenario and methodology is first grouped by features and then trained and tested. These features include: the year of the experiment; the experiment number (from oldest to newest); and the collar number. After this process, the results are presented and evaluated. Section 7.1 presents the criteria for model selection. Section 7.2 discusses important techniques that help (or hinder) predictions according to the chosen algorithms. Section 7.3 shows the results obtained for each training run and each developed scenario, and Section 7.4 concludes the chapter.

## 7.1 Criteria for Model Selection

The 6 classes (Eating/Foraging, Lying [idle], Ruminating [Lying], Standing [idle], Walking, and Ruminating [Standing]) were arranged for supervised Machine Learning. All created models are trained and tested. The criterion used to analyze accuracy was merging the datasets (Autumn 2015, Spring 2017, and Winter 2018) for training and testing (Figure 33). Since data from recent experiments alone would not be sufficient, this union was chosen to build a large dataset for behavior analysis, and future datasets can also be added. Evaluation uses Cross-Validation on the unified dataset with the best algorithms used by Lomba (2015).

## 7.2 Methods Used to Refine Learning Parameters

To improve the models, structures proposed in Section 2.3.6 and Scikit-Learn preprocessing methods were used:

![Figure 33 — Cross-Validation](img/fig33-cross-validation.png)

*Figure 33: The presented model: datasets are trained and tested with Cross-Validation.*

- **Cross-Validation:** `GroupKFold()` groups records by Experiment Year, Collar, and Experiment:

$$
\text{Experiment} = \{1, 2, 3, 4, 5, 6\}
$$

$$
\text{Collar} = \{1, 2, 3, 4, 5, 6, 7, 8\}
$$

$$
\text{Year} = \{2015, 2017, 2018\}
$$

Experiments 1, 2, 3, and 4 are from Autumn 2015; 5 identifies Spring 2017; and 6 identifies Winter 2018. Using Pandas `groupby()`, 19 data groups are formed (Figure 34), and `GroupKFold()` generates the fold indices for Cross-Validation (Figure 35).

![Figure 34 — Groupby 19 groups](img/fig34-groupby-19-grupos.png)

*Figure 34: `groupby()` described and showing the 19 groups.*

![Figure 35 — GroupKFold Result](img/fig35-groupkfold.png)

*Figure 35: Output of `GroupKFold()` for the training group.*

- **Grid Search:** Tests hyperparameter combinations to find the best Cross-Validation score (BERGSTRA; BENGIO, 2012), or falls back to Scikit-Learn defaults.

## 7.3 Results

Each model was trained across 10 distinct workstations (Table 10).

**Table 10: List of computers used in training and testing**

| Qty | Model | Operating System | Processor | Memory | Storage |
| :---: | :--- | :--- | :--- | :---: | :---: |
| 1 | HP EliteBook 8560w | Microsoft Windows 10 Pro | Intel Core i7-2820QM @ 2.30GHz | 12 GB | SSD 120 GB |
| 5 | Dell OptiPlex 7050 | Microsoft Windows 10 Pro for Workstations | Intel Core i5-7500T @ 2.70GHz | 8 GB | HDD 500 GB |
| 3 | HP EliteDesk 800 G3 DM 35W | Microsoft Windows 10 Pro | Intel Core i5-7500T @ 2.70GHz | 8 GB | SSD 250 GB |
| 1 | Dell Inspiron 15 7000 | Linux Ubuntu 18.04.2 LTS | Intel Core i5-5200U @ 2.20GHz | 8 GB | SSD 250 GB |

Table 11 compares total records per class across Scenarios. Note that "Eating/Foraging" has the most records (56%), which can cause class bias.

**Table 11: Class comparison across Scenarios**

| Class | Original | Expanded | Reduced 5s | Reduced 10s | Reduced 20s | Reduced 30s | Total | % Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Walking | 21,513 | 27,389 | 9,090 | 9,840 | 13,120 | 15,750 | 96,702 | 11% |
| Standing | 72,028 | 89,936 | 5,975 | 7,060 | 10,000 | 12,660 | 197,659 | 22% |
| Lying | 24,964 | 43,865 | 235 | 470 | 900 | 1,350 | 71,784 | 8% |
| Eating/Foraging | 150,780 | 323,039 | 4,735 | 6,000 | 9,560 | 12,540 | 506,654 | 56% |
| Ruminating (Standing) | 10,930 | 12,382 | 250 | 500 | 1,000 | 1,500 | 26,562 | 3% |
| Ruminating (Lying) | 18,197 | 39,306 | 200 | 400 | 800 | 1,170 | 60,073 | 7% |
| **Total** | **280,215** | **496,611** | **20,285** | **23,870** | **34,580** | **43,800** | **899,361** | **100%** |

### 7.3.1 Original Scenario Evaluation

Table 12 presents the results for each algorithm; Random Forest achieved the best prediction, and the Jesus Methodology showed the best overall average. All models exhibited strong bias toward "Eating/Foraging" (Table 13), while KNN achieved a more spread-out class distribution despite lower overall accuracy (Table 14). Processing took approximately 126 hours.

**Table 12: Training results for the Original Scenario**

| Algorithm | Jesus Methodology | Lomba Methodology | Rezende Methodology | Average |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 45% | 42% | 43% | 43.33% |
| DecisionTreeClassifier | 42% | 41% | 39% | 40.66% |
| RandomForestClassifier | 46% | 46% | 44% | 45.33% |
| KNeighborsClassifier | 35% | 36% | 36% | 35.66% |
| **Average** | **42%** | **41.25%** | **40.5%** | **41.25%** |

**Table 13: Confusion matrix for Original Scenario (Rezende Methodology) — Logistic Regression**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 0 | 8,125 | 6 | 1 | 0 | 4 | a = Walking | 0.00% |
| 6 | 96,216 | 631 | 12 | 864 | 167 | b = Eating/Foraging | 98.28% |
| 4 | 22,985 | 1,599 | 0 | 2 | 368 | c = Lying (idle) | 6.41% |
| 4 | 13,170 | 405 | 2 | 5 | 145 | d = Standing (idle) | 0.01% |
| 0 | 18,195 | 0 | 0 | 0 | 2 | e = Ruminating (Lying) | 0.00% |
| 0 | 8,852 | 49 | 0 | 0 | 34 | f = Ruminating (Standing) | 0.38% |

**Table 14: Confusion matrix for Original Scenario (Rezende Methodology) — KNN**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 107 | 11,993 | 690 | 343 | 790 | 89 | a = Walking | 0.76% |
| 3,349 | 242,511 | 9,479 | 4,449 | 8,686 | 1,681 | b = Eating/Foraging | 89.77% |
| 405 | 37,316 | 2,491 | 728 | 2,393 | 528 | c = Lying (idle) | 5.68% |
| 335 | 28,102 | 1,587 | 371 | 1,005 | 239 | d = Standing (idle) | 1.17% |
| 406 | 34,298 | 1,660 | 552 | 1,920 | 470 | e = Ruminating (Lying) | 4.88% |
| 145 | 10,577 | 639 | 177 | 580 | 264 | f = Ruminating (Standing) | 2.13% |

### 7.3.2 Expanded Scenario Evaluation

This Scenario achieved the best results, with an overall average of 48% (Table 15)—a 6.33% improvement over the Original Scenario. Tables 16 and 17 show the confusion matrices for Decision Tree and KNN. Processing took approximately 415 hours.

**Table 15: Training results for the Expanded Scenario**

| Algorithm | Jesus Methodology | Lomba Methodology | Rezende Methodology | Average |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 47% | 47% | 47% | 47% |
| DecisionTreeClassifier | 54% | 52% | 50% | 52% |
| RandomForestClassifier | 49% | 48% | 49% | 48% |
| KNeighborsClassifier | 46% | 45% | 48% | 46% |
| **Average** | **49%** | **48%** | **49%** | **48%** |

**Table 16: Confusion matrix for Expanded Scenario (Rezende Methodology) — Decision Tree**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 622 | 9,758 | 644 | 2,036 | 618 | 334 | a = Walking | 4.44% |
| 12,602 | 191,586 | 17,470 | 26,020 | 12,529 | 9,948 | b = Eating/Foraging | 70.92% |
| 654 | 25,896 | 8,080 | 3,907 | 4,760 | 564 | c = Lying (idle) | 18.42% |
| 878 | 22,266 | 5,046 | 1,675 | 1,037 | 737 | d = Standing (idle) | 5.29% |
| 1,228 | 25,821 | 3,795 | 3,040 | 2,962 | 2,460 | e = Ruminating (Lying) | 7.54% |
| 271 | 8,717 | 1,232 | 1,373 | 398 | 391 | f = Ruminating (Standing) | 3.16% |

**Table 17: Confusion matrix for Expanded Scenario (Rezende Methodology) — KNN**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 107 | 11,993 | 690 | 343 | 790 | 89 | a = Walking | 0.76% |
| 3,349 | 242,511 | 9,479 | 4,449 | 8,686 | 1,681 | b = Eating/Foraging | 89.77% |
| 405 | 37,316 | 2,491 | 728 | 2,393 | 528 | c = Lying (idle) | 5.68% |
| 335 | 28,102 | 1,587 | 371 | 1,005 | 239 | d = Standing (idle) | 1.17% |
| 406 | 34,298 | 1,660 | 552 | 1,920 | 470 | e = Ruminating (Lying) | 4.88% |
| 145 | 10,577 | 639 | 177 | 580 | 264 | f = Ruminating (Standing) | 2.13% |

### 7.3.3 Reduced 5-Second Scenario Evaluation

The 5-second Reduced Scenario achieved an average of 25.41% (Table 18), with Logistic Regression leading at 27.33%. Removing steady-state continuity made learning harder (Tables 19–20). Processing took about 3 hours.

**Table 18: Training results for the 5-second Reduced Scenario**

| Algorithm | Jesus Methodology | Lomba Methodology | Rezende Methodology | Average |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 27% | 28% | 27% | 27.33% |
| DecisionTreeClassifier | 24% | 24% | 27% | 25% |
| RandomForestClassifier | 24% | 22% | 27% | 24.33% |
| KNeighborsClassifier | 25% | 25% | 25% | 25% |
| **Average** | **25%** | **24.75%** | **26.50%** | **25.41%** |

**Table 19: Confusion matrix for 5-second Reduced Scenario (Jesus Methodology) — Random Forest**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 86 | 741 | 0 | 33 | 0 | 0 | a = Walking | 28.00% |
| 112 | 1,075 | 0 | 38 | 0 | 0 | b = Eating/Foraging | 33.00% |
| 23 | 201 | 0 | 1 | 0 | 0 | c = Lying (idle) | 0.00% |
| 79 | 796 | 3 | 27 | 0 | 0 | d = Standing (idle) | 25.00% |
| 0 | 200 | 0 | 0 | 0 | 0 | e = Ruminating (Lying) | 0.00% |
| 10 | 200 | 0 | 10 | 0 | 0 | f = Ruminating (Standing) | 0.00% |

**Table 20: Confusion matrix for 5-second Reduced Scenario (Jesus Methodology) — KNN**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 395 | 323 | 40 | 102 | 0 | 0 | a = Walking | 30.00% |
| 475 | 510 | 70 | 170 | 0 | 0 | b = Eating/Foraging | 33.00% |
| 51 | 120 | 19 | 35 | 0 | 0 | c = Lying (idle) | 10.00% |
| 267 | 398 | 55 | 185 | 0 | 0 | d = Standing (idle) | 32.00% |
| 52 | 101 | 10 | 37 | 0 | 0 | e = Ruminating (Lying) | 0.00% |
| 58 | 110 | 0 | 52 | 0 | 0 | f = Ruminating (Standing) | 0.00% |

### 7.3.4 Reduced 10-Second Scenario Evaluation

The 10-second Reduced Scenario achieved 25.75% average accuracy (Table 21), with Random Forest at 27%. Notably, "Eating/Foraging" did not dominate predictions in Decision Tree (Table 22). Processing took 4 hours.

**Table 21: Training results for the 10-second Reduced Scenario**

| Algorithm | Jesus Methodology | Lomba Methodology | Rezende Methodology | Average |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 26% | 27% | 25% | 26% |
| DecisionTreeClassifier | 24% | 25% | 26% | 25% |
| RandomForestClassifier | 25% | 22% | 34% | 27% |
| KNeighborsClassifier | 25% | 25% | 25% | 25% |
| **Average** | **25%** | **24.75%** | **27.50%** | **25.75%** |

**Table 22: Confusion matrix for 10-second Reduced Scenario (Lomba Methodology) — Decision Tree**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 631 | 494 | 50 | 199 | 119 | 207 | a = Walking | 37.12% |
| 836 | 611 | 139 | 346 | 161 | 327 | b = Eating/Foraging | 25.25% |
| 122 | 117 | 55 | 76 | 43 | 37 | c = Lying (idle) | 12.22% |
| 675 | 446 | 135 | 287 | 111 | 146 | d = Standing (idle) | 15.94% |
| 91 | 105 | 59 | 99 | 17 | 29 | e = Ruminating (Lying) | 4.25% |
| 79 | 157 | 43 | 81 | 37 | 43 | f = Ruminating (Standing) | 9.77% |

### 7.3.5 Reduced 20-Second Scenario Evaluation

The 20-second Reduced Scenario had the lowest average at 21.91% (Table 23), with Decision Tree at 26% and class bias returning (Table 24). Processing took 8 hours.

**Table 23: Training results for the 20-second Reduced Scenario**

| Algorithm | Jesus Methodology | Lomba Methodology | Rezende Methodology | Average |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 16% | 22% | 22% | 20% |
| DecisionTreeClassifier | 25% | 27% | 26% | 26% |
| RandomForestClassifier | 14% | 24% | 16% | 18% |
| KNeighborsClassifier | 23% | 24% | 24% | 23.66% |
| **Average** | **19.50%** | **24.25%** | **22%** | **21.91%** |

**Table 24: Confusion matrix for 20-second Reduced Scenario (Rezende Methodology) — Decision Tree**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 713 | 1,329 | 93 | 616 | 140 | 389 | a = Walking | 21.74% |
| 849 | 2,064 | 192 | 921 | 338 | 476 | b = Eating/Foraging | 42.64% |
| 193 | 310 | 102 | 208 | 32 | 55 | c = Lying (idle) | 11.33% |
| 615 | 1,575 | 125 | 683 | 195 | 287 | d = Standing (idle) | 19.63% |
| 175 | 221 | 128 | 135 | 76 | 65 | e = Ruminating (Lying) | 9.50% |
| 222 | 392 | 6 | 91 | 15 | 154 | f = Ruminating (Standing) | 17.50% |

### 7.3.6 Reduced 30-Second Scenario Evaluation

The 30-second Reduced Scenario reached 23.75% average accuracy (Table 25), with Random Forest at 26.66% (Table 26) and KNN distributing predictions more evenly (Table 27). Processing took 8 hours.

**Table 25: Training results for the 30-second Reduced Scenario**

| Algorithm | Jesus Methodology | Lomba Methodology | Rezende Methodology | Average |
| :--- | :---: | :---: | :---: | :---: |
| LogisticRegression | 17% | 24% | 24% | 21.66% |
| DecisionTreeClassifier | 18% | 25% | 24% | 22.33% |
| RandomForestClassifier | 39% | 25% | 16% | 26.66% |
| KNeighborsClassifier | 23% | 25% | 25% | 24.33% |
| **Average** | **24.25%** | **24.75%** | **22.25%** | **23.75%** |

**Table 26: Confusion matrix for 30-second Reduced Scenario (Jesus Methodology) — Random Forest**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 229 | 4,601 | 0 | 0 | 0 | 0 | a = Walking | 4.74% |
| 463 | 6,674 | 0 | 3 | 0 | 0 | b = Eating/Foraging | 93.47% |
| 176 | 1,174 | 0 | 0 | 0 | 0 | c = Lying (idle) | 0.00% |
| 146 | 4,986 | 0 | 28 | 0 | 0 | d = Standing (idle) | 0.54% |
| 0 | 1,170 | 0 | 0 | 0 | 0 | e = Ruminating (Lying) | 0.00% |
| 59 | 1,261 | 0 | 0 | 0 | 0 | f = Ruminating (Standing) | 0.00% |

**Table 27: Confusion matrix for 30-second Reduced Scenario (Jesus Methodology) — KNN**

| a | b | c | d | e | f | ← Classified as | Accuracy (%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 1,235 | 942 | 1,020 | 1,577 | 49 | 7 | a = Walking | 25.57% |
| 1,651 | 1,850 | 1,222 | 2,183 | 63 | 171 | b = Eating/Foraging | 25.91% |
| 178 | 530 | 298 | 341 | 2 | 1 | c = Lying (idle) | 22.07% |
| 1,070 | 1,712 | 816 | 1,432 | 6 | 124 | d = Standing (idle) | 27.75% |
| 42 | 439 | 122 | 567 | 0 | 0 | e = Ruminating (Lying) | 0.00% |
| 78 | 246 | 225 | 767 | 3 | 1 | f = Ruminating (Standing) | 0.08% |

### 7.3.7 Processing Time Elapsed for Each Evaluation

Table 28 summarizes total processing time per Scenario using Scikit-Learn parallelism (SENGER, 2009).

**Table 28: Processing time per Scenario in hours and days**

| Scenario | Hours | Days |
| :--- | :---: | :---: |
| Original | 126.028 | 5.25 |
| Expanded | 415.427 | 17.30 |
| Reduced 5 sec | 3.407 | 0.14 |
| Reduced 10 sec | 4.653 | 0.19 |
| Reduced 20 sec | 8.227 | 0.34 |
| Reduced 30 sec | 11.921 | 0.49 |

## 7.4 Final Considerations

The Reduced Scenarios did not achieve the desired accuracy, and while the Expanded Scenario performed best, overall accuracy remained limited due to problem complexity across different animals, collars, firmware versions, and seasons/weather periods. Future work should incorporate seasonal features and filter datasets by time of year.

---

[← Chapter 6 — Data Preprocessing](06-pre-processamento.md) | [Table of Contents](README.md) | [Chapter 8 — Conclusion →](08-conclusao.md)
