# 🚗 IoT Vehicle Tracking & Theft Prevention System

A simulation-based IoT solution for real-time vehicle monitoring, GPS tracking, geofencing, theft detection, and dashboard visualization.

---

## 📑 Navigation

* [📌 Overview](#-overview)
* [🎯 Problem Statement](#-problem-statement)
* [✨ Features](#-features)
* [🏗 System Architecture](#-system-architecture)
* [🛠 Technology Stack](#-technology-stack)
* [📂 Project Structure](#-project-structure)
* [⚙ Installation](#-installation)
* [▶ Running the Project](#-running-the-project)
* [📊 Dashboard Preview](#-dashboard-preview)
* [📍 Sample Vehicle Data](#-sample-vehicle-data)
* [🚨 Geofence & Theft Detection](#-geofence--theft-detection)
* [🌍 Industry Applications](#-industry-applications)
* [📚 Learning Outcomes](#-learning-outcomes)
* [🚀 Future Enhancements](#-future-enhancements)
* [👩‍💻 Author](#-author)

---

# 📌 Overview

The **IoT Vehicle Tracking & Theft Prevention System** is designed to monitor vehicle movement, detect suspicious activity, generate theft alerts, and visualize vehicle status through a modern dashboard.

The project simulates real-world vehicle telematics systems used in fleet management, logistics, school transportation, and smart mobility solutions.

---

# 🎯 Problem Statement

Vehicle theft and unauthorized vehicle usage are major concerns worldwide.

This project aims to:

* Monitor vehicle movement
* Track GPS location
* Detect geofence violations
* Generate theft alerts
* Visualize vehicle information in real time

---

# ✨ Features

### 🚗 Vehicle Monitoring

* Real-Time Vehicle Tracking
* Vehicle Status Monitoring
* Speed Monitoring
* Battery Monitoring
* Fuel Monitoring
* Signal Strength Monitoring

### 🔒 Security Features

* Geofence Monitoring
* Theft Detection Logic
* Vehicle Status Alerts
* Alert Management Dashboard

### 📊 Dashboard Features

* Fleet Monitoring
* Vehicle Information Panel
* Speed Visualization
* Security Alerts
* Responsive Modern UI

### 🛰 Simulation Features

* GPS Simulation
* Dynamic Vehicle Data Generation
* Flask API Integration
* Vehicle Route Simulation

---

# 🏗 System Architecture

```text
GPS Simulator
      │
      ▼
vehicle_data.json
      │
      ▼
Flask API Server
      │
      ▼
React Dashboard
      │
      ▼
Monitoring & Alerts
```

---

# 🛠 Technology Stack

### Backend

* Python
* Flask
* Flask-CORS

### Frontend

* React
* TypeScript
* Tailwind CSS
* Vite

### IoT Concepts

* GPS Tracking
* Vehicle Telematics
* Geofencing
* Theft Detection
* Fleet Monitoring

---

# 📂 Project Structure

```text
IoT-Vehicle-Tracking-Theft-Prevention-System/
│
├── gps_simulator.py
├── vehicle_api.py
├── geofence_detector.py
├── vehicle_data.json
│
├── dashboard/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── screenshots/
│
├── docs/
│
├── README.md
│
└── requirements.txt
```

---

# ⚙ Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/IoT-Vehicle-Tracking-Theft-Prevention-System.git
```

```bash
cd IoT-Vehicle-Tracking-Theft-Prevention-System
```

### Install Python Dependencies

```bash
py -m pip install flask flask-cors
```

### Install Frontend Dependencies

```bash
cd dashboard
npm install
```

---

# ▶ Running the Project

### Terminal 1 – GPS Simulator

```bash
py gps_simulator.py
```

### Terminal 2 – Flask API

```bash
py vehicle_api.py
```

### Terminal 3 – Dashboard

```bash
cd dashboard
npm run dev
```

Open:

```text
http://localhost:8080
```

---

# 📊 Dashboard Preview

The dashboard displays:

* Vehicle Status
* Speed Monitoring
* Battery Level
* Fuel Level
* Signal Strength
* Security Alerts
* Vehicle Information
* Fleet Monitoring

---

# 📍 Sample Vehicle Data

```json
{
  "id": "VH-027",
  "plate": "KA-03 BN 1208",
  "model": "Mahindra XUV700",
  "status": "moving",
  "speed": 75,
  "battery": 82,
  "fuel": 67,
  "signal": 91,
  "lat": 19.2813,
  "lng": 73.0483
}
```

---

# 🚨 Geofence & Theft Detection

The project continuously monitors vehicle coordinates.

If the vehicle moves outside the predefined safe zone:

* Theft Alert Generated
* Alert Logged
* Vehicle Status Updated
* Dashboard Notification Triggered

Example:

```text
🚨 THEFT ALERT
Vehicle moved outside safe zone.
```

---

# 🌍 Industry Applications

* Fleet Management Systems
* Logistics & Delivery Tracking
* School Bus Monitoring
* Smart Transportation
* Vehicle Security Systems
* Connected Vehicle Platforms

---

# 📚 Learning Outcomes

This project helped in understanding:

* IoT System Design
* GPS Simulation
* Vehicle Tracking Concepts
* Flask API Development
* Dashboard Integration
* Geofencing Logic
* Real-Time Monitoring Systems

---

# 🚀 Future Enhancements

* ESP32 Integration
* NEO-6M GPS Module
* MQTT Communication
* Firebase Integration
* Node-RED Dashboard
* Cloud Deployment
* SMS Alerts
* WhatsApp Notifications
* Mobile Application

---

# 👩‍💻 Author

**Prarthana Panikar**

B.Tech CSE 

Passionate about IoT, AI, Full Stack Development, Data Engineering, and Smart Systems.

⭐ If you found this project interesting, consider giving it a Star!
