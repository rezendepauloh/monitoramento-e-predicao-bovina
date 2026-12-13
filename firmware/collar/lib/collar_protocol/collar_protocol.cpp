#include "collar_protocol.h"

#include <stdio.h>
#include <string.h>

namespace collar {

namespace {

// Formata inteiro em ponto fixo com `decimals` casas (ex.: scale=100000 -> 5 casas)
bool appendFixed(char* out, size_t outSize, size_t& pos, int32_t value, int32_t scale, uint8_t decimals) {
    bool negative = value < 0;
    uint32_t absVal = negative
        ? static_cast<uint32_t>(-(value + 1)) + 1U
        : static_cast<uint32_t>(value);

    uint32_t intPart = absVal / static_cast<uint32_t>(scale);
    uint32_t fracPart = absVal % static_cast<uint32_t>(scale);

    int written = 0;
    if (decimals == 5) {
        written = snprintf(
            out + pos, outSize - pos, "%s%lu.%05lu",
            negative ? "-" : "",
            static_cast<unsigned long>(intPart),
            static_cast<unsigned long>(fracPart)
        );
    } else {
        written = snprintf(
            out + pos, outSize - pos, "%s%lu.%02lu",
            negative ? "-" : "",
            static_cast<unsigned long>(intPart),
            static_cast<unsigned long>(fracPart)
        );
    }

    if (written < 0 || static_cast<size_t>(written) >= (outSize - pos)) {
        return false;
    }
    pos += static_cast<size_t>(written);
    return true;
}

bool appendChar(char* out, size_t outSize, size_t& pos, char c) {
    if (pos + 1 >= outSize) {
        return false;
    }
    out[pos++] = c;
    out[pos] = '\0';
    return true;
}

int hexVal(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    if (c >= 'A' && c <= 'F') return 10 + (c - 'A');
    if (c >= 'a' && c <= 'f') return 10 + (c - 'a');
    return -1;
}

} // namespace

uint8_t computeXorChecksum(const char* data, size_t len) {
    uint8_t cs = 0;
    for (size_t i = 0; i < len; ++i) {
        cs ^= static_cast<uint8_t>(data[i]);
    }
    return cs;
}

bool verifyLineChecksum(const char* line) {
    if (!line) return false;

    const char* star = strrchr(line, '*');
    if (!star || star == line) return false;

    int hi = hexVal(star[1]);
    int lo = hexVal(star[2]);
    if (hi < 0 || lo < 0) return false;

    // Apos os 2 digitos hex, apenas fim de string ou \r / \n sao permitidos
    char tail = star[3];
    if (tail != '\0' && tail != '\r' && tail != '\n') return false;

    uint8_t expected = static_cast<uint8_t>((hi << 4) | lo);
    uint8_t actual = computeXorChecksum(line, static_cast<size_t>(star - line));
    return actual == expected;
}

size_t formatSampleCsv(const CollarSample& s, char* out, size_t outSize) {
    if (!out || outSize < 16) return 0;

    const char* id = (s.collar_id != nullptr) ? s.collar_id : "Unknown";
    size_t pos = 0;

    // Prefixo + metadados + data/hora UTC ISO-8601
    int n = snprintf(
        out + pos, outSize - pos,
        "$BOV2,%lu,%lu,%s,%04u-%02u-%02u,%02u:%02u:%02u,",
        static_cast<unsigned long>(s.seq),
        static_cast<unsigned long>(s.uptime_ms),
        id,
        static_cast<unsigned int>(s.year),
        static_cast<unsigned int>(s.month),
        static_cast<unsigned int>(s.day),
        static_cast<unsigned int>(s.hour),
        static_cast<unsigned int>(s.minute),
        static_cast<unsigned int>(s.second)
    );
    if (n < 0 || static_cast<size_t>(n) >= (outSize - pos)) return 0;
    pos += static_cast<size_t>(n);

    // Latitude (5 casas), Longitude (5 casas), Altitude (2 casas), Velocidade (2 casas), HDOP (2 casas)
    if (!appendFixed(out, outSize, pos, s.lat_e5, 100000L, 5)) return 0;
    if (!appendChar(out, outSize, pos, ',')) return 0;
    if (!appendFixed(out, outSize, pos, s.lon_e5, 100000L, 5)) return 0;
    if (!appendChar(out, outSize, pos, ',')) return 0;
    if (!appendFixed(out, outSize, pos, s.alt_cm, 100L, 2)) return 0;
    if (!appendChar(out, outSize, pos, ',')) return 0;
    if (!appendFixed(out, outSize, pos, s.speed_cms, 100L, 2)) return 0;
    if (!appendChar(out, outSize, pos, ',')) return 0;
    if (!appendFixed(out, outSize, pos, static_cast<int32_t>(s.hdop_e2), 100L, 2)) return 0;

    // Satelites + IMU (acel, magn, gyro) + LDR + flags
    n = snprintf(
        out + pos, outSize - pos,
        ",%u,%d,%d,%d,%d,%d,%d,%d,%d,%d,%u,%u",
        static_cast<unsigned int>(s.sats),
        static_cast<int>(s.ax), static_cast<int>(s.ay), static_cast<int>(s.az),
        static_cast<int>(s.mx), static_cast<int>(s.my), static_cast<int>(s.mz),
        static_cast<int>(s.gx), static_cast<int>(s.gy), static_cast<int>(s.gz),
        static_cast<unsigned int>(s.ldr),
        static_cast<unsigned int>(s.flags)
    );
    if (n < 0 || static_cast<size_t>(n) >= (outSize - pos)) return 0;
    pos += static_cast<size_t>(n);

    // Checksum XOR (*XX)
    uint8_t cs = computeXorChecksum(out, pos);
    n = snprintf(out + pos, outSize - pos, "*%02X", static_cast<unsigned int>(cs));
    if (n < 0 || static_cast<size_t>(n) >= (outSize - pos)) return 0;
    pos += static_cast<size_t>(n);

    return pos;
}

} // namespace collar
