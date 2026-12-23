#include <Arduino.h>

#include "socket_control/RelayController.h"

RelayController::RelayController(int pin) {
    relayPin = pin;
}

void RelayController::init() {
    pinMode(relayPin, OUTPUT);
    digitalWrite(relayPin, LOW);
}

void RelayController::turnOn() {
    digitalWrite(relayPin, HIGH);
}

void RelayController::turnOff() {
    digitalWrite(relayPin, LOW);
}
