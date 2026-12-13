# Firmware dos Colares (`firmware/`)

Código embarcado para os colares de monitoramento bovino baseados em **Arduino Fio** (ATmega328P @ 8 MHz, 3.3V), **SparkFun Venus GPS**, **Pololu MiniIMU-9 v3** (`LSM303` + `L3G`) e **SparkFun OpenLog** (Capítulo 4 da dissertação).

## Estrutura

```text
firmware/
├── collar/                       # Firmware refatorado (PlatformIO) pronto para novos experimentos
│   ├── platformio.ini            # Ambientes por colar (colar01..colar08) + testes nativos
│   ├── include/config.h          # Pinagem, baud rates, intervalo e flags de compilação
│   ├── lib/collar_protocol/      # Serialização CSV atômica ($BOV2) em ponto fixo + checksum XOR
│   ├── src/main.cpp              # Loop não-bloqueante, WDT 8s, timeout I2C e zero String dinâmica
│   └── test/test_protocol.cpp    # Testes unitários C++11 da camada de protocolo
└── legacy/                       # Firmwares históricos preservados para referência dos dados antigos
    ├── v7_lagm_2016/             # Protocolo clássico $LAGM + NMEA bruto (experimentos 2015–2017)
    └── v10_pololu_zigbee_2018/   # Versão com TinyGPS++ e camada de rádio XBee/ZigBee (2018)
```

## Pinagem (Arduino Fio)

| Módulo | Pinos no Arduino Fio | Interface |
| :--- | :--- | :--- |
| SparkFun Venus GPS | `D9` (RX), `D8` (TX) | `SoftwareSerial` @ 9600 bps |
| SparkFun OpenLog (SD) | `D10` (RX), `D11` (TX) | `SoftwareSerial` @ 9600 bps |
| Pololu MiniIMU-9 v3 (`LSM303` + `L3G`) | `A4` (SDA), `A5` (SCL) | I2C (`Wire`) |
| Sensor LDR (opcional) | `A0` | Analógico (`0..1023`) |
| LED de status (heartbeat) | `D13` (`LED_BUILTIN`) | Digital (`OUTPUT`) |
| XBee / Debug Serial | `D0` (RX), `D1` (TX) | `Serial` hardware @ 9600 bps |

## Principais melhorias do firmware refatorado (`firmware/collar/`)

Em comparação aos firmwares legados (`v7` e `v10`):
- **Zero fragmentação de RAM:** eliminada a classe `String` do Arduino em favor de buffer estático (`char[200]`) e inteiros em ponto fixo (evita o bug de `%f` no AVR e travamentos após horas no pasto).
- **Loop 100% não-bloqueante:** removido o `delay()` de ~1s que fazia o buffer de 64 bytes do `SoftwareSerial` do GPS estourar; o parser `TinyGPSPlus` consome bytes continuamente a cada ciclo.
- **Resiliência em campo:** Watchdog Timer (`WDTO_8S`) ativo e timeout explícito de I2C (`100 ms`) no `LSM303` e `L3G`, evitando que um mau contato por impacto trave o colar inteiro.
- **Protocolo atômico `$BOV2` com integridade:** 1 linha CSV completa por amostra + bitmask `flags` (status de GPS/IMU/LDR) + checksum XOR estilo NMEA (`*XX`), permitindo ao `pipelines/preprocessing` descartar linhas corrompidas na gravação do SD com segurança.
- **Configuração por colar sem editar código:** escolha do colar e cor diretamente pelo ambiente do PlatformIO (`colar01`..`colar08`).

### Formato da linha `$BOV2`

```text
#BOV2,seq,uptime_ms,collar_id,utc_date,utc_time,lat,lon,alt_m,speed_mps,hdop,sats,ax,ay,az,mx,my,mz,gx,gy,gz,ldr,flags
$BOV2,42,123456,Colar04,2026-12-13,15:30:05,-20.44352,-54.64781,532.40,1.25,1.40,9,-1024,512,16384,120,-45,310,15,-22,4,789,31*11
```

| Bit (`flags`) | Significado |
| :---: | :--- |
| `1` (`1 << 0`) | Fix de localização GPS válido |
| `2` (`1 << 1`) | Data e hora UTC válidas |
| `4` (`1 << 2`) | Leitura `LSM303` (acelerômetro/magnetômetro) sem timeout |
| `8` (`1 << 3`) | Leitura `L3G` (giroscópio) sem timeout |
| `16` (`1 << 4`) | Leitura de LDR habilitada |

## Como compilar e testar

Com o [PlatformIO CLI](https://platformio.org/):

```bash
cd firmware/collar

# Compilar para o Colar01 (Azul) ou qualquer outro (colar01..colar08)
pio run -e colar01

# Fazer upload para a placa conectada
pio run -e colar02 -t upload
```

Para rodar os testes unitários do protocolo no computador (sem precisar de hardware nem PlatformIO):

```bash
g++ -std=c++11 -Wall -Wextra -Werror \
  -Ifirmware/collar/lib/collar_protocol \
  firmware/collar/lib/collar_protocol/collar_protocol.cpp \
  firmware/collar/test/test_protocol.cpp \
  -o /tmp/test_collar_protocol && /tmp/test_collar_protocol
```
