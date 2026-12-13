/*
  MODIFICAÇÕES:
  23/03/2017 - Migração das variaveis para dentro da classe Radio
*/


#include "Radio.h"
#include <SoftwareSerial.h>
#include "LinkedList.h"
#define DEBUG 1


#include "Frames.h"

void Radio::SleepBPS(bpsSleepMessage *pvParameters) {
#if DEBUG > 0
  logger->println(F("[Radio] Starting Thread Sleep"));
#endif // DEBUG


  bpsSleepMessage * data = pvParameters;

  if (data == NULL)
  {
    return;
  }

  String frame = data->msg;
  int ind0 = frame.indexOf('|'); //0
  int ind1 = frame.indexOf('|', ind0 + 1); //1
  int ind2 = frame.indexOf('|', ind1 + 1); //2
  int ind3 = frame.indexOf('|', ind2 + 1); //3
  int ind4 = frame.indexOf('|', ind3 + 1); //4
  int ind5 = frame.indexOf('|', ind4 + 1); //5
  int ind6 = frame.indexOf('|', ind5 + 1); //6
  int ind7 = frame.indexOf('|', ind6 + 1); //7
  int ind8 = frame.indexOf('|', ind7 + 1); //8
  int ind9 = frame.indexOf('|', ind8 + 1); //9

  //int type = frame.substring(0, ind0).toInt();
  //int idSource = frame.substring(ind0 + 1, ind1).toInt();
  int idBroadcast = frame.substring(ind1 + 1, ind2).toInt();
  String freq = frame.substring(ind2 + 1, ind3);

  String ___x = frame.substring(ind3 + 1, ind4);
  double x = ___x.toDouble() / powint(10, (___x.length() - 3));

  String ___y = frame.substring(ind4 + 1, ind5);
  double y = ___y.toDouble() / powint(10, (___y.length() - 3));

  String sensor1 = frame.substring(ind5 + 1, ind6);
  String sensor2 = frame.substring(ind6 + 1, ind7);
  String sensor3 = frame.substring(ind7 + 1, ind8);
  String sensor4 = frame.substring(ind8 + 1, ind9);

  int id = idBroadcast;

#if DEBUG > 0
  logger->print(F("[Radio] "));
  logger->print(F("ConfiguracaoIdMsg: "));
  logger->print(id);
  logger->print(F(" - ConfiguracaoId Atual: "));
  logger->println(this->configuracaoId);
#endif // DEBUG




  if (this->configuracaoId >= id) {
#if DEBUG > 5
    logger->println(F("[Radio] Pacote descartado pois recebeu + atual enquanto dormia."));
#endif // DEBUG
    return;
  }

  this->configuracaoId = id;

  int index = id % SIZE_BUFFER;

#if DEBUG > 5
  logger->print(F("[Radio] Novo configuracaoId: "));
  logger->print(id);
  logger->print(F(" contador: "));
  logger->println(this->contador[index]);
#endif // DEBUG

#if DEBUG > 5
  logger->print(F(" index: "));
  logger->print(index);

  logger->print(F(" index msg: "));
  logger->println(data->index);
#endif

  if (this->contador[index] != data->index) {
#if DEBUG > 5
    logger->println(F("[Radio] Pacote descartado pois recebeu OUTRO enquanto dormia."));
#endif
    return;
  }


  if (this->descartar[index]) {
#if DEBUG > 5
    logger->print(F("Pacote descartado dm<Th"));
#endif
    return;
  }


  char clong[12];
  dtostrf(this->nodeX, 8, 5, clong);
  String _x = String(clong);

  char clang[12];
  dtostrf(this->nodeX, 8, 5, clang);
  String _y = String(clang);

  /*String _x = String(this->nodeX);
    _x.replace(".", "");
    String _y = String(this->nodeY);
    _y.replace(".", "");
  */
  //frame.msg.type = 0; //Broadcast
  String newFrame = "";
  //frame.msg.sourceId = this->ID; //Sorvedouro
  newFrame += String(this->ID);
  newFrame += "|" + String(idBroadcast);
  newFrame += "|" + freq;
  newFrame += "|" + _x;
  newFrame += "|" + _y;
  newFrame += "|" + sensor1;
  newFrame += "|" + sensor2;
  newFrame += "|" + sensor3;
  newFrame += "|" + sensor4;
  newFrame += "|";

#if DEBUG > 0
  logger->print(F("[Radio] EnviandoBroadcast [Frame]: "));
  logger->println(newFrame);
#endif

  this->EnviarBroadcast(newFrame);

  delete(data);
  data = NULL;

  //this->flashLed(13, 10, 50);

}


//------------------------------------------------------------------------------
// Inicializa??o da Camada de Controle de R?dio
//------------------------------------------------------------------------------
void Radio::Setup(ToApplicationLayer callback, String ID, SoftwareSerial *logger) {
  Serial.begin(9600);

  xbee = new XBee();
  xbee->setSerial(Serial);

  AppLayer = callback;
  this->ID = ID;
  this->nodeX = 0;
  this->nodeY = 0;

  configuracaoId = -1;

  for (int i = 0; i < SIZE_BUFFER; ++i) {
    descartar[i] = false;
    contador[i] = 0;
    _id[i] = 0;
  }

  logger->println(F("[Radio] Setup OK."));
}

//------------------------------------------------------------------------------
// Inicia as Threads necess?rias para o funcionamento da Camada de Controle de R?dio
//------------------------------------------------------------------------------
void Radio::Start() {

}

int compare(bpsSleepMessage *&a, bpsSleepMessage *&b) {
  return (a->millis + a->sleep) - (b->millis + b->sleep);
}

unsigned long previousMillisUpdate = 0;        // will store last time LED was updated
const long intervalUpdate = 200;
unsigned long currentMillis;
bpsSleepMessage *pointer = NULL;

//QueueArray <bpsSleepMessage*> queue;

LinkedList<bpsSleepMessage*> list = LinkedList<bpsSleepMessage*>();

void Radio::Loop() {
  currentMillis = millis();

  if (currentMillis - previousMillisUpdate >= intervalUpdate) {
    previousMillisUpdate = currentMillis;
    pointer = Receber();
    if (pointer != NULL)
    {
      list.add(pointer);
      list.sort(compare);
    }
  }

  if (list.size() > 0) {
    bpsSleepMessage *front = list.get(0);
    if (currentMillis - front->millis >= front->sleep) {
      SleepBPS(list.remove(0));
    }
  }
}



//------------------------------------------------------------------------------
// Realiza o envio de broadcast na RSSF
//------------------------------------------------------------------------------
void Radio::EnviarBroadcast(String data) {
#if DEBUG > 5
  logger->println(F("[Radio] EnviarBroadcast"));
#endif // DEBUG

  flashLed(13, 10, 50);
  String sendData = "0|" + data;
  uint8_t dataArray[data.length()];
  data.toCharArray(dataArray, data.length());

  ZBTxRequest zbTx = ZBTxRequest(broadcastAddr, dataArray, strlen(dataArray));
  zbTx.setAddress16(0xfffe);
  //Define o n?mero de saltos para o broadcast (0 = ilimitados)
  zbTx.setBroadcastRadius(1); //aqui deve ficar sempre 1
  xbee->send(zbTx);

  flashLed(13, 10, 50); //pisca luz no envio
}

//------------------------------------------------------------------------------
// Realiza o envio de unicast na RSSF
//------------------------------------------------------------------------------
void Radio::EnviarUnicast(XBeeAddress64 destination_address, String data)
{
#if DEBUG > 5
  logger->println(F("[Radio] EnviarUnicast"));
#endif // DEBUG

  String sendData = "1|" + data;
  uint8_t dataArray[sendData.length()];
  sendData.toCharArray(dataArray, sendData.length());


  ZBTxRequest zbTx = ZBTxRequest(destination_address, dataArray, strlen(dataArray));

  xbee->send(zbTx);

}



//------------------------------------------------------------------------------
// M?todo Private para recep??o das mensagens via XBee
//------------------------------------------------------------------------------
bpsSleepMessage * Radio::Receber() {
  /*Nó Sorvedouro não participa do rebroadcast*/

  if (Serial.available() <= 10)
  {
    return NULL;
  }
  ZBRxResponse rx = ZBRxResponse();
  String frame = "";

  xbee->readPacket(200);



  if (xbee->getResponse().isAvailable()) {
    if (xbee->getResponse().getApiId() == ZB_RX_RESPONSE) {
#if DEBUG > 0
      logger->println(F("[Radio] Pacote recebido."));
#endif // DEBUG


      xbee->getResponse().getZBRxResponse(rx);
      for (uint8_t i = 0; i < rx.getDataLength(); i++) {
        frame += String(rx.getData(i), HEX);
      }

      frame = hexToAscii(frame);

#if DEBUG > 0
      logger->println("[Radio] FRAME:" + frame);
#endif // DEBUG


      int ind0 = frame.indexOf('|'); //0
      int ind1 = frame.indexOf('|', ind0 + 1); //1
      int ind2 = frame.indexOf('|', ind1 + 1); //2
      int ind3 = frame.indexOf('|', ind2 + 1); //3
      int ind4 = frame.indexOf('|', ind3 + 1); //4
      int ind5 = frame.indexOf('|', ind4 + 1); //5
      int ind6 = frame.indexOf('|', ind5 + 1); //6
      int ind7 = frame.indexOf('|', ind6 + 1); //7
      int ind8 = frame.indexOf('|', ind7 + 1); //8
      int ind9 = frame.indexOf('|', ind8 + 1); //9

      int type = frame.substring(0, ind0).toInt();
      int idSource = frame.substring(ind0 + 1, ind1).toInt();
      int idBroadcast = frame.substring(ind1 + 1, ind2).toInt();
      //int freq = frame.substring(ind2 + 1, ind3).toInt();

      String ___x = frame.substring(ind3 + 1, ind4);
      double x = ___x.toDouble() / powint(10, (___x.length() - 3));

      String ___y = frame.substring(ind4 + 1, ind5);
      double y = ___y.toDouble() / powint(10, (___y.length() - 3));

      /*int sensor1 = frame.substring(ind5 + 1, ind6).toInt();
        int sensor2 = frame.substring(ind6 + 1, ind7).toInt();
        int sensor3 = frame.substring(ind7 + 1, ind8).toInt();
        int sensor4 = frame.substring(ind8 + 1, ind9).toInt();*/

#if DEBUG > 2
      logger->print("[Radio] FRAME[type]:");
      logger->println(type);
      logger->print("[Radio] FRAME[idSource]:");
      logger->println(idSource);
      logger->print("[Radio] FRAME[idBroadcast]:");
      logger->println(idBroadcast);
      logger->print("[Radio] FRAME[freq]:");
      logger->println(freq);
      logger->print("[Radio] FRAME[x]:");
      logger->println(x);
      logger->print("[Radio] FRAME[y]:");
      logger->println(y);
      logger->print("[Radio] FRAME[sensor1]:");
      logger->println(sensor1);
      logger->print("[Radio] FRAME[sensor2]:");
      logger->println(sensor2);
      logger->print("[Radio] FRAME[sensor3]:");
      logger->println(sensor3);
      logger->print("[Radio] FRAME[sensor4]:");
      logger->println(sensor4);
#endif // DEBUG

      //Tipo Broadcast
      if (type == 0) {
#if DEBUG > 5
        logger->println(F("[Radio] Pacote do tipo BROADCAST."));
        logger->print(F("[Radio] idBroadcast: "));
        logger->println(idBroadcast);
#endif // DEBUG

        int id = idBroadcast % SIZE_BUFFER;
        //RECEBEU COMANDO DE BROADCAST
#if DEBUG > 5
        logger->print(F("[Radio] id array: "));
        logger->println(id);
#endif // DEBUG

        if (_id[id] != idBroadcast) {
          descartar[id] = false;
          contador[id] = 1;
          _id[id] = idBroadcast;
        } else {
          contador[id] = contador[id] + 1;
        }


#if DEBUG > 5
        logger->print(F("[Radio] contador[id]: "));
        logger->println(contador[id]);

        logger->print(F("[Radio] configuracaoId [Atual]: "));
        logger->println(configuracaoId);
#endif // DEBUG

        if (idBroadcast > configuracaoId) {

#if DEBUG > 5
          logger->println(F("[Radio] Nova Configuracao recebida"));
#endif // DEBUG

          /*Encaminha para a camada de aplicacao*/
          if (contador[id] == 1) {
            //Callback
#if DEBUG > 5
            logger->println(F("[Radio] CallBack"));
#endif // DEBUG

            if (AppLayer) {
              AppLayer(frame);
            }
          }

          double dm = Distance(y, x, this->nodeY, this->nodeX);

#if DEBUG > 0
          logger->print(F("[Radio] DM:"));
          logger->println(dm);
#endif // DEBUG

          if (dm < TH * R) {
            //flashLed(13, 3, 50);
            descartar[id] = true;
          } else {
            double menorDistancia = 0;

            double Sx = x;
            double Sy = y;

            //hexagono
            int n = 6;
            int i = 0;
            double angle = 2 * M_PI / n;

            for (int i = 0; i < n; i++) {
              double ax = Sx + R * cos(i * angle);
              double ay = Sy + R * sin(i * angle);
              double distancia = Distance(ay, ax, nodeY, nodeX);

              if (i == 0)
              {
                menorDistancia = distancia;
              }
              else if (menorDistancia > distancia)
              {
                menorDistancia = distancia;
              }


#if DEBUG > 0
              logger->println("[Radio] ponto ideal " + String(i) + ": " + String(ax) + "," + String(ay) + " distancia: " + String(distancia));
#endif // DEBUG

            }

#if DEBUG > 0
            logger->println("[Radio] ponto menor distancia: " + String(menorDistancia));
#endif // DEBUG

            bpsSleepMessage *msg_sleep = new bpsSleepMessage();
            msg_sleep->msg = frame;
            msg_sleep->index = contador[id];
            msg_sleep->millis = millis();


            //Recebeu diretamente do sorvedouro
            if (idSource == 0) {
              msg_sleep->sleep = menorDistancia / R;
            } else {
              msg_sleep->sleep = (menorDistancia / 20) * R;
            }


#if DEBUG > 0
            logger->println("[Radio] sleep: " + String(msg_sleep->sleep));
#endif // DEBUG

            return msg_sleep;

          }

        }
      }
    } else {

    }
  } else if (xbee->getResponse().isError()) {
  } else {
  }
}


void Radio::SetXandY(double x, double y) {
  if (x > 0 && y > 0)
  {
    this->nodeX = x;
    this->nodeY = y;
  }
}



