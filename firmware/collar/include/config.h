#ifndef COLLAR_CONFIG_H
#define COLLAR_CONFIG_H

#include <stdint.h>

#define COLLAR_FW_VERSION "1.8.0"

// -----------------------------------------------------------------------------
// Identificacao do colar (sobrescreva via build_flags no platformio.ini)
// Tabela 3 da dissertacao:
//   1 = Azul, 2 = Verde, 3 = Amarelo, 4 = Roxo,
//   5 = Marrom, 6 = Laranja, 7 = Branco, 8 = VerdeFolha
// -----------------------------------------------------------------------------
#ifndef COLLAR_ID
#define COLLAR_ID "Colar01"
#endif

#ifndef COLLAR_COLOR
#define COLLAR_COLOR "Azul"
#endif

// -----------------------------------------------------------------------------
// Pinagem do Arduino Fio (compativel com o hardware dos experimentos Embrapa)
// -----------------------------------------------------------------------------
#define PIN_GPS_RX      9
#define PIN_GPS_TX      8
#define PIN_OPENLOG_RX  10
#define PIN_OPENLOG_TX  11
#define PIN_LDR         A0
#define PIN_STATUS_LED  LED_BUILTIN

// -----------------------------------------------------------------------------
// Taxas seriais e temporizacao
// -----------------------------------------------------------------------------
constexpr uint32_t SERIAL_DEBUG_BAUD = 9600UL;
constexpr uint32_t GPS_BAUD          = 9600UL;
constexpr uint32_t OPENLOG_BAUD      = 9600UL;

// Intervalo entre amostras gravadas no cartao SD (padrao: 1000 ms = 1 Hz)
#ifndef SAMPLE_INTERVAL_MS
#define SAMPLE_INTERVAL_MS 1000UL
#endif

// Timeout do barramento I2C para evitar travamentos por vibracao/mau contato
constexpr uint16_t I2C_TIMEOUT_MS = 100U;

// Periodo do LED de status (heartbeat nao-bloqueante)
constexpr uint16_t HEARTBEAT_OK_MS    = 1000U;
constexpr uint16_t HEARTBEAT_NOFIX_MS = 250U;
constexpr uint16_t HEARTBEAT_PULSE_MS = 40U;

// -----------------------------------------------------------------------------
// Flags de compilacao opcionais
// -----------------------------------------------------------------------------
#ifndef ENABLE_SERIAL_DEBUG
#define ENABLE_SERIAL_DEBUG 0
#endif

#ifndef ENABLE_LDR
#define ENABLE_LDR 1
#endif

#endif // COLLAR_CONFIG_H
