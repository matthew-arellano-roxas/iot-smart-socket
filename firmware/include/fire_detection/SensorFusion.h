#pragma once

#include "ISensorFusion.h"

class SensorFusion : public ISensorFusion {
public:
    void init() override;
    float read() override;
    bool isFireDetected() override;
};
