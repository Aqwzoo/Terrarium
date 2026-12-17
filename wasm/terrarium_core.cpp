// Terrarium C++20 WebAssembly-Ready Core Engine (zero external dependencies)
// Optional compile to WASM:
//   emcc wasm/terrarium_core.cpp -O3 -std=c++20 -s WASM=1 \
//     -s EXPORTED_FUNCTIONS='["_tr_shannon_entropy","_tr_fnv1a64","_tr_detect_format","_tr_scan_flags","_tr_trigram_similarity"]' \
//     -o wasm/terrarium_core.wasm
// Native self-test:
//   g++ -std=c++20 -O2 wasm/terrarium_core.cpp -o terrarium_test && ./terrarium_test

#include <algorithm>
#include <array>
#include <cctype>
#include <cmath>
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <string_view>

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define TR_EXPORT EMSCRIPTEN_KEEPALIVE extern "C"
#else
#define TR_EXPORT extern "C"
#endif

namespace terrarium {

constexpr uint32_t FLAG_API_KEY = 1u << 0;
constexpr uint32_t FLAG_PRIVATE_PEM = 1u << 1;
constexpr uint32_t FLAG_SEED_HINT = 1u << 2;
constexpr uint32_t FLAG_HEALTH_TERM = 1u << 3;

static bool contains_ci(std::string_view hay, std::string_view needle) {
    if (needle.empty() || needle.size() > hay.size()) return false;
    auto it = std::search(
        hay.begin(), hay.end(), needle.begin(), needle.end(),
        [](unsigned char a, unsigned char b) {
            return std::tolower(a) == std::tolower(b);
        }
    );
    return it != hay.end();
}

static uint32_t hash_trigram(unsigned char a, unsigned char b, unsigned char c) {
    return (static_cast<uint32_t>(std::tolower(a)) << 16) |
           (static_cast<uint32_t>(std::tolower(b)) << 8) |
           static_cast<uint32_t>(std::tolower(c));
}

} // namespace terrarium

TR_EXPORT double tr_shannon_entropy(const uint8_t* data, size_t len) {
    if (!data || len == 0) return 0.0;
    std::array<uint32_t, 256> freq{};
    for (size_t i = 0; i < len; ++i) freq[data[i]]++;
    double h = 0.0;
    const double inv = 1.0 / static_cast<double>(len);
    for (uint32_t count : freq) {
        if (!count) continue;
        const double p = static_cast<double>(count) * inv;
        h -= p * std::log2(p);
    }
    return h;
}

TR_EXPORT uint64_t tr_fnv1a64(const uint8_t* data, size_t len) {
    uint64_t h = 14695981039346656037ULL;
    if (!data) return h;
    for (size_t i = 0; i < len; ++i) {
        h ^= data[i];
        h *= 1099511628211ULL;
    }
    return h;
}

TR_EXPORT const char* tr_detect_format(const uint8_t* d, size_t len) {
    if (!d || len < 4) return "Plaintext / Unknown";
    if (d[0] == 0x89 && d[1] == 0x50 && d[2] == 0x4E && d[3] == 0x47) return "PNG Image";
    if (d[0] == 0xFF && d[1] == 0xD8 && d[2] == 0xFF) return "JPEG Image";
    if (d[0] == 0x47 && d[1] == 0x49 && d[2] == 0x46) return "GIF Image";
    if (d[0] == 0x25 && d[1] == 0x50 && d[2] == 0x44 && d[3] == 0x46) return "PDF Document";
    if (d[0] == 0x50 && d[1] == 0x4B && d[2] == 0x03 && d[3] == 0x04) return "ZIP / Office Container";
    if (len >= 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F' && d[8] == 'W' && d[9] == 'A') return "WAV Audio";
    if (d[0] == 0x7F && d[1] == 'E' && d[2] == 'L' && d[3] == 'F') return "ELF Executable";
    return "Plaintext / Unknown";
}

TR_EXPORT uint32_t tr_scan_flags(const char* text, size_t len) {
    if (!text || len == 0) return 0;
    const std::string_view sv(text, len);
    uint32_t flags = 0;

    if (sv.find("sk-") != std::string_view::npos ||
        sv.find("AIza") != std::string_view::npos ||
        sv.find("ghp_") != std::string_view::npos ||
        sv.find("AKIA") != std::string_view::npos) {
        flags |= terrarium::FLAG_API_KEY;
    }
    if (sv.find("PRIVATE KEY-----") != std::string_view::npos) {
        flags |= terrarium::FLAG_PRIVATE_PEM;
    }
    if (terrarium::contains_ci(sv, "seed phrase") ||
        terrarium::contains_ci(sv, "recovery phrase") ||
        terrarium::contains_ci(sv, "mnemonic")) {
        flags |= terrarium::FLAG_SEED_HINT;
    }
    if (terrarium::contains_ci(sv, "diagnosis") ||
        terrarium::contains_ci(sv, "prescription") ||
        terrarium::contains_ci(sv, "biopsy") ||
        terrarium::contains_ci(sv, "hospitalized")) {
        flags |= terrarium::FLAG_HEALTH_TERM;
    }
    return flags;
}

TR_EXPORT double tr_trigram_similarity(const char* a, size_t alen, const char* b, size_t blen) {
    if (!a || !b || alen < 3 || blen < 3) return 0.0;
    constexpr size_t BUCKETS = 1024; // compact Bloom-style trigram bitset
    std::array<uint8_t, BUCKETS> ba{};
    std::array<uint8_t, BUCKETS> bb{};
    for (size_t i = 0; i + 2 < alen; ++i) {
        ba[terrarium::hash_trigram(a[i], a[i + 1], a[i + 2]) % BUCKETS] = 1;
    }
    for (size_t i = 0; i + 2 < blen; ++i) {
        bb[terrarium::hash_trigram(b[i], b[i + 1], b[i + 2]) % BUCKETS] = 1;
    }
    size_t hits = 0, ca = 0, cb = 0;
    for (size_t i = 0; i < BUCKETS; ++i) {
        ca += ba[i];
        cb += bb[i];
        if (ba[i] && bb[i]) ++hits;
    }
    if (ca == 0 || cb == 0) return 0.0;
    return static_cast<double>(hits) / std::sqrt(static_cast<double>(ca) * static_cast<double>(cb));
}

#ifndef __EMSCRIPTEN__
#include <iostream>
int main() {
    const std::string_view sample = "Terrarium SHA-256 local-first knowledge vault";
    const double ent = tr_shannon_entropy(reinterpret_cast<const uint8_t*>(sample.data()), sample.size());
    const uint64_t h = tr_fnv1a64(reinterpret_cast<const uint8_t*>(sample.data()), sample.size());
    const double sim = tr_trigram_similarity("local knowledge vault", 21, sample.data(), sample.size());
    const uint8_t png[4] = {0x89, 0x50, 0x4E, 0x47};
    std::cout << "Entropy: " << ent << " b/B\n"
              << "FNV-1a64: " << std::hex << h << std::dec << "\n"
              << "Magic: " << tr_detect_format(png, 4) << "\n"
              << "Trigram sim: " << sim << "\n";
    return 0;
}
#endif
