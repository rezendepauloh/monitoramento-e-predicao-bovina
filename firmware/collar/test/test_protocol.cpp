#include "collar_protocol.h"

#include <assert.h>
#include <stdio.h>
#include <string.h>

using namespace collar;

static void testValidFullSample() {
    CollarSample s = {};
    s.seq = 42;
    s.uptime_ms = 123456;
    s.collar_id = "Colar04";
    s.year = 2026;
    s.month = 12;
    s.day = 13;
    s.hour = 15;
    s.minute = 30;
    s.second = 5;
    s.lat_e5 = -2044352;  // -20.44352 (Campo Grande - MS)
    s.lon_e5 = -5464781;  // -54.64781
    s.alt_cm = 53240;     // 532.40 m
    s.speed_cms = 125;    // 1.25 m/s
    s.hdop_e2 = 140;      // 1.40
    s.sats = 9;
    s.ax = -1024;
    s.ay = 512;
    s.az = 16384;
    s.mx = 120;
    s.my = -45;
    s.mz = 310;
    s.gx = 15;
    s.gy = -22;
    s.gz = 4;
    s.ldr = 789;
    s.flags = FLAG_GPS_FIX | FLAG_GPS_DATETIME | FLAG_ACCEL_OK | FLAG_GYRO_OK | FLAG_LDR_ENABLED;

    char buf[200];
    size_t len = formatSampleCsv(s, buf, sizeof(buf));
    assert(len > 0);
    assert(verifyLineChecksum(buf));

    const char* expectedPrefix =
        "$BOV2,42,123456,Colar04,2026-12-13,15:30:05,-20.44352,-54.64781,"
        "532.40,1.25,1.40,9,-1024,512,16384,120,-45,310,15,-22,4,789,31*";
    assert(strncmp(buf, expectedPrefix, strlen(expectedPrefix)) == 0);
    printf("[PASS] testValidFullSample: %s\n", buf);
}

static void testNoGpsFixAndNegativeZeroLat() {
    CollarSample s = {};
    s.seq = 1;
    s.uptime_ms = 500;
    s.collar_id = "Colar01";
    s.lat_e5 = -5; // -0.00005 (testa sinal negativo quando parte inteira == 0)
    s.lon_e5 = 0;
    s.alt_cm = -150; // -1.50 m
    s.flags = FLAG_ACCEL_OK;

    char buf[200];
    size_t len = formatSampleCsv(s, buf, sizeof(buf));
    assert(len > 0);
    assert(verifyLineChecksum(buf));
    assert(strstr(buf, ",-0.00005,0.00000,-1.50,0.00,0.00,0,") != nullptr);
    printf("[PASS] testNoGpsFixAndNegativeZeroLat: %s\n", buf);
}

static void testCorruptedLineDetection() {
    CollarSample s = {};
    s.seq = 7;
    s.collar_id = "Colar02";

    char buf[200];
    size_t len = formatSampleCsv(s, buf, sizeof(buf));
    assert(len > 0);
    assert(verifyLineChecksum(buf));

    // Simula corrupcao de 1 byte no cartao SD
    buf[8] = (buf[8] == 'X') ? 'Y' : 'X';
    assert(!verifyLineChecksum(buf));

    // Buffer pequeno demais deve falhar com seguranca (retornar 0)
    char tiny[20];
    assert(formatSampleCsv(s, tiny, sizeof(tiny)) == 0);
    printf("[PASS] testCorruptedLineDetection\n");
}

int main() {
    testValidFullSample();
    testNoGpsFixAndNegativeZeroLat();
    testCorruptedLineDetection();
    printf("All collar protocol tests passed!\n");
    return 0;
}
