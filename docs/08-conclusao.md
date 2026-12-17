🌐 **Language / Idioma:** **English** | [Português (PT-BR)](08-conclusao.pt-BR.md)

[← Chapter 7 — Tests and Results Evaluation](07-testes-e-avaliacao.md) | [Table of Contents](README.md) | [References →](09-referencias.md)

---

# 8. Conclusion

Agriculture and livestock farming are Brazil's main economic drivers. The use of technology in production and management improves competitiveness and product quality, serving as an excellent tool for handling information and making better decisions. This work brought together computational techniques already consolidated by previous studies, resulting in a significant improvement in the quality of generated information and assisting Machine Learning—its ultimate goal.

The collars, the apparatus developed for measurements, contain movement and positioning sensors and had already been created in the works of Jesus (2014), Lomba (2015), and Dadalt (2017). The experiments initially conducted by Lomba (2015) and by this work generated data for building the cattle behavior classification model. The equipment was tested over several days to generate the information needed for subsequent project stages. In the last experiment, the collar algorithm was improved using the library proposed by Dadalt (2017), which greatly improved the quality of collected data and reduced the burden on preprocessing, a crucial step for developing the prediction model.

Predictions were evaluated using supervised classification algorithms available in Scikit-Learn. Classes were collected during the experiments using annotation software developed by Jesus (2014) and enhanced with new features in this work, to later be matched against sensor records. With class annotations and sensor records, it was possible to apply Machine Learning and generate results. The results obtained by the test Scenarios still need improvement by adding different features and filtering data specifically for reprocessing and re-evaluation. A prediction with an average accuracy of 48%, in the case of the Expanded Scenario, is still far from consolidated Machine Learning performance. Jesus (2014) and Lomba (2015) used Holdout and CrossValidation methods only on the datasets they collected, unlike this work, which unified those datasets with the ones produced here. This made the problem more complex, but it is the right path, as previous data must be leveraged to develop a cattle behavior system. This work celebrated another partnership between Embrapa Beef Cattle and FACOM/UFMS, seeking new solutions for Precision Livestock Farming, especially in classifying cattle behaviors and their behavioral patterns.

## 8.1 Future Work

To understand cattle behavior with more accurate results, the following changes and/or additions to the project are suggested:

- Conduct new experiments at Embrapa with the microcontroller algorithm updated with the `TinyGPS++` library, as its collections showed fewer defective records, increasing information reliability.
- Some collars were destroyed during experiments and others, judging by their condition, may deliver questionable results. For future work, acquiring new collars is suggested—if possible, based on Prof. Dr. Pedro Paulo Pires's idea of developing a smaller collar that does not interfere with cattle welfare.
- Include new features in the datasets, such as defining which season of the year the experiment was conducted in, since animals may behave differently at certain times of the year. Another solution would be to add a temperature sensor when building a new collar to infer that information as an additional feature.
- Integrate the collar used in the experiments with wireless communication. Dadalt (2017) and Nacer (2017) already proposed this; this feature still needs to be added so that data are also transported over the network instead of only stored on the OpenLog memory card. This is a promising project aligned with the idea of making the Digital Corral (*Mangueiro Digital*) fully sensor-communicative, where, in addition to movement and positioning data, there will be broader information on available water quantity, open gates for animal classification, among other corral automation possibilities.
- This work incorporated parallelism—using multiple processing cores of a workstation to speed up results (SENGER, 2009). An interesting, low-cost addition would be implementing a Beowulf Cluster (NUHUNG, 2016), a structure of conventional computers to use parallel computing and further accelerate Scenario processing.
- Information from other sensors collected by the e-Cattle Platform (CARROMEU, 2016) can provide new features and help increase prediction accuracy; future work can integrate this information and enrich the datasets.
- Finally, do not completely discard the Reduced Scenarios based solely on their low prediction performance; they can be retrained and retested after adding some of the solutions pointed out above.

---

[← Chapter 7 — Tests and Results Evaluation](07-testes-e-avaliacao.md) | [Table of Contents](README.md) | [References →](09-referencias.md)
