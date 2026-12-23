#pragma once

#include "ISensor.h"

class SmokeSensor : public ISensor {
public:
    void init() override;
    float read() override;
};
