#ifndef COLLAR_PROTOCOL_H
#define COLLAR_PROTOCOL_H

#include <stddef.h>
#include <stdint.h>

namespace collar {

// Bitmask de diagnostico gravado em cada linha CSV (coluna `flags`)
enum StatusFlags : uint8_t {
    FLAG_NONE         = 0,
    FLAG_GPS_FIX      = 1 << 0, // Localizacao GPS valida e atualizada
    FLAG_GPS_DATETIME = 1 << 1, // Data e hora UTC validas
    FLAG_ACCEL_OK     = 1 << 2, // Leitura LSM303 (acelerometro/magnetometro) sem timeout
    FLAG_GYRO_OK      = 1 << 3, // Leitura L3G (giroscopio) sem timeout
    FLAG_LDR_ENABLED  = 1 << 4  // Leitura analogica do LDR presente
};

// Amostra atomica usando inteiros de ponto fixo para evitar `%f` / `String` no AVR.
struct CollarSample {
    uint32_t seq;
    uint32_t uptime_ms;
    const char* collar_id;

    // UTC (zeros quando FLAG_GPS_DATETIME nao estiver ativo)
    uint16_t year;
    uint8_t month;
    uint8_t day;
    uint8_t hour;
    uint8_t minute;
    uint8_t second;

    // GPS em ponto fixo (evita dependencia de float printf no ATmega328P)
    int32_t lat_e5;     // graus * 100000 (ex.: -20.44352 -> -2044352)
    int32_t lon_e5;     // graus * 100000
    int32_t alt_cm;     // altitude em centimetros (m * 100)
    int32_t speed_cms;  // velocidade em cm/s (m/s * 100)
    uint16_t hdop_e2;   // HDOP * 100 (formato nativo do TinyGPSPlus)
    uint8_t sats;

    // IMU 9-DOF bruto (Pololu MiniIMU-9 v3: LSM303 + L3G)
    int16_t ax;
    int16_t ay;
    int16_t az;
    int16_t mx;
    int16_t my;
    int16_t mz;
    int16_t gx;
    int16_t gy;
    int16_t gz;

    // Luminosidade (ADC 0..1023)
    uint16_t ldr;

    // Bitmask StatusFlags
    uint8_t flags;
};

// Cabecalho CSV gravado na inicializacao do colar
constexpr const char* CSV_HEADER =
    "#BOV2,seq,uptime_ms,collar_id,utc_date,utc_time,lat,lon,alt_m,speed_mps,"
    "hdop,sats,ax,ay,az,mx,my,mz,gx,gy,gz,ldr,flags";

// Calcula checksum XOR de 8 bits (estilo NMEA) sobre os `len` bytes de `data`.
uint8_t computeXorChecksum(const char* data, size_t len);

// Verifica uma linha no formato `<payload>*XX` (com ou sem \r\n no final).
bool verifyLineChecksum(const char* line);

// Formata `sample` em uma unica linha CSV com sufixo `*XX` (sem `\n`).
// Retorna o numero de caracteres escritos (excluindo '\0'), ou 0 se o buffer for insuficiente.
size_t formatSampleCsv(const CollarSample& sample, char* out, size_t outSize);

} // namespace collar

#endif // COLLAR_PROTOCOL_H
