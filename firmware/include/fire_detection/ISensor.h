#pragma once

class ISensor {
public:
    // Always include a virtual destructor in interfaces
    virtual ~ISensor() = default;
    // Pure virtual functions (= 0) enforce implementation
    virtual void init() = 0;
    virtual float read() = 0;
};
