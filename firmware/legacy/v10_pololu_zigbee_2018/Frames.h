// Frames.h
#ifndef _FRAMES_h
#define _FRAMES_h

//------------------------------------------------------------------------------
// Definição da mensagem de reconfiguração
//------------------------------------------------------------------------------
typedef struct BPS_SLEEP_MESSAGE {
  String msg;
  //Sleep
  double sleep;
  //index
  int index;
  unsigned long millis;
} bpsSleepMessage;
#endif
