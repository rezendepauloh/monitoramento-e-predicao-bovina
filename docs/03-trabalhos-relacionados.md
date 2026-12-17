🌐 **Language / Idioma:** **English** | [Português (PT-BR)](03-trabalhos-relacionados.pt-BR.md)

[← Chapter 2 — Theoretical Foundation](02-fundamentacao-teorica.md) | [Table of Contents](README.md) | [Chapter 4 — Collar Development →](04-desenvolvimento-dos-colares.md)

---

# 3. Related Work

Beyond the projects from the partnership between Embrapa Beef Cattle and FACOM/UFMS, there is a body of research where animal behavior analysis is the main focus. This chapter presents studies that served as stimulus and sources of information for this research, demonstrating the methodologies employed. Section 3.1 presents the projects developed under the Embrapa and FACOM partnership. Section 3.2 covers related work on animal behavior, and Section 3.3 concludes with a comparison among the studies.

## 3.1 Embrapa Beef Cattle and FACOM/UFMS Partnership

Among the various projects developed in partnership between Embrapa Beef Cattle and FACOM/UFMS, those with greatest relevance to this work are highlighted below. Oliveira (2013) developed a computational system that identifies behavioral patterns by observing animal movement, which he named semantic trajectory, adding contextual information to the path traveled by the animal. The system operated with proprietary GPS positioning data and different AI algorithms in the WEKA tool, storing data in a database. Marcel Tolentino also developed a graphical interface for end users to apply filters and view stored records on maps, facilitating queries. In the software itself, it was possible to select how data were processed—that is, which Machine Learning algorithm could be used to better assess cattle behavior.

Jesus (2014) developed a new collar using open standards, improving the animal behavior inference system by adding a behavior annotation software known as **Apis**, which recorded the time, date, and behavior of the animal for supervised learning. The software runs on any Android device. GPS data are stored on a memory card and, after the experiments, retrieved on a terminal, processed, and classified by learning algorithms. Jesus selected five behaviors for classification: Grazing (*Pastando*), Walking (*Andando*), Standing (*Em Pé*), Lying (*Deitado*), and Ruminating (*Ruminando*). Among the inferred behaviors, those with the lowest accuracy were Lying and Standing, since there is no change in position.

Lomba (2015) improved the collar developed by Jesus by adding luminosity, gyroscope, accelerometer, and magnetometer sensors in order to obtain more accurate data inferences. He used about 57 classification algorithms on the WEKA platform, and his results proved superior to those of Jesus, showing that movement information is needed in addition to the positioning previously obtained by GPS. Later, Nacer (2017) added a wireless network module to the collar, known as ZigBee, to avoid manual data collection only after the experiment when removing memory cards from the collars. Data are sent in real time to a sink node, a special host that bridges ZigBee platforms and the conventional Ethernet network. Finally, Dadalt (2017) observed the need to add a new broadcast protocol that enables activating and deactivating sensors for such transmissions, in order to improve battery consumption when using the standard ZigBee broadcast protocol. The goal was to minimize human interference in the data collection process, readjust WSN parameters during an ongoing experiment, and disable certain sensors when they were not needed to save energy and collect information at the most opportune moments.

## 3.2 Animal Behavior Studies

The following describes studies that apply AI to infer animal behavior from sensor data. Smith et al. (2016) deployed collars on cows at the Tasmanian Institute of Agriculture, Australia, equipped with a GPS receiver chip, a microcontroller, and an accelerometer and magnetometer module. Their work consists of developing a methodology that models multi-class behaviors in a *one-vs-all* structure, training a set of binary classifiers for each discriminated behavior class against a combined class of all remaining behaviors. The researchers used five labels for behavior identification—grazing, walking, ruminating, resting, and "other"—trained with binary classifiers in various configurations using 5 classification algorithms: Naive Bayes (NB), Support Vector Machine (SVM), Random Forest Ensemble (RFE), k-Nearest Neighbors (kNN), and Logistic Regression (LR). Experiments were conducted with 4 observers over an 8-day interval. Behaviors were annotated using annotation software (WhatISee), where each observer recorded changes in animal behavior as well as continuity if it remained in the same state for 20 to 30 minutes, alternating among the 24 cows in the experiment pasture. The "other" class consisted of general activities such as drinking water, scratching, urinating, defecating, and grooming. Figure 12 shows one of the animals, the collars used, and the vectors indicating the directions along which the collar operates.

![Figure 12 — Cow with collar in the experiment by Smith et al. (2016)](img/fig12-vaca-colar-smith.png)

*Figure 12: Cow with collar in the experiment by Smith et al. (2016) followed by the Cartesian vectors along which the sensors operate.*

Noda et al. (2014) applied gyroscope, magnetometer, and accelerometer sensors to Amberjack fish to study their escape behavior in relation to predators or prey during rapid movements, aiming to analyze behavioral patterns and survival strategies. The study was conducted in laboratories with tanks equipped with cameras to record their movements even when researchers were not nearby, with the goal of predicting high-speed movement in their habitat. Several previous studies used accelerometers to monitor fish activity; however, that sensor alone is not sufficient to obtain accurate and detailed 3D movement data for this fast-start behavior, because, according to the authors, it is difficult to differentiate gravity-based acceleration from dynamic acceleration included in accelerometer measurements. Therefore, they chose to add two more movement sensors: the gyroscope and the magnetometer. With the gyroscope, knowing the initial attitude, any new attitude can be estimated from the cataloged initial one, and the magnetometer can be used to correct gyroscope noise errors. With this information, they developed a 9-axis data logger (3 axes from each sensor) that reconstructs dynamic acceleration, gravity-based acceleration, and fish attitude (NODA et al., 2014). Results were obtained from sensor recordings combined with tank camera recordings, and data were processed in standalone software.

Scheibe and Gromann (2006) deployed collars on horses and cows in several experimental pastures to test animal acceleration with a three-dimensional acceleration system and analyze their behavior. Sensors were placed in a flat box on a collar and positioned to analyze leg and trunk movement. Results were represented using statistics such as standard deviation, spectral analysis, and fractal analysis¹. The classes used for measurements were basic behaviors such as standing, walking, ruminating, drinking, and eating hay, collected in 5-to-10-second intervals by technicians under constant observation in the pasture. With the results, it was possible to trace cattle behavior patterns through the sensor. Simpler classes such as walking, grazing, or ruminating could be classified thanks to animal acceleration during the test stages. Head position, for example, made it possible to verify whether the animal was grazing or ruminating, since ruminating corresponds to a raised head while grazing corresponds to a lowered head—only possible by analyzing the Y-axis acceleration.

¹ *Broken figures from non-Euclidean geometry, developed to measure the size of objects where classical geometry is unable to measure.*

Hertem et al. (2017) conducted a study on European farms seeking to improve animal welfare before slaughter. Their main focus was on 5 poultry farms and 10 pig farms across Europe, equipping environments with cameras and microphones and collecting behavioral information to later process at an information terminal. The project's purpose was to develop a visualization tool that gathered processed data and presented it intuitively to the end user, often unfamiliar with modern technologies. Collections included environmental data, climate, production, and animal behavior itself, in addition to periodic animal welfare assessments during experiments. The final visualization tool was built on the web and validated by farmers using prototyping until it met the requirements imposed throughout the project; farmers were also trained to use it and interpret the information listed on the platform.

## 3.3 Final Considerations

The studies presented in this chapter provided valuable information and continuity for the partnership between Embrapa Beef Cattle and FACOM/UFMS. Table 1 presents a comparison among the technologies used by these studies. This work aims to include all described sensors with a focus on improving Embrapa Beef Cattle applications and delivering results to end users. Note that Hertem et al. (2017) addressed animal behavior using other technologies (cameras and microphones) rather than wearable collar sensors.

**Table 1: Comparison of related studies**

| Study | GPS | Gyroscope | Accelerometer | Magnetometer | WSN |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Oliveira (2013) | X | | | | |
| Jesus (2014) | X | | | | |
| Lomba (2015) | X | X | X | X | |
| Nacer (2017) | X | | | | X |
| Dadalt (2017) | X | | | | X |
| Smith et al. (2016) | | | X | | |
| Noda et al. (2014) | | X | X | X | |
| Scheibe and Gromann (2006) | X | | X | | |
| Hertem et al. (2017) | | | | | |

---

[← Chapter 2 — Theoretical Foundation](02-fundamentacao-teorica.md) | [Table of Contents](README.md) | [Chapter 4 — Collar Development →](04-desenvolvimento-dos-colares.md)
