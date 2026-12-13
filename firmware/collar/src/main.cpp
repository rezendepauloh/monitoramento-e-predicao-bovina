#include <Arduino.h>
#include <Wire.h>
#include <SoftwareSerial.h>
#include <avr/wdt.h>

#include <TinyGPS++.h>
#include <LSM303.h>
#include <L3G.h>

#include "config.h"
#include "collar_protocol.h"

// -----------------------------------------------------------------------------
// Instancias globais de hardware (alocacao estatica, zero heap dinamico)
// -----------------------------------------------------------------------------
namespace {

SoftwareSerial gpsSerial(PIN_GPS_RX, PIN_GPS_TX);
SoftwareSerial openLog(PIN_OPENLOG_RX, PIN_OPENLOG_TX);

TinyGPSPlus gps;
LSM303 compass;
L3G gyro;

bool g_compassReady = false;
bool g_gyroReady = false;

uint32_t g_sampleSeq = 0;
uint32_t g_lastSampleMs = 0;
uint32_t g_lastHeartbeatMs = 0;
bool g_ledOn = false;

// Buffer estatico para montagem atomica da linha CSV (~160 bytes tipicos)
char g_lineBuf[200];

void initImu() {
    Wire.begin();

    g_compassReady = compass.init();
    if (g_compassReady) {
        compass.enableDefault();
        compass.setTimeout(I2C_TIMEOUT_MS);
    }

    g_gyroReady = gyro.init();
    if (g_gyroReady) {
        gyro.enableDefault();
        gyro.setTimeout(I2C_TIMEOUT_MS);
    }
}

void pollGps() {
    // Mantem gpsSerial sempre como leitor ativo no SoftwareSerial (openLog e apenas TX)
    while (gpsSerial.available() > 0) {
        gps.encode(static_cast<char>(gpsSerial.read()));
    }
}

void updateHeartbeat(uint32_t now, bool hasFix) {
    uint16_t period = hasFix ? HEARTBEAT_OK_MS : HEARTBEAT_NOFIX_MS;
    if (!g_ledOn && (now - g_lastHeartbeatMs >= period)) {
        g_ledOn = true;
        g_lastHeartbeatMs = now;
        digitalWrite(PIN_STATUS_LED, HIGH);
    } else if (g_ledOn && (now - g_lastHeartbeatMs >= HEARTBEAT_PULSE_MS)) {
        g_ledOn = false;
        digitalWrite(PIN_STATUS_LED, LOW);
    }
}

void collectAndLogSample(uint32_t now) {
    collar::CollarSample s = {};
    s.seq = ++g_sampleSeq;
    s.uptime_ms = now;
    s.collar_id = COLLAR_ID;

    // 1. GPS (usa valores ja decodificados continuamente por pollGps)
    if (gps.location.isValid()) {
        s.flags |= collar::FLAG_GPS_FIX;
        s.lat_e5 = static_cast<int32_t>(gps.location.lat() * 100000.0);
        s.lon_e5 = static_cast<int32_t>(gps.location.lng() * 100000.0);
    }
    if (gps.altitude.isValid()) {
        s.alt_cm = static_cast<int32_t>(gps.altitude.meters() * 100.0);
    }
    if (gps.speed.isValid()) {
        s.speed_cms = static_cast<int32_t>(gps.speed.mps() * 100.0);
    }
    if (gps.hdop.isValid()) {
        s.hdop_e2 = static_cast<uint16_t>(gps.hdop.value());
    }
    if (gps.satellites.isValid()) {
        s.sats = static_cast<uint8_t>(gps.satellites.value());
    }
    if (gps.date.isValid() && gps.time.isValid()) {
        s.flags |= collar::FLAG_GPS_DATETIME;
        s.year   = gps.date.year();
        s.month  = gps.date.month();
        s.day    = gps.date.day();
        s.hour   = gps.time.hour();
        s.minute = gps.time.minute();
        s.second = gps.time.second();
    }

    // 2. Acelerometro + Magnetometro (LSM303) com protecao de timeout I2C
    if (g_compassReady) {
        compass.read();
        if (!compass.timeoutOccurred()) {
            s.flags |= collar::FLAG_ACCEL_OK;
            s.ax = compass.a.x;
            s.ay = compass.a.y;
            s.az = compass.a.z;
            s.mx = compass.m.x;
            s.my = compass.m.y;
            s.mz = compass.m.z;
        }
    }

    // 3. Giroscopio (L3G) com protecao de timeout I2C
    if (g_gyroReady) {
        gyro.read();
        if (!gyro.timeoutOccurred()) {
            s.flags |= collar::FLAG_GYRO_OK;
            s.gx = gyro.g.x;
            s.gy = gyro.g.y;
            s.gz = gyro.g.z;
        }
    }

    // 4. Sensor de luminosidade (LDR)
#if ENABLE_LDR
    s.flags |= collar::FLAG_LDR_ENABLED;
    s.ldr = static_cast<uint16_t>(analogRead(PIN_LDR));
#endif

    // 5. Serializacao atomica com checksum XOR (*XX) e escrita no OpenLog
    size_t len = collar::formatSampleCsv(s, g_lineBuf, sizeof(g_lineBuf));
    if (len > 0) {
        openLog.println(g_lineBuf);
#if ENABLE_SERIAL_DEBUG
        Serial.println(g_lineBuf);
#endif
    }
}

} // namespace

void setup() {
    // Desabilita WDT no boot caso tenha ocorrido reset por watchdog
    wdt_disable();

    pinMode(PIN_STATUS_LED, OUTPUT);
    digitalWrite(PIN_STATUS_LED, LOW);

#if ENABLE_LDR
    pinMode(PIN_LDR, INPUT);
#endif

#if ENABLE_SERIAL_DEBUG
    Serial.begin(SERIAL_DEBUG_BAUD);
#endif

    openLog.begin(OPENLOG_BAUD);
    gpsSerial.begin(GPS_BAUD);
    gpsSerial.listen(); // Garante que apenas o GPS ocupe a interrupcao de RX

    initImu();

    // Aguarda estabilizacao inicial do OpenLog e grava cabecalho de sessao
    delay(250);
    openLog.print(F("#META,collar="));
    openLog.print(F(COLLAR_ID));
    openLog.print(F(",color="));
    openLog.print(F(COLLAR_COLOR));
    openLog.print(F(",interval_ms="));
    openLog.println(SAMPLE_INTERVAL_MS);
    openLog.println(collar::CSV_HEADER);

#if ENABLE_SERIAL_DEBUG
    Serial.println(collar::CSV_HEADER);
#endif

    g_lastSampleMs = millis();
    g_lastHeartbeatMs = g_lastSampleMs;

    // Watchdog de 8 segundos: reinicia automaticamente se houver travamento em campo
    wdt_enable(WDTO_8S);
}

void loop() {
    wdt_reset();

    // Alimenta continuamente o parser NMEA (sem delays bloqueantes!)
    pollGps();

    uint32_t now = millis();
    updateHeartbeat(now, gps.location.isValid());

    if (now - g_lastSampleMs >= SAMPLE_INTERVAL_MS) {
        g_lastSampleMs = now;
        collectAndLogSample(now);
    }
}
