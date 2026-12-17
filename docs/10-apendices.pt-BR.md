🌐 **Idioma / Language:** [English](10-apendices.md) | **Português (PT-BR)**

[← Referências](09-referencias.md) | [Sumário](README.md)

---

# Apêndices

## Apêndice A — Algoritmo desenvolvido para o microcontrolador

> *Nota:* Os firmwares originais completos e a versão refatorada para PlatformIO (`$BOV2`) também estão disponíveis diretamente em [`../firmware/`](../firmware/README.md).



```cpp
APÊNDICE A – Algoritmo desenvolvido para
o microcontrolador
A seguir será apresentado o código da versão 1 utilizado pelo microcontrolador
Arduino desenvolvido para as placas de circuitos transmitirem os resultados dos colares,
a fim de dar continuidade com o experimento.

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Bibliotecas globais necessarias


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


# include < SoftwareSerial .h >


# include < Wire .h >


# include < JeeLib .h > // Configuracao de interrupcao para controle
da espera antes do inicio da coleta


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Bibliotecas do Pololu


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// # ifdef pololu


# include < LSM303 .h >


# include < L3G .h >


// # endif


ISR ( WDT_vect ) { Sleepy :: watchdogEvent () ; }


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Variaveis globais


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// GPS


SoftwareSerial gpsSerial (9 , 8) ; // RX , TX ( TX not used )


const int sentenceSize = 512;


char sentence [ sentenceSize ];


int i = 0;


unsigned long time ;


// OPENLOG


SoftwareSerial openLog (10 , 11) ;


String vetor ;

// Pololu : ACELEROMETRO / MAGNETOMETRO


LSM303 compass ;


char report [80];


// Pololu : GIROSCOPIO


L3G gyro ;


// CONFIGURACAO INICIAL


// Cor do colar --> 1 = azul | 2 = Verde | 3 = Amarelo | 4 = Roxo
| 5 = Marrom | 6 = Laranja | 7 = Branco | 8 = VerdeFolha


String colar = " Colar07 " ;


String cor = " Branco " ;


int inicioColeta = 1; // Tempo em standby antes do inicio da
coleta ( em minutos )


int qtdColeta = 10; // Quantidade de coletas antes de entrar em
standby ( em segundos )


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Setup - Inicializacao do Software


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void setup () {


inicializaSerial () ;


// Serial . println ( F (" Setup ") ) ;


for ( int i = 0; i < qtdColeta ; ++ i ) {


vetor = " --- Inicio - - -\ n " ;


vetor += " i \ $LAGM , " + colar + " ," + cor + " ," ;

//

Estrutura do vetor = \ $LAGM , idAnimal , Cor , AX , AY , AZ , MX , MY ,
MZ , GX , GY , GZ

readAcel () ;


readMagn () ;


readGiro () ;


// Serial . println ( vetor ) ;


openLog . println ( vetor ) ;


readGPS () ;


delay (75) ;


}

Wire . endTransmission () ;


}


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Thread Principal do Software


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void loop () {


" \ $LAGM , " + colar + " ," + cor + " ," ; // Estrutura do vetor = \


$LAGM , idAnimal , Cor , AX , AY , AZ , MX , MY , MZ , GX , GY , GZ

readAcel () ;


readMagn () ;


readGiro () ;


// Serial . println ( vetor ) ;


openLog . println ( vetor ) ;


readGPS () ;


// Serial . println ( F (" - - - Fim - - -") ) ;


delay (75) ;


}


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Leitura de GPS


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void readGPS () {


gpsSerial . listen () ;


// le ate ficar ocioso


i = 0;


for ( time = millis () ; ( millis () - time ) < 90; ) {


while ( gpsSerial . available () )


{


time = millis () ;


char ch = gpsSerial . read () ;


if ( i < sentenceSize -1)


{


sentence [ i ] = ch ;


i ++;


}

else


{
break ;


}


}


}


sentence [ i ] = ’ \\0 ’;


if ( i > 0) {


// Serial . println ( sentence ) ;


// Serial . println ( F (" - - - Fim - - -") ) ;


openLog . println ( sentence ) ;


openLog . println ( F ( " --- Fim ---" ) ) ;
}


}


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Pololu - Leitura do Acelerometro


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void readAcel () {


compass . read () ;


// Variaveis dos sensores


int ax = compass . a . x ;


int ay = compass . a . y ;


int az = compass . a . z ;


vetor += ( int ) ax + ( String ) " ," + ( int ) ay + ( String ) " ," + ( int )


az

+ ( String ) " ," ;

}


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Pololu - Leitura do Magnetometro


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void readMagn () {


// Variaveis dos sensores


int cx = compass . m . x ;


int cy = compass . m . y ;

int cz = compass . m . z ;


vetor += ( int ) cx + ( String ) " ," + ( int ) cy + ( String ) " ," + ( int )


cz + ( String ) " ," ;

}


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Pololu - Leitura do Giroscopio


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void readGiro () {


gyro . read () ;


// Variaveis dos sensores


int gx = gyro . g . x ;


int gy = gyro . g . y ;


int gz = gyro . g . z ;


vetor += ( int ) gx + ( String ) " ," + ( int ) gy + ( String ) " ," + ( int )


gz + ( String ) " , MGAL " ;

}


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


// Metodo de inicializacao


// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


void inicializaSerial () {


Serial . begin (9600) ;


// OPENLOG


openLog . begin (9600) ; // o openlog tambem a 9600 bps


// GPS


gpsSerial . begin (9600) ;


while (1) {
if ( gpsSerial . available () ) {


break ;


} else {
// Serial . println ( F (" Nao deu ") ) ;


}


}

// ACELEROMETRO / MAGNETOMETRO


Wire . begin () ;


compass . init () ;


compass . enableDefault () ;


// GIROSCOPIO


if (! gyro . init () )


{
while (1) ;


}


gyro . enableDefault () ;


}
```

## Apêndice B — Dados gerados pelo Apis



```csv
APÊNDICE B – Dados gerados pelo Apis

Esse apêndice realçará um trecho dos dados apresentados pelo Software de Anotações de Comportamento, Apis. É possível notar que sua estrutura é separada por ponto
e vírgulas e está dividida conforme a seguir: ID do Colar; Latitude do Aparelho Celular;
Longitude do Aparelho Celular; Tempo (do GPS); Data e Hora; Cor do Colar e Comportamento.

Colar 08; -20.44316559; -54.72276829;1508848331000;2017 -10 -24
09:32:11 GMT -03:00 -0300; VerdeFolha ; Andando ;


Colar 07; -20.44315832; -54.72279511;1508848339000;2017 -10 -24
09:32:19 GMT -03:00 -0300; Branco ; Em pe ( parado ) ;


Colar 06; -20.44315871; -54.72279338;1508848341000;2017 -10 -24
09:32:21 GMT -03:00 -0300; Laranja ; Em pe ( parado ) ;


Colar 05; -20.44315817; -54.72279469;1508848342000;2017 -10 -24
09:32:22 GMT -03:00 -0300; Marrom ; Em pe ( parado ) ;


Colar 04; -20.44315779; -54.7227958;1508848344000;2017 -10 -24
09:32:24 GMT -03:00 -0300; Roxo ; Em pe ( parado ) ;


Colar 03; -20.44315775; -54.72279594;1508848345000;2017 -10 -24
09:32:25 GMT -03:00 -0300; Amarelo ; Em pe ( parado ) ;


Colar 02; -20.44315771; -54.72279617;1508848346000;2017 -10 -24
09:32:26 GMT -03:00 -0300; Verde ; Em pe ( parado ) ;


Colar 01; -20.44315759; -54.72279651;1508848347000;2017 -10 -24
09:32:27 GMT -03:00 -0300; Azul ; Em pe ( parado ) ;


Colar 08; -20.4431522; -54.72283277;1508848469000;2017 -10 -24
09:34:29 GMT -03:00 -0300; VerdeFolha ; Andando ;


Colar 08; -20.44315152; -54.72283242;1508848472000;2017 -10 -24
09:34:32 GMT -03:00 -0300; VerdeFolha ; Em pe ( parado ) ;


Colar 07; -20.44349136; -54.72298489;1508848576000;2017 -10 -24
09:36:16 GMT -03:00 -0300; Branco ; Andando ;


Colar 07; -20.44349127; -54.72298483;1508848579000;2017 -10 -24
09:36:19 GMT -03:00 -0300; Branco ; Em pe ( parado ) ;


Colar 01; -20.44349117; -54.72298439;1508848597000;2017 -10 -24
09:36:37 GMT -03:00 -0300; Azul ; Em pe ( parado ) ;


Colar 02; -20.44349117; -54.72298439;1508848597000;2017 -10 -24
09:36:37 GMT -03:00 -0300; Verde ; Em pe ( parado ) ;


Colar 03; -20.44349117; -54.72298439;1508848597000;2017 -10 -24
09:36:37 GMT -03:00 -0300; Amarelo ; Em pe ( parado ) ;

Colar 04; -20.44349117; -54.72298439;1508848597000;2017 -10 -24
09:36:37
```

## Apêndice C — Exemplo dos dados gravados pelo microcontrolador



```text
APÊNDICE C – Exemplo dos dados gravados
pelo microcontrolador
Nesse espaço será mostrado os dados registrados pelos componentes no OpenLog
em um Cartão SD. É possível observar que existem duas strings - Inicio e Fim - que
separam blocos de informações uns dos outros, facilitando a separação para a posterior
classificação com os algoritmos de aprendizagem de máquina.


--- Inicio ---


\ $LAGM , Colar03 , Amarelo
,16646 ,6 ,16640 , -104 ,39 ,189 ,1601.00 ,1536.00 ,65.00 , MGAL


\ $GPGGA ,113118.000 ,0000.0000 , N ,00000.0000 , E ,0 ,00 ,0.0 ,0.0 , M ,0.0 , M
, ,0000*66


\ $GPGSA ,A ,1 , , , , , , , , , , , , ,0.0 ,0.0 ,0.0*30


\ $GPGSV
,1 ,1 ,04 ,07 ,00 ,000 ,40 ,23 ,00 ,000 ,43 ,30 ,00 ,000 ,11 ,03 ,00 ,000 ,10*79


\ $GPRMC ,113118.000 , V ,0000.0000 , N ,00000.0000 , E
,000.0 ,000.0 ,241017 , , , N *7 C


\ $GPVTG ,000.0 , T , ,M ,000.0 , N ,000.0 , K , N *02


--- Fim ---


--- Inicio ---


\ $LAGM , Colar03 , Amarelo
,16646 ,6 ,16640 , -105 ,38 ,188 ,1601.00 ,1536.00 ,65.00 , MGAL


\ $GPGGA ,113119.000 ,0000.0000 , N ,00000.0000 , E ,0 ,00 ,0.0 ,0.0 , M ,0.0 , M
, ,0000*67


\ $GPGSA ,A ,1 , , , , , , , , , , , , ,0.0 ,0.0 ,0.0*30


\ $GPGSV
,1 ,1 ,04 ,07 ,00 ,000 ,40 ,23 ,00 ,000 ,43 ,30 ,00 ,000 ,11 ,03 ,00 ,000 ,10*79


\ $GPRMC ,113119.000 , V ,0000.0000 , N ,00000.0000 , E
,000.0 ,000.0 ,241017 , , , N *7 D


\ $GPVTG ,000.0 , T , ,M ,000.0 , N ,000.0 , K , N *02


--- Fim ---


--- Inicio ---


\ $LAGM , Colar03 , Amarelo
,16646 ,6 ,0 , -103 ,41 ,189 ,1601.00 ,1536.00 ,0.00 , MGAL

\ $GPGGA ,113120.000 ,0000.0000 , N ,00000.0000 , E ,0 ,00 ,0.0 ,0.0 , M ,0.0 , M
, ,0000*6 D


\ $GPGSA ,A ,1 , , , , , , , , , , , , ,0.0 ,0.0 ,0.0*30


\ $GPGSV
,2 ,1 ,05 ,07 ,00 ,000 ,40 ,23 ,00 ,000 ,44 ,30 ,00 ,000 ,10 ,03 ,00 ,000 ,11*7 C


\ $GPGSV ,2 ,2 ,05 ,28 ,00 ,000 ,05*43


\ $GPRMC ,113120.000 , V ,0000.0000 , N ,00000.0000 , E
,000.0 ,000.0 ,241017 , , , N *77


\ $GPVTG ,000.0 , T , ,M ,000.0 , N ,000.0 , K , N *02


--- Fim ---


--- Inicio ---


\ $LAGM , Colar03 , Amarelo
,16646 ,6 ,0 , -103 ,42 ,186 ,1601.00 ,1536.00 ,0.00 , MGAL


\ $GPGGA ,113121.000 ,0000.0000 , N ,00000.0000 , E ,0 ,00 ,0.0 ,0.0 , M ,0.0 , M
, ,0000*6 C


\ $GPGSA ,A ,1 , , , , , , , , , , , , ,0.0 ,0.0 ,0.0*30


\ $GPGSV
,2 ,1 ,05 ,07 ,00 ,000 ,41 ,23 ,00 ,000 ,44 ,30 ,00 ,000 ,12 ,03 ,00 ,000 ,11*7 F


\ $GPGSV ,2 ,2 ,05 ,28 ,00 ,000 ,10*47


\ $GPRMC ,113121.000 , V ,0000.0000 , N ,00000.0000 , E
,000.0 ,000.0 ,241017 , , , N *76


\ $GPVTG ,000.0 , T , ,M ,000.0 , N ,000.0 , K , N *02


--- Fim ---


--- Inicio ---


\ $LAGM , Colar03 , Amarelo
,16646 ,6 ,0 , -103 ,43 ,188 ,1601.00 ,1536.00 ,0.00 , MGAL


\ $GPGGA ,113122.000 ,0000.0000 , N ,00000.0000 , E ,0 ,00 ,0.0 ,0.0 , M ,0.0 , M
, ,0000*6 F


\ $GPGSA ,A ,1 , , , , , , , , , , , , ,0.0 ,0.0 ,0.0*30


\ $GPGSV
,2 ,1 ,05 ,07 ,00 ,000 ,40 ,23 ,00 ,000 ,44 ,30 ,00 ,000 ,00 ,03 ,00 ,000 ,10*7 C


\ $GPGSV ,2 ,2 ,05 ,28 ,00 ,000 ,09*4 F


\ $GPRMC ,113122.000 , V ,0000.0000 , N ,00000.0000 , E
,000.0 ,000.0 ,241017 , , , N *75


\ $GPVTG ,000.0 , T , ,M ,000.0 , N ,000.0 , K , N *02


--- Fim ---
```

---

[← Referências](09-referencias.md) | [Sumário](README.md)
