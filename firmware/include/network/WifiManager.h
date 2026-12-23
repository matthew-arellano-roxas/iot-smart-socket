#pragma once

class WifiManager {
public:
    void init();
    void update();

private:
    void connect();

    unsigned long lastConnectionAttempt = 0;
    bool credentialsConfigured = false;
    bool wasConnected = false;
};
