# Smart Grid Socket with Wireless Control and Monitoring System

An IoT-based smart socket system that lets small factories and shops **control, monitor, and protect** their electrical equipment from a mobile app, with built-in occupancy alerts and fire-safety responses.

> A research project presented to the Department of Computer Engineering, Bestlink College of the Philippines, in partial fulfillment of the requirements for the degree of Bachelor of Science in Computer Engineering (SY 2026–2027).

---

## Table of Contents

- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [Who It's For](#who-its-for)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Hardware Components](#hardware-components)
- [Mobile App Screens](#mobile-app-screens)
- [Specifications and Limitations](#specifications-and-limitations)
- [Security and Authentication (Proposed)](#security-and-authentication-proposed)
- [Estimated Cost](#estimated-cost)
- [Development Approach](#development-approach)
- [Testing](#testing)
- [Project Team](#project-team)
- [Status](#status)

---

## The Problem

Electrical equipment that stays on when it isn't needed wastes energy, raises operating costs, and can overheat. In the Philippines, electrical issues are the most commonly reported cause of fires according to Bureau of Fire Protection (BFP) data cited in the study, and overloaded outlets and loose connections are among the leading contributors.

Our reference client, **Gheranz Garment** (San Jose del Monte, Bulacan), faces these issues every day:

- Motors and equipment are left plugged in or running when nobody is using them.
- Only **two circuit breakers** protect the whole shop (one for lighting, one for fans and machines), so individual equipment can't be controlled or isolated.
- There is **no way to see** how much each machine consumes.
- There is no continuous monitoring for heat, smoke, or fire, and no formal preventive-maintenance system.
- The monthly electricity bill is about ₱6,000–₱7,000, so wasted energy matters.

Ordinary electric meters measure total consumption for billing. They don't show what individual appliances are doing, and they don't protect anything.

## The Solution

A single enclosure with **three independently controlled smart sockets**, driven by an **ESP32** microcontroller. It combines in one platform:

1. Wireless on/off control of each socket
2. Real-time electrical monitoring per socket
3. Occupancy-based alerts (equipment on, nobody around)
4. Fire and gas detection with automatic power cutoff

Existing smart plugs usually cover only part of this. This project aims to integrate control, monitoring, occupancy alerts, abnormal-power detection, and fire-safety response in one system built for small-scale manufacturing environments.

## Who It's For

- Garment manufacturing businesses (sewing machines, electric motors, fans, lighting)
- Small commercial establishments with similar equipment
- Owners and operators who want to cut wasted electricity and reduce fire risk

## Key Features

### Control

- Switch each of the 3 sockets ON/OFF from the mobile app (Android and iOS)
- Manual two-way switches on the unit as a backup that works without the app
- Each socket has its own relay, contactor, and circuit breaker

### Electrical Monitoring

- Per-socket **voltage (V), current (A), power (W), and energy (kWh)** using PZEM-004T modules
- Detection of abnormal or increasing power consumption, with warnings
- Automatic disconnection under predefined critical conditions

### Occupancy Alerts

- A millimeter-wave radar sensor detects whether anyone is in the monitored area
- If equipment is powered but nobody is detected, the user is notified (interval configurable in the app)
- If the user doesn't respond after the maximum number of retries, **all sockets are turned off automatically**

### Fire and Safety

- Temperature sensor (fixed **57 °C** threshold), smoke sensor, and flame sensor
- MQ-7 sensor for **carbon monoxide**, with configurable concentration and exposure-time thresholds
- On a fire condition the system **cuts socket power, sounds a local alarm, and alerts the app**
- If the internet is down, alerts are placed in a pending queue and sent once the connection returns
- Exhaust fan and flame-retardant material protect the enclosure itself

### On-Site Display

- A TFT LCD shows readings directly on the unit

## How It Works

```
 Sensors (occupancy, temperature, smoke, flame, CO, PZEM-004T)
                         │
                         ▼
                 ┌───────────────┐        Relays ──► Contactors ──► 3 Smart Sockets
                 │     ESP32     │───────►  (switching and protection)
                 └───────┬───────┘
                         │  MQTT
                         ▼
                 ┌───────────────┐
                 │  MQTT Broker  │
                 └───────┬───────┘
                         ▼
                 ┌───────────────┐       ┌────────────┐
                 │ Node.js Server│◄─────►│  Database  │
                 └───────┬───────┘       └────────────┘
                         │
                         ▼
                 React Native Mobile App
```

**Main operating logic**

1. The ESP32 continuously reads occupancy, temperature, smoke, and electrical data.
2. **Fire check first:** if a fire condition is detected, it immediately cuts socket power, triggers the local alarm, and sends an alert to the app (queued if offline).
3. If there is no fire, it checks occupancy against socket status and notifies the user if equipment is on in an empty area.
4. The user can respond from the app by switching sockets on or off.
5. If the user doesn't respond, it re-notifies up to a set retry limit, then turns all sockets off.

The fire-safety response runs on the ESP32 itself and does **not** depend on the internet. The internet is only needed to notify the app.

## Tech Stack

| Layer           | Technology                                                           |
| --------------- | -------------------------------------------------------------------- |
| Microcontroller | ESP32 (Wi-Fi, firmware built with PlatformIO)                        |
| Messaging       | MQTT                                                                 |
| Backend         | Node.js                                                              |
| Mobile app      | React Native (Android and iOS)                                       |
| Data storage    | Database Management System (readings, events, socket states, alerts) |
| Development     | Visual Studio Code, PlatformIO IDE                                   |

### Backend real-time connections

The backend runs Socket.IO on the same HTTP server and port as the Express API
(`http://localhost:3000` by default). Set `CLIENT_ORIGIN` in the backend
environment to the frontend's origin when it differs from
`http://localhost:5173`. The server instance is exported from
`backend/src/configs/socket.ts` for use by backend modules.

The MQTT client connects to the broker URL in `MQTT_BROKER_URL` (for the
included Docker Compose broker, use `mqtt://localhost:1883`). These transport
settings are listed in `backend/.env.example`; the backend loads
`.env.development` by default. The client is exported from
`backend/src/configs/mqtt.ts` and subscribes to the device electric, sensor,
info, and event topics. Topic payload handling and forwarding to Socket.IO are
not implemented yet.

Socket.IO connections require a Better Auth session. Clients can request
`device:join`; the server verifies the account's device pairing before granting
room membership.

For inserting raw socket telemetry and querying raw or bucketed readings, see
the [socket readings guide](./docs/socket-readings.md).

### Device registration and pairing

Firmware registers a device with `POST /api/devices/register`, sending its MAC
address and `Authorization: Bearer <DEVICE_REGISTRATION_SECRET>`. The backend
creates the device and its three sockets, then returns stable device/socket IDs.
Repeated registration using the same MAC returns those existing IDs.

When the physical pairing button is pressed, firmware calls
`POST /api/devices/request-pairing-code` with the same authorization header and
its MAC address. The backend returns an 8-character code valid for 10 minutes;
firmware displays it for the user. Pressing the button again invalidates the
previous code. A signed-in user pairs through `POST /api/devices/pair` with
`{ "pairCode": "..." }`. Configure `DEVICE_REGISTRATION_SECRET` in the backend
environment and firmware. This shared secret is intended for the prototype;
use TLS and unique device credentials for production.

## Hardware Components

| Component                                              | Purpose                                           |
| ------------------------------------------------------ | ------------------------------------------------- |
| ESP32                                                  | Main controller, sensor processing, communication |
| PZEM-004T (x6 listed in BOM)                           | Voltage, current, power, energy measurement       |
| Relay modules + contactors                             | Low-power control signal switching the AC load    |
| Miniature circuit breakers (MCB)                       | Overload and short-circuit protection per socket  |
| 220 V AC sockets (x3)                                  | Equipment connection points                       |
| Millimeter-wave radar sensor                           | Occupancy detection                               |
| Temperature, smoke, flame, MQ-7 (CO) sensors           | Fire and gas detection                            |
| Two-way switches                                       | Manual control                                    |
| TFT LCD                                                | On-site readings                                  |
| Switch-mode power supply (12 V DC for contactor coils) | Low-voltage power                                 |
| Exhaust fan and flame-retardant material               | Enclosure cooling and protection                  |
| Wi-Fi router                                           | Network connectivity                              |

## Mobile App Screens

| Screen                             | What it shows                                                       |
| ---------------------------------- | ------------------------------------------------------------------- |
| **Login**                          | Operator authentication and gateway connection status               |
| **Home dashboard**                 | Overall system status, active socket count, total power consumption |
| **Room monitoring**                | Per-room occupancy, temperature, smoke status, socket assignments   |
| **System monitoring**              | Electrical box status, box temperature, uptime                      |
| **Alerts and notifications**       | Warnings, connection logs, occupancy alerts                         |
| **Room detail and socket control** | Sensor readings for one room and ON/OFF toggles                     |

## Specifications and Limitations

**Supported load:** equipment rated **5 W to 2.5 kW** and **0.02 A to 11.4 A** (sewing machines, electric fans, lights, desk lamps).

**Limitations**

- Monitors and controls **only** equipment plugged into its three sockets. It cannot control the facility's main electrical supply.
- Measures electrical parameters and calculates energy (kWh) but does **not** calculate electricity bills or costs.
- Equipment above 2.5 kW or 11.4 A is outside the operating range.
- Without internet, app monitoring and control are unavailable. Connected equipment stays powered, and local safety functions (alarm, TFT LCD display, manual switches) keep working.

## Security and Authentication (Proposed)

The original study describes a login screen for operator authentication but does not specify the authentication method. The following is a **recommended design**, not part of the documented scope:

- The app talks only to the Node.js server over HTTPS/WSS. It never connects directly to the broker or the ESP32.
- Email/password login (optionally Google sign-in) through a managed auth service, with short-lived tokens stored in secure device storage.
- Role-based access (for example admin, operator, viewer), with a server-side audit log of socket commands.
- Per-device MQTT credentials, TLS (port 8883), and broker topic ACLs so each unit can only access its own topics.
- Commands include timestamps and IDs to prevent replay, and local fire-shutdown latches cannot be overridden remotely.

## Estimated Cost

Estimated materials cost: **₱10,824.30** (see Table 3.1 of the study for the itemized breakdown).

## Development Approach

The system is built using a **Spiral SDLC** model in five iterations:

1. Core hardware and switching (ESP32, relays, manual socket operation, basic app connection)
2. Power telemetry (voltage, current, power, energy)
3. Environmental sensing (occupancy, temperature, smoke, fire)
4. Automated safety logic (cutoffs, local alarm, alerts under simulated hazards)
5. Full integration, end-to-end testing, and optimization

## Testing

Each hardware component (ESP32, relays, contactors, MCBs, sockets, PZEM-004T, sensors, LCD, exhaust fan, flame-retardant material) and software component (firmware, app, backend, MQTT, database) is tested individually and as an integrated system, with Pass/Fail criteria. Electrical readings are compared against reference measurements. The system is evaluated for **functionality and usability**.

## Project Team

- Botona, Shane Vincent L.
- Duran, John Mark V.
- Omanita, Kenth Jairrus M.
- Roxas, Matthew A.
- Señeres, Romeo Jr. C.
- Solaver, Mark Ranjay L.

**Adviser:** Engr. Gil Delas Alas
**Institution:** Bestlink College of the Philippines, Department of Computer Engineering
**Reference client:** Gheranz Garment, San Jose del Monte, Bulacan

## Status

Academic research prototype (2026). Setup instructions, firmware and app source code, and wiring files can be added to this repository as they are published.
