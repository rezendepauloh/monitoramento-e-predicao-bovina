🌐 **Language / Idioma:** **English** | [Português (PT-BR)](04-desenvolvimento-dos-colares.pt-BR.md)

[← Chapter 3 — Related Work](03-trabalhos-relacionados.md) | [Table of Contents](README.md) | [Chapter 5 — Experiments at Embrapa →](05-experimentos-na-embrapa.md)

---

# 4. Collar Development

The collars contain a central microcontroller that manages the movement and positioning sensors detailed below. This chapter presents the development of the collars. Section 4.1 shows the sensors used in our experiment. Section 4.2 presents the collar fabrication. Section 4.3 details the circuit board production process. Section 4.4 covers the firmware programming and system testing, and Section 4.5 concludes the chapter.

## 4.1 Sensors Used

The collars used sensors, as described in Section 2.1, to collect information for the experiments detailed later. The GPS module is the positioning sensor and the MinIMU is the movement sensor.

### 4.1.1 GPS Module

The SparkFun Venus GPS receiver module was used (Figure 13). It is a low-cost, low-power sensor requiring 3.3 V and a maximum current of 6 mA. Its architecture features the Venus638FLPx chipset with a 1 Hz update rate, configurable up to 20 Hz, facilitating integration with Arduino boards (ELECTRONICS, 2015c).

![Figure 13 — SparkFun Venus GPS](img/fig13-sparkfun-venus-gps.png)

*Figure 13: SparkFun Venus GPS (ELECTRONICS, 2015c).*

GPS module accuracy is important for activity identification, as constant errors in records can influence behavior predictions. According to SparkFun Electronics, the module's accuracy is 2.5 m.

To quantify the GPS error rate, one method of analysis is GDOP (Geometric Dilution of Precision), included in the NMEA 0183 protocol (BETKE, 2000). GDOP describes the error caused by the relative position of GPS satellites above the receiver; the more satellites it can lock onto, the more accurate the recorded data. Table 2 shows the DOP granularity levels, where lower values indicate higher precision.

**Table 2: DOP precision levels**

| DOP Level | Quality | Description |
| :---: | :--- | :--- |
| `< 1` | Ideal | Highest confidence level; maximum possible precision at all times. |
| `1–2` | Excellent | Accurate measurements |
| `2–5` | Good | Measurements with adequate precision |
| `5–10` | Moderate | Moderate quality. Correction recommended |
| `10–20` | Fair | Low confidence level. Consider discarding data |
| `> 20` | Poor | Very low precision. Errors can reach 300 meters |

### 4.1.2 Movement Sensors

The Pololu MinIMU 9DOF v3 (Figure 14) is the movement sensor board, packed into a coin-sized component. The LSM303D chip captures acceleration and magnetometer readings, while the L3GD20H chip handles the gyroscope. Power consumption is similar to the SparkFun Venus, operating between 2.5 V and 5.5 V and drawing up to 6 mA (ELECTRONICS, 2015a).

![Figure 14 — Pololu MiniIMU 9DOF v3](img/fig14-pololu-miniimu.png)

*Figure 14: Pololu MiniIMU 9DOF v3 (ELECTRONICS, 2015a).*

### 4.1.3 Collected Data Storage

To store the data collected during the experiments, the SparkFun Electronics OpenLog (Figure 15) was used. It logs serial data received at 2,400 to 115,200 bps and supports Micro SD cards up to 16 GB (ELECTRONICS, 2015b).

![Figure 15 — SparkFun OpenLog](img/fig15-sparkfun-openlog.png)

*Figure 15: SparkFun OpenLog (ELECTRONICS, 2015b).*

### 4.1.4 Arduino Fio

The central processor is the Arduino Fio (Figure 16), an open-source electronic prototyping microcontroller based on the ATmega328V, running at 3.3 V and 8 MHz. It features 14 digital input/output pins, 8 analog inputs, an on-board resonator¹, a reset button, and holes for pin headers. It includes connections for a lithium battery and a USB charging circuit. On the back, an XBee socket allows wireless connections using ZigBee technology. The Arduino Fio was designed by Shigeru Kobayashi and manufactured by SparkFun Electronics (ARDUINO, 2015).

![Figure 16 — Arduino Fio](img/fig16-arduino-fio.png)

*Figure 16: Arduino Fio (ARDUINO, 2015).*

¹ *A resonator is a device that exhibits resonance or resonant behavior, oscillating at specific frequencies known as resonant frequencies, with amplitudes greater than others.*

Once the solution is complete, the aforementioned chips can be used to prototype a dedicated miniaturized circuit containing only the components required for data collection.

## 4.2 Collar Fabrication

Leather belts with attached enclosures sealed with polyethylene cloth tape with resin-and-rubber adhesive (Silver Tape) were used. These house the electronic components operated to record data in the pasture. The belt is 130 cm long, 4 cm wide, and 0.5 cm thick. This material, already used in Oliveira (2013), Jesus (2014), and Lomba (2015), allows easy handling at the Digital Corral (*Mangueiro Digital*), and the animals are already accustomed to wearing them, avoiding interference with their behavior during experiments.

![Figure 17 — Collars identified by color](img/fig17-colares-cores.jpg)

*Figure 17: Collars identified by color.*

Since eight collars in the pasture would be difficult to identify from a distance, they were painted in different colors, as shown in Figure 17, facilitating registration and reducing identification errors. The collar also includes the GPS antenna, sealed outside the enclosure with Silver Tape, as there was not enough space inside and housing it inside would degrade signal reception. As suggested by Lomba (2015), the collar position on the cattle was defined so that the GPS antenna remained exposed on the upper neck, while the sensor enclosure was fixed under the neck. The eight collars were identified according to Table 3.

## 4.3 Circuit Board Production

The circuits were built on perforated phenolic boards with soldered components. Copper wires were used to reinforce connections between components. Following Lomba (2015), components were soldered directly onto the boards to prevent poor contact issues and ensure greater stability during experiments at Embrapa.

**Table 3: Collar identification by color**

| Collar ID | Color |
| :--- | :--- |
| Collar 01 | Blue |
| Collar 02 | Green |
| Collar 03 | Yellow |
| Collar 04 | Purple |
| Collar 05 | Brown |
| Collar 06 | Orange |
| Collar 07 | White |
| Collar 08 | Leaf Green |

The boards developed by Lomba (2015) received design updates. To make them more compact, the circuits were placed closer to the microcontroller on the perforated board. This allowed smaller enclosures to be used, preventing the circuits from suffering impacts during field experiments at the Digital Corral.

![Figure 18 — Boards identified by number](img/fig18-placas-circuitos.jpg)

*Figure 18: Boards identified by number.*

## 4.4 Code Implementation

The sensor firmware also recorded collar color information, facilitating identification in supervised classification. Version 1 of the algorithm can be seen in Appendix A; later versions integrated new libraries that resolved data conflict issues. Since the microcontroller has only one Serial² communication channel, all components—except the movement sensors (which use $\text{I}^2\text{C}$³ communication)—compete for the same bus. An algorithm was developed so that device communications do not conflict with each other. One of the issues also faced by Lomba (2015) was integrating movement sensor records with GPS records: in some cases, for each GPS record stored, there were up to three movement sensor records (Section 5.5 details this issue). Dadalt (2017) solved this using the `TinyGPS++` library, which provides simple methods to extract information from the NMEA protocol, eliminating unnecessary data and reducing defective output records (HART, 2014).

² *Serial communication is the process of sending data bit by bit, sequentially, over a communication channel or data bus.*  
³ *Inter-Integrated Circuit ($\text{I}^2\text{C}$) is a bus protocol using a master-slave model, reducing the number of connection pins by sharing the same wires for up to 127 devices.*

## 4.5 Final Considerations

This chapter described the materials and fabrication of the equipment, sensor models and characteristics, collar color identification, circuit board compaction, and data collection firmware. Developing a single integrated circuit to minimize component footprint was proposed for future work to reduce damage at the Digital Corral. However, an issue remains when implementing WSN together with movement sensors: data are transmitted over the network when using only positioning sensors, but when movement sensors are added, transmission stops. Future tests will be conducted to resolve this issue.

---

[← Chapter 3 — Related Work](03-trabalhos-relacionados.md) | [Table of Contents](README.md) | [Chapter 5 — Experiments at Embrapa →](05-experimentos-na-embrapa.md)
