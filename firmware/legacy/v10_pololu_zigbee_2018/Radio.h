#include <Arduino.h>
#include "Frames.h"
#include <XBee.h>
#include <SoftwareSerial.h>

#ifndef _RADIO_h
#define _RADIO_h
typedef void(*ToApplicationLayer)(String data);
const XBeeAddress64 broadcastAddr = XBeeAddress64(0x00000000, 0x0000ffff);

//BPS
#define M_PI 3.14159265358979323846  /* pi */

const double TH = 0.35; /*PARAMETRO TH 0.35 = 35%*/
const double R = 70; /*PARAMETRO R (maior distancia de comunicação entre os nós)*/

const int SIZE_BUFFER = 10;

class Radio {
  public:
    String ID;
    double nodeX;
    double nodeY;

    int configuracaoId;
    ToApplicationLayer AppLayer;

    //Xbee xbee = Xbee();
    XBee *xbee;

    int contador[SIZE_BUFFER];
    bool descartar[SIZE_BUFFER];
    int _id[SIZE_BUFFER];

    SoftwareSerial *logger;

    //------------------------------------------------------------------------------
    // Inicializacao da Camada de Controle de Radio
    //------------------------------------------------------------------------------
    void Setup(ToApplicationLayer callback, String ID, SoftwareSerial *logger);
    //------------------------------------------------------------------------------
    // Realiza o controle da recepcao de mensagens e envia para a camada superior
    // atraves de CallBack.
    //------------------------------------------------------------------------------
    //void Update();
    void Loop();
    void SleepBPS(bpsSleepMessage *pvParameters);
    //------------------------------------------------------------------------------
    // Realiza o envio de broadcast na RSSF
    //------------------------------------------------------------------------------
    void EnviarBroadcast(String data);
    //------------------------------------------------------------------------------
    // Realiza o envio de unicast na RSSF
    //------------------------------------------------------------------------------
    void EnviarUnicast(XBeeAddress64 destination_address, String data);
    //------------------------------------------------------------------------------
    // Inicia as Threads necess?rias para o funcionamento da Camada de Controle de R?dio
    //------------------------------------------------------------------------------
    void Start();
    void SetXandY(double x, double y);
    double Distance(double lat1, double long1, double lat2, double long2) {
      // returns distance in meters between two positions, both specified
      // as signed decimal-degrees latitude and longitude. Uses great-circle
      // distance computation for hypothetical sphere of radius 6372795 meters.
      // Because Earth is no exact sphere, rounding errors may be up to 0.5%.
      // Courtesy of Maarten Lamers
      double delta = radians(long1 - long2);
      double sdlong = sin(delta);
      double cdlong = cos(delta);
      lat1 = radians(lat1);
      lat2 = radians(lat2);
      double slat1 = sin(lat1);
      double clat1 = cos(lat1);
      double slat2 = sin(lat2);
      double clat2 = cos(lat2);
      delta = (clat1 * slat2) - (slat1 * clat2 * cdlong);
      delta = sq(delta);
      delta += sq(clat2 * sdlong);
      delta = sqrt(delta);
      double denom = (slat1 * slat2) + (clat1 * clat2 * cdlong);
      delta = atan2(delta, denom);
      return delta * 6372795;
    }

    long powint(int factor, unsigned int exponent)
    {
      long product = 1;
      while (exponent--)
        product *= factor;
      return product;
    }

    String hexToAscii( String hex )
    {
      uint16_t len = hex.length();
      String ascii = "";

      for ( uint16_t i = 0; i < len; i += 2 )
        ascii += (char)strtol( hex.substring( i, i + 2 ).c_str(), NULL, 16 );

      return ascii;
    }

    void flashLed(int pin, int times, int wait) {
      for (int i = 0; i < times; i++) {
        digitalWrite(pin, HIGH);
        delay(wait);
        digitalWrite(pin, LOW);

        if (i + 1 < times) {
          delay(wait);
        }
      }
    }


  private:

    //------------------------------------------------------------------------------
    // Metodo Private para recepcao das mensagens via XBee
    //------------------------------------------------------------------------------
    bpsSleepMessage * Receber();
};

#endif
