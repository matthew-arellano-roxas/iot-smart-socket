#pragma once

#include "ISensor.h"

class FlameSensor : public ISensor {
public:
    void init() override;
    float read() override;
};
