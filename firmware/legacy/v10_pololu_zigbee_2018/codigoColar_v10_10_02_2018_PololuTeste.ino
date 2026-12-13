
/*
  MODIFICAÇÕES:
  23/03/2017 - WDT
  23/03/2017 - variavel radio do tipo Radio para Radio *
  27/04/2017 - Passagem do GPS para o módulo de rádio
  22/08/2017 - Remoção dos frames e adoção de string com separação de |899999
  22/08/2017 - Frame Broadcast: type|idSource|idConfiguração|Frequencia|X|Y|Sensor[0]|Sensor[1]|Sensor[2]|Sensor[3]|Sensor[4]
  21/10/2017 - Código melhorado - (Adicionado ideias sugeridas pelo Egon Daltalt)
  22/10/2017 - GY88 funcionando
  10/02/2018 - Adicionado: Pololu, os sensores de movimentação e ZigBee (ZigBee não testado)
  13/02/2018 - Adicionado GY85, GY88 só o magnetômetro não funciona
*/

//------------------------------------------------------------------------------
// Bibliotecas necessárias
//------------------------------------------------------------------------------
#include <SoftwareSerial.h>

//------------------------------------------------------------------------------
// Bibliotecas ZigBee
//------------------------------------------------------------------------------
#include <XBee.h>

//------------------------------------------------------------------------------
// Bibliotecas GPS
//------------------------------------------------------------------------------
#include <TinyGPS++.h>
#include <Time.h>
#include "LinkedList.h"

//------------------------------------------------------------------------------
// Bibliotecas Pololu
//------------------------------------------------------------------------------
#include <Wire.h>
#include <JeeLib.h>
#include <LSM303.h>
#include <L3G.h>

//------------------------------------------------------------------------------
// Bibliotecas desenvolvidas pelo Egon
//------------------------------------------------------------------------------
#include "Radio.h"

//------------------------------------------------------------------------------
// Variaveis de ambiente
//------------------------------------------------------------------------------
Radio radio;

//CONFIGURACAO INICIAL
//Cor do colar --> 
//1 = Azul
//2 = Verde
//3 = Amarelo
//4 = Roxo
//5 = Marrom
//6 = Laranja
//7 = Branco
//8 = VerdeFolha

const String colar = "Colar02"; 
const String cor = "Verde";

//------------------------------------------------------------------------------
// Variaveis de sensores
//------------------------------------------------------------------------------
static const uint32_t GPSBaud = 9600;
static const uint32_t OpenLogBaud = 9600;

#define RXPIN_GPS 9
#define TXPIN_GPS 8

#define RXPIN_OPENLOG 10
#define TXPIN_OPENLOG 11

SoftwareSerial openLog(RXPIN_OPENLOG, TXPIN_OPENLOG);
SoftwareSerial gpsSerial(RXPIN_GPS, TXPIN_GPS); // RX, TX (TX not used)
TinyGPSPlus gps;

String vetor;

const int intervalSensores = 5000; //5 segundos default
unsigned long previousMillisSensores = 0;

int intervalEnvio = 30000; //30 segundos default
unsigned long previousMillisEnvio = 0;

int idConfiguracao = -1;

//Pololu: ACELEROMETRO/MAGNETOMETRO
LSM303 compass;
char report[80];

//Pololu: GIROSCOPIO
L3G gyro;

//------------------------------------------------------------------------------
// Callback invocado quando a camada de controle de rádio receber uma mensagem
//------------------------------------------------------------------------------
void FromRadioLayer(String frame) {
  int ind0 = frame.indexOf('|'); //0
  int ind1 = frame.indexOf('|', ind0 + 1); //1
  int ind2 = frame.indexOf('|', ind1 + 1); //2
  int ind3 = frame.indexOf('|', ind2 + 1); //3
  
  int idBroadcast = frame.substring(ind1 + 1, ind2).toInt();
  
  idConfiguracao = idBroadcast;
  openLog.print(F("NOVA CONFIG: "));
  openLog.println(frame);
}

//------------------------------------------------------------------------------
// Setup - Inicialização do Software
//------------------------------------------------------------------------------
void setup() {

  inicializaSerial();
  
  delay(500);
  radio.Setup(FromRadioLayer, colar, &openLog);
  delay(500);
}

//------------------------------------------------------------------------------
// Thread Principal do Software
//------------------------------------------------------------------------------
void loop() {
  for (int i = 0; i < 10; i++) {
    digitalWrite(13, HIGH);
    delay(50);
    digitalWrite(13, LOW);

    if (i + 1 < 10) {
      delay(50);
    }
  }
  
  readGPS();
  
  radio.Loop();
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillisSensores >= intervalSensores) {
    previousMillisSensores = currentMillis;
    vetor = "";
    vetor += "INFO," + String(colar) + "," + String(cor) + "," + String(idConfiguracao);
    vetor += "\n";
    getGpsPos();
    vetor += "\n";
    readAcel();
    vetor += "\n";
    readMagn();
    vetor += "\n";
    readGiro();
    vetor += "\n\n";
    
    openLog.println(vetor);
    Serial.println(vetor);
  }

  if (currentMillis - previousMillisEnvio > intervalEnvio) {
    previousMillisEnvio  = currentMillis;
    XBeeAddress64 addr64 = XBeeAddress64(0x0, 0x0);
    radio.EnviarUnicast(addr64, vetor);
  }
}

//------------------------------------------------------------------------------
// Leitura de GPS
//------------------------------------------------------------------------------
void readGPS() {
  while (gpsSerial.available() > 0)
    gps.encode(gpsSerial.read());
}

//------------------------------------------------------------------------------
// Get GPS info
//------------------------------------------------------------------------------
void getGpsPos() {

  //LATITUDE/LONGITUDE
  double X = gps.location.lng();
  double Y = gps.location.lat();

  radio.SetXandY(X, Y);

  vetor += (String)"$GPS" + (String)",";

  //LATITUDE
  char clat[12];
  dtostrf(Y, 8, 5, clat);
  vetor += String(clat) + (String)",";

  //LONGITUDE
  char clong[12];
  dtostrf(X, 8, 5, clong);
  vetor += String(clong) + (String)",";

  //ALTITUDE
  char calt[10];
  dtostrf(gps.altitude.meters(), 8, 5, calt);
  vetor += String(calt) + (String)",";

  //DATA em formato DDMMYY (u32)
  if (gps.date.day() < 10)     vetor += "0";
  vetor += gps.date.day() + (String)"/";
  if (gps.date.month() < 10)     vetor += "0";
  vetor += gps.date.month() + (String)"/";
  vetor += gps.date.year() + (String)",";

  //HORA
  if (gps.time.hour() < 10)     vetor += "0";
  vetor += gps.time.hour() + (String)":";
  if (gps.time.minute() < 10)    vetor += "0";
  vetor += gps.time.minute() + (String)":";
  if (gps.time.second() < 10)    vetor += "0";
  vetor += gps.time.second() + (String)",";

  //SPEED em m/s
  char cspeed[10];
  dtostrf(gps.speed.mps(), 8, 5, cspeed);
  vetor += String(cspeed) + (String)",";

  //SATÉLITES em uso (u32)
  vetor += gps.satellites.value() + (String)",";

  //HDOP
  //vetor += gps.hdop.value() + (String)",";

  //TEMPO
  //vetor += "\n" + gps.time.value();
  vetor += gps.time.value();
}

//------------------------------------------------------------------------------
// Pololu - Leitura do Acelerômetro
//------------------------------------------------------------------------------
void readAcel(){ 
    
  compass.read();
  
  //Variáveis dos sensores
  int ax = compass.a.x;
  int ay = compass.a.y;
  int az = compass.a.z;
  
  vetor += (String)"$Acel,";
  vetor += (int)ax + (String)",";
  vetor += (int)ay + (String)",";
  vetor += (int)az;
}

//------------------------------------------------------------------------------
// Pololu - Leitura do Magnetômetro
//------------------------------------------------------------------------------
void readMagn(){ 

  //Variáveis dos sensores
  int cx = compass.m.x;
  int cy = compass.m.y;
  int cz = compass.m.z;
    
  vetor += (String)"$Magn,";
  vetor += (int)cx + (String)",";
  vetor += (int)cy + (String)",";
  vetor += (int)cz;   
}

//------------------------------------------------------------------------------
// Pololu - Leitura do Giroscópio
//------------------------------------------------------------------------------
void readGiro(){
  
  gyro.read();
  
  //Variáveis dos sensores
  int gx = gyro.g.x;
  int gy = gyro.g.y;
  int gz = gyro.g.z;
  
  vetor += (String)"$Giro,";
  vetor += (int)gx + (String)",";
  vetor += (int)gy + (String)",";
  vetor += (int)gz + (String)",";
  vetor += "MGAL";
}

//------------------------------------------------------------------------------
// Método de inicialização
//------------------------------------------------------------------------------
void inicializaSerial(){

  Serial.begin(9600);
  
  //OPENLOG
  openLog.begin(OpenLogBaud);

  //GPS
  gpsSerial.begin(GPSBaud);

  //ACELEROMETRO/MAGNETOMETRO
  Wire.begin();
  compass.init();
  compass.enableDefault();    
    
  //GIROSCOPIO
  gyro.init();
  gyro.enableDefault();
}
