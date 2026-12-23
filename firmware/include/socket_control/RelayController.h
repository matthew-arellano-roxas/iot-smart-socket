#pragma once

class RelayController {
private:
    int relayPin;

public:
    RelayController(int pin);
    void init();
    void turnOn();
    void turnOff();
};
