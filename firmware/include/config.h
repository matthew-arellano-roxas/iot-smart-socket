#pragma once
#include <Arduino.h>

namespace Config {
    namespace Pins {
        constexpr uint8_t RELAY_MAIN = 26;
        constexpr uint8_t SENSOR_SDA = 21;
        constexpr uint8_t SENSOR_SCL = 22;
    }

    namespace Network {
        constexpr uint16_t MQTT_PORT = 1883;
        constexpr uint32_t WIFI_TIMEOUT_MS = 10000;
        constexpr const char* MQTT_BROKER = "192.168.1.50";
    }

    namespace Timing {
        constexpr uint32_t SENSOR_READ_INTERVAL_MS = 1000;
    }
}
