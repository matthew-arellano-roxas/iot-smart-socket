#pragma once

#include "ISensor.h"

class TemperatureSensor : public ISensor {
public:
    void init() override;
    float read() override;
};
