#include <SoftwareSerial.h>
#include <Wire.h>
#include <LSM303.h>
#include <L3G.h>
#include <JeeLib.h> //Configuraçao de interrupçao para controle da espera antes do inicio da coleta
  ISR(WDT_vect) { Sleepy::watchdogEvent(); }

//GPS
  SoftwareSerial gpsSerial(9, 8); // RX, TX (TX not used)
  const int sentenceSize = 512; 
  char sentence[sentenceSize];
  int i = 0;
  unsigned long time;

//OPENLOG
  SoftwareSerial openLog(10, 11);
  String vetor;

//LDR
  int ldr = 0;

//ACELEROMETRO/MAGNETOMETRO
  LSM303 compass;
  char report[80];

//GIROSCOPIO
  L3G gyro;

//CONFIGURACAO INICIAL
  char idAnimal = '2'; //Cor do colar --> 1 = azul | 2 = vermelho | 3 = verde | 4 = amarelo
  int inicioColeta = 1; // Tempo em standby antes do inicio da coleta (em minutos)
  int qtdColeta = 10; // Quantidade de coletas antes de entrar em standby (em segundos)


void setup() {               
 
    inicializaSerial();
    for (int i = 0; i < qtdColeta; ++i){ 
      vetor = "i$LAGM,"+String(idAnimal)+",";  // Estrutura do vetor = $LAGM,idAnimal,AX,AY,AZ,MX,MY,MZ,GX,GY,GZ,LDR(1),LDR(2),LDR(3)
      readLDR();
      readAcelMagn();
      readGiroscopio();
//      Serial.println(vetor);
      openLog.println(vetor); 
      readGPS();  
      delay(75);   
    }
  
    Wire.endTransmission();
//    Serial.end();      
    gpsSerial.end();
    openLog.end();
  
  //Tempo de espera antes do inicio da coleta
    for (int i = 0; i < inicioColeta; ++i){ //1440 minutos = 24 horas
        Sleepy::loseSomeTime(60000);
  }
  
  //LDR
    pinMode(ldr, INPUT);  
    inicializaSerial();
}

void loop() {
  
  vetor = "$LAGM,"+String(idAnimal)+",";  // Estrutura do vetor = $LAGM,idAnimal,AX,AY,AZ,MX,MY,MZ,GX,GY,GZ,LDR(1),LDR(2),LDR(3)
  readLDR();
  readAcelMagn();
  readGiroscopio();
//  Serial.println(vetor);
  openLog.println(vetor); 
  readGPS();  
  delay(75);   
   
}

void readLDR(){
  int i = 0;
 //Leitura e Gravaçao do LDR no OpenLog 
  while (i<3) {
    vetor += String(analogRead(ldr)) + ",";
    i++;
  }
}

void readGPS(){
  gpsSerial.listen();  
  // le até ficar ocioso
  i=0;
  for(time = millis(); (millis() - time) < 90; ) { 
    while (gpsSerial.available())
    {
      time = millis();     
      char ch = gpsSerial.read();
      if (i < sentenceSize-1)
      {
        sentence[i] = ch;
        i++;
      }
      else
      {
        break;
      }
    } 
  }
  sentence[i] = '\0';
            
  if(i > 0) {
//    Serial.print(sentence);
    openLog.print(sentence);    
  }
}

void readAcelMagn(){ 
//------------------

    compass.read();
    vetor += (int)compass.a.x + (String)"," + (int)compass.a.y + "," + (int)compass.a.z  + "," + (int)compass.m.x + "," + (int)compass.m.y + "," + (int)compass.m.z;   

}
//------------------

void readGiroscopio(){
//------------------

  gyro.read();
  vetor += String(",") + (int)gyro.g.x + "," + (int)gyro.g.y + "," + (int)gyro.g.z + ",MGAL";
  
}
//------------------

void inicializaSerial(){

//    Serial.begin(9600);
  
  //OPENLOG
    openLog.begin(9600);     //o openlog tambem a 9600 bps

  //GPS
    gpsSerial.begin(9600);
    while(1) {
      if (gpsSerial.available()) break;
    }

  //ACELEROMETRO/MAGNETOMETRO
    Wire.begin();
    compass.init();
    compass.enableDefault();    
    
  //GIROSCOPIO
    if (!gyro.init())
    {
      while (1);
    }
    gyro.enableDefault();
}
//------------------
