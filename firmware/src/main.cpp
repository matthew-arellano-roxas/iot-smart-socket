#include <Arduino.h>

#include "network/WifiManager.h"

namespace {
WifiManager wifiManager;
}

void setup() {
    Serial.begin(115200);
    wifiManager.init();
}

void loop() {
    wifiManager.update();
}
