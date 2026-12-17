🌐 **Language / Idioma:** **English** | [Português (PT-BR)](02-fundamentacao-teorica.pt-BR.md)

[← Chapter 1 — Introduction](01-introducao.md) | [Table of Contents](README.md) | [Chapter 3 — Related Work →](03-trabalhos-relacionados.md)

---

# 2. Theoretical Foundation

Cattle monitoring and behavior analysis require various computational techniques and instruments to produce valuable insights for Precision Livestock Farming. These include movement and positioning sensors, wireless communication, and pattern recognition. This chapter synthesizes the knowledge needed to understand the methodologies, opportunities, and limitations of developing a cattle monitoring system: Section 2.1 presents movement and positioning sensors; Section 2.2 covers animal behavior and its monitoring; Section 2.3 addresses Pattern Recognition and Machine Learning classification; and Section 2.4 concludes the chapter.

## 2.1 Movement and Positioning Sensors

To collect data for animal behavior analysis, collars equipped with movement and positioning sensors are used. Figure 1 illustrates the coordinate axes of the movement sensors.

### 2.1.1 Accelerometer

The accelerometer records a body's acceleration along 3 Cartesian axes: forward/backward (X-axis), left/right (Y-axis), and up/down (Z-axis). Its unit of measurement is based on gravity, where $1g$ equals $9.8\,\text{m/s}^2$ (SCHEIBE; GROMANN, 2006). Scheibe and Gromann (2006) used this sensor on cows in a pasture at the Horse Clinic Havelland, collecting 5- and 10-second samples at 10 ms intervals and classifying grazing, standing, lying, and ruminating based on axis variations.

### 2.1.2 Gyroscope

The gyroscope is a device with a rotor suspended by two articulated rings, operating on the principle of inertia. Noda et al. (2014) used a gyroscope to analyze the behavior of Amberjack fish (*Seriola quinqueradiata*), accurately measuring maneuver speed and turn rate in laboratory tanks—something they could not achieve with accelerometer and magnetometer alone.

### 2.1.3 Magnetometer

The magnetometer measures intensity, direction, and orientation of nearby magnetic fields, commonly used in compasses pointing toward Earth's poles. Smith et al. (2016) deployed neck collars with sensors on 24 cows, annotating five behavior classes (grazing, walking, ruminating, resting, and "Other").

![Figure 1 — Particularities of the accelerometer, gyroscope, and magnetometer](img/fig01-sensores-eixos.png)

*Figure 1: Particularities of the accelerometer, gyroscope, and magnetometer – Adapted from STMicroelectronics (2013b) and STMicroelectronics (2013a).*

Their results achieved 98% accuracy for Grazing, 87% for Ruminating, 85% for Resting, and 73% for Walking—a 5% improvement over multi-class time-series classifiers by training behaviors independently.

### 2.1.4 GPS

GPS consists of three segments: space (24 satellites in 6 orbital planes), control (monitoring satellite orbits), and user (GPS receiver). Jesus (2014) used GPS exclusively in cattle collars (microcontroller, GPS sensor, and storage module) to collect positioning data for Machine Learning classification.

## 2.2 Animal Behavior

The study of animal behavior and its habitat is known as ethology (FERRAZ, 2011). Identifying behavior is essential for pasture management, as a change in behavioral patterns may indicate illness or external discomfort (SCHEIBE; GROMANN, 2006).

### 2.2.1 Animal Behavior Recognition

Smith et al. (2016) identified 5 behavior classes (grazing, walking, ruminating, resting, and "other"), noting that prior knowledge of behaviors supports rancher decision-making—for example, illness may be associated with reduced social interaction, rumination, and feed intake. Figure 2 illustrates the distinct cattle behaviors.

| (a) Walking | (b) Lying | (c) Standing |
| :---: | :---: | :---: |
| ![Walking](img/fig02a-andando.png) | ![Lying](img/fig02b-deitado.png) | ![Standing](img/fig02c-parado.png) |

| (d) Eating | (e) Ruminating |
| :---: | :---: |
| ![Eating](img/fig02d-comendo.png) | ![Ruminating](img/fig02e-ruminando.png) |

*Figure 2: Cattle behaviors. Adapted from Ferraz (2011).*

As the number of behavior classes increases, identification becomes more complex. Noda et al. (2014) analyzed fish escape behavior in camera-equipped tanks, while Hertem et al. (2017) studied poultry and pig farms across Europe using cameras and microphones to monitor coughing, climate, eating, and drinking behaviors.

### 2.2.2 Environmental Interference in Animal Behavior

The environment directly affects animal behavior (REHMAN et al., 2011). Noda et al. (2014) acclimated fish in controlled seawater tanks ($19.05\,^\circ\text{C}$, 1 m depth, 84.89% dissolved oxygen). Oliveira (2013), Jesus (2014), Lomba (2015), and Smith et al. (2016) used controlled pasture environments with shade trees, water troughs, and grass. Kilgour (2012) observed cattle across six herds in pastures exceeding 200 hectares, finding that cattle spent 10.9% of their time in shaded areas due to temperature discomfort.

## 2.3 Machine Learning

The computer modeling of learning processes constitutes Machine Learning (CARBONELL; MICHALSKI; MITCHELL, 1983). Its goal is to classify objects into categories or classes, supporting decision-making (THEODORIDIS; KOUTROUMBAS, 2009). Theodoridis and Koutroumbas (2009) illustrated this by classifying medical images into lesions (Figure 3(a)) and cancer (Figure 3(b)).

| (a) Lesion | (b) Cancer |
| :---: | :---: |
| ![Lesion](img/fig03a-lesao.png) | ![Cancer](img/fig03b-cancer.png) |

*Figure 3: Example of Classes A and B (THEODORIDIS; KOUTROUMBAS, 2009).*

They defined classification system design in four iterative stages (Figure 4):
- **Feature Generation:** extracting domain-relevant features (e.g., arithmetic mean, standard deviation);
- **Feature Selection:** selecting the most informative subset of attributes;
- **Classifier Design:** defining decision boundaries;
- **System Evaluation:** measuring classifier performance and error rate.

![Figure 4 — Basic stages of a classification system](img/fig04-estagios-classificacao.png)

*Figure 4: Basic stages involved in designing a classification system. Adapted from Theodoridis and Koutroumbas (2009).*

Duda, Hart, and Stork (2000) presented another example: automating fish packaging by species using optical detection of length, width, and lightness.

### 2.3.1 Supervised Learning

Machine Learning tasks are categorized as Supervised, Unsupervised, and Semi-Supervised Learning. In Supervised Learning, each input observation has an associated output label, and a model is fitted to predict future responses (e.g., linear regression, SVM) (JAMES et al., 2014). Unsupervised Learning groups unlabeled data by similarity, while Semi-Supervised Learning combines labeled and unlabeled data (BENGIO; DELALLEAU; ROUX, 2006). This work uses **Supervised Learning** exclusively, as behavior classes are predefined in the experiments.

### 2.3.2 Data Mining

Data Mining is part of the Knowledge Discovery in Databases (KDD) process, converting data into information and knowledge through preprocessing, data mining, and post-processing (STEINBACH; TAN; KUMAR, 2009), as illustrated in Figure 5.

![Figure 5 — KDD Process](img/fig05-processo-kdd.png)

*Figure 5: The knowledge discovery process. Adapted from Steinbach, Tan, and Kumar (2009).*

Data Mining functions are divided into **Prediction** (predicting attribute values from other attributes) and **Description** (deriving patterns such as trends, clusters, correlations, anomalies, and trajectories).

### 2.3.3 Preprocessing

Preprocessing applies KDD techniques to capture, organize, clean, and prepare data, improving prediction results (SCHMITT, 2005). Key steps include:
- **Feature Selection:** reducing dimensionality and removing noisy attributes;
- **Data Cleaning:** handling missing, erroneous, or inconsistent values;
- **Discretization & Binarization:** categorizing or binarizing attributes;
- **Feature Construction:** creating new attributes from existing ones;
- **Variable Transformation:** normalizing values (e.g., to $[0, 1]$) to prevent scale bias.

### 2.3.4 Classification Models

Classification assigns each record to predefined categories based on input attributes, training a model on a labeled training set and evaluating it on unseen test records (STEINBACH; TAN; KUMAR, 2009).

### 2.3.5 Methods for Designing Classification Models

- **Decision Trees:** hierarchical structures of decision nodes (root, internal nodes) and leaf nodes containing class labels (Figure 6) (STEINBACH; TAN; KUMAR, 2009).

![Figure 6 — Decision Tree Example](img/fig06-arvore-decisao.png)

*Figure 6: Decision Tree Example: Classifies whether to play based on weather.*

- **Rule-Based Classification:** uses "if... then" rules, effective for imbalanced datasets.
- **Generalized Linear Models:** target values are linear combinations of input variables:

$$
\hat{y}(w, x) = w_0 + w_1 x_1 + \dots + w_p x_p
$$

where $w = (w_1, \dots, w_p)$ is the coefficient vector and $w_0$ is the intercept.
- **Ensemble Methods:** combine predictions of multiple base estimators—either by averaging independent estimators (e.g., **Random Forest**) to reduce variance, or sequentially boosting weak learners (e.g., **Gradient Tree Boosting**) to reduce bias (BREIMAN, 2001).
- **Nearest Neighbors:** predict labels from the $k$ closest training samples (k-NN) or within a radius (Figure 7).

![Figure 7 — KNN Example](img/fig07-knn.png)

*Figure 7: Nearest Neighbors Example: Each color defines a different label classified by the algorithm.*

- **Support Vector Machines (SVM):** effective in high-dimensional spaces using support vectors and customizable kernels.
- **Artificial Neural Networks:** interconnected nodes (neurons) organized into Input, Hidden, and Output layers (Figure 8).

![Figure 8 — Neural Network Example](img/fig08-rede-neural.png)

*Figure 8: Multilayer Neural Network Example – Adapted from Steinbach, Tan, and Kumar (2009).*

### 2.3.6 Model Evaluation Framework

To estimate generalization error, Steinbach, Tan, and Kumar (2009) present three methods:
- **Resubstitution:** evaluates on the training set (optimistically biased);
- **Holdout:** splits data into separate training and test sets;
- **Cross-Validation:** partitions data into $n$ folds, training on $n-1$ folds and testing on the remaining fold across $n$ iterations.

### 2.3.7 Python

Python is widely used in scientific computing (DUBOIS, 2007; MILLMAN; AIVAZIS, 2011). Key libraries used in this work include:
- **NumPy:** $n$-dimensional arrays, matrices, linear algebra, and random number generation (WALT; COLBERT; VAROQUAUX, 2011);
- **SciPy:** scientific and engineering algorithms built on NumPy (JONES et al., 2001);
- **Pandas:** high-performance data structures and preprocessing utilities (MCKINNEY, 2010) (Figure 9);

![Figure 9 — Pandas structure in Jupyter](img/fig09-pandas-jupyter.png)

*Figure 9: Pandas structure in Jupyter.*

- **Matplotlib** (HUNTER, 2007) and **Seaborn:** 2D/3D publication-quality plotting (Figure 10);

| (a) Matplotlib | (b) Seaborn |
| :---: | :---: |
| ![Matplotlib](img/fig10a-matplotlib.png) | ![Seaborn](img/fig10b-seaborn.png) |

*Figure 10: Differences between Matplotlib and Seaborn bar charts.*

- **Jupyter:** interactive notebook environment supporting rich text and $\LaTeX$ (PÉREZ; GRANGER, 2007) (Figure 11).

![Figure 11 — Jupyter Interface](img/fig11-interface-jupyter.png)

*Figure 11: The Jupyter interface.*

### 2.3.8 Scikit-Learn

Scikit-learn provides a rich, simple Python interface for Machine Learning algorithms (PEDREGOSA et al., 2011; BUITINCK et al., 2013), distributed under the **BSD License** (unlike WEKA, which uses GPLv3 and restricts commercial use). It relies only on NumPy and SciPy, emphasizes code quality and unit testing, and provides comprehensive documentation.

## 2.4 Final Considerations

This chapter reviewed the core concepts of this research: animal behavior, related studies, movement and positioning sensors, Machine Learning, Python scientific libraries, and Scikit-Learn.

---

[← Chapter 1 — Introduction](01-introducao.md) | [Table of Contents](README.md) | [Chapter 3 — Related Work →](03-trabalhos-relacionados.md)
