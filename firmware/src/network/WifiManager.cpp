#include <Arduino.h>
#include <WiFi.h>

#include "network/WifiManager.h"

#ifndef WIFI_SSID
#define WIFI_SSID ""
#endif

#ifndef WIFI_PASSWORD
#define WIFI_PASSWORD ""
#endif

namespace {

constexpr char wifiSsid[] = WIFI_SSID;
constexpr char wifiPassword[] = WIFI_PASSWORD;
constexpr unsigned long reconnectIntervalMs = 10000;

bool hasWifiCredentials() {
    return wifiSsid[0] != '\0' && wifiPassword[0] != '\0';
}

}  // namespace

void WifiManager::init() {
    if (!hasWifiCredentials()) {
        Serial.println("Wi-Fi credentials are not configured.");
        return;
    }

    credentialsConfigured = true;
    WiFi.mode(WIFI_STA);
    connect();
}

void WifiManager::update() {
    if (!credentialsConfigured) {
        return;
    }

    const bool isConnected = WiFi.status() == WL_CONNECTED;
    if (isConnected && !wasConnected) {
        Serial.print("Wi-Fi connected. IP address: ");
        Serial.println(WiFi.localIP());
    } else if (!isConnected && wasConnected) {
        Serial.println("Wi-Fi connection lost.");
    }
    wasConnected = isConnected;

    if (!isConnected && millis() - lastConnectionAttempt >= reconnectIntervalMs) {
        connect();
    }
}

void WifiManager::connect() {
    Serial.println("Connecting to Wi-Fi...");
    WiFi.begin(wifiSsid, wifiPassword);
    lastConnectionAttempt = millis();
}
