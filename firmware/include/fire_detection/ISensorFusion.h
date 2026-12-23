#pragma once

#include "ISensor.h"

class ISensorFusion : public ISensor {
public:
    ~ISensorFusion() override = default;

    virtual bool isFireDetected() = 0;
};