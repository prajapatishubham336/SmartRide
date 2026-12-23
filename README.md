# 🚗 SmartRide

<p align="center">
  <h3>Share Your Route. Connect Your Ride. Travel Smarter.</h3>
  <p>A Modern Route-Based Ride Sharing Platform</p>
</p>

<p align="center">
  <a href="https://github.com/prajapatishubham336/SmartRide">
    <img src="https://img.shields.io/badge/SmartRide-Ride%20Sharing-blue?style=for-the-badge&logo=car&logoColor=white" alt="SmartRide"/>
  </a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/Next.js-Frontend-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js"/>
  <img src="https://img.shields.io/badge/Flutter-Mobile-02569B?style=for-the-badge&logo=flutter&logoColor=white" alt="Flutter"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-Frontend-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Redis-Caching-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis"/>
  <img src="https://img.shields.io/badge/Docker-Containerized-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Razorpay-Payments-0C2451?style=flat-square&logo=razorpay&logoColor=white" alt="Razorpay"/>
</p>

---
## 📸 Application Screenshots

### 🏠 Home Page

<p align="center">
  <img src="./image/README/home.png" alt="SmartRide Home Page" width="100%">
</p>

### 👤 Passenger Dashboard

<p align="center">
  <img src="./image/README/passenger-dashboard.png" alt="Passenger Dashboard" width="100%">
</p>

### 🚗 Rider Dashboard

<p align="center">
  <img src="./image/README/rider-dashboard.png" alt="Rider Dashboard" width="100%">
</p>

### 🛡️ Admin Dashboard

<p align="center">
  <img src="./image/README/admin-dashboard.png" alt="Admin Dashboard" width="100%">
</p>


## 📌 Overview

SmartRide is a full-stack ride-sharing platform designed to connect passengers with vehicle owners through a route-based ride discovery and booking system.

Unlike conventional ride-booking applications, SmartRide follows a **Route-First Ride Sharing Model**. Riders publish their daily travel routes, and passengers can discover rides that match their pickup and drop-off locations along those routes.

The platform is being developed with a focus on accessibility, convenience, scalability, and efficient transportation.

### 💡 Core Concept

- 🚘 Riders publish their daily travel routes.
- 📍 Passengers search for rides between their desired locations.
- 🛣️ The platform aims to match passengers with rides travelling along compatible routes.
- 💰 Fares are designed around travel distance.
- 🤝 Passengers and riders connect through a booking workflow.

---

## ✨ Key Features

### 👤 Passenger Module

- Passenger registration and authentication.
- Search for available rides.
- Select pickup and drop-off locations.
- View ride and vehicle information.
- Manage ride bookings.
- View booking history.
- Wallet and payment functionality.
- Manage passenger profile.

### 🚗 Rider Module

- Rider registration and authentication.
- Register and manage vehicles.
- Publish daily and scheduled rides.
- Specify origin, destination, and route information.
- Manage passenger booking requests.
- Accept or reject ride requests.
- Start and complete rides.
- View ride history and earnings.
- Manage rider profile and documents.

### 🛡️ Admin Module

- Administrative dashboard.
- Passenger and rider management.
- Ride and booking management.
- Payment and commission management.
- Document verification interface.
- Complaints and support management.
- Reports and platform settings.

### ⚙️ Platform Features

- OTP-based authentication.
- JWT-based protected API access.
- Role-based access for passengers, riders, and administrators.
- Multiple vehicle categories: Bike, Auto, and Four-Wheeler.
- Distance-based fare calculation.
- Route-based ride discovery as a core product capability.
- Razorpay payment integration (test environment).
- PostgreSQL database with PostGIS support.
- Redis integration.
- Database migrations using Alembic.
- Docker-based application environment.

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Web Frontend | Next.js, React, TypeScript |
| Mobile Application | Flutter, Dart |
| Database | PostgreSQL, PostGIS |
| Caching | Redis |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT, OTP |
| Payment Gateway | Razorpay |
| Containerization | Docker, Docker Compose |
| Maps | Google Maps integration |

---

## 🏗️ System Architecture

```text
                    SMART RIDE PLATFORM
                            |
              +-------------+-------------+
              |                           |
        Web Application             Mobile Application
            Next.js                      Flutter
              |                           |
              +-------------+-------------+
                            |
                         FastAPI
                        REST APIs
                            |
          +-----------------+-----------------+
          |                 |                 |
       Auth API          Ride API         Booking API
          |                 |                 |
       User API         Vehicle API       Payment API
          |                 |                 |
          +-----------------+-----------------+
                            |
                    PostgreSQL + PostGIS
                            |
                          Redis
                            |
                    External Services
                   Razorpay / Google Maps
```

---

## 📂 Project Structure

```text
SmartRide/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── migrations/
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── app/
│   │   ├── admin/
│   │   ├── passenger/
│   │   ├── rider/
│   │   ├── login/
│   │   └── signup/
│   │
│   ├── public/
│   ├── package.json
│   ├── next.config.ts
│   └── Dockerfile
│
├── mobile/
│   ├── lib/
│   ├── test/
│   └── pubspec.yaml
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.12+
- Node.js 24+
- Flutter SDK
- Docker Desktop
- Git

### 1. Clone Repository

```bash
git clone https://github.com/prajapatishubham336/SmartRide.git

cd SmartRide
```

### 2. Environment Configuration

Create your environment file.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Configure the required database, JWT, Redis, Google Maps, and payment gateway environment variables.

⚠️ Never commit your actual `.env` file or private credentials.

### 3. Start Using Docker

```bash
docker compose config --quiet

docker compose build

docker compose up -d
```

Check running containers:

```bash
docker compose ps
```

### 4. Access the Application

| Service | URL |
|---|---|
| Web Application | http://localhost:3001 |
| Backend API | http://localhost:8001 |
| Swagger Documentation | http://localhost:8001/docs |
| API Health Check | http://localhost:8001/api/v1/health |

### 5. Run Mobile Application

```bash
cd mobile

flutter pub get

flutter analyze

flutter test

flutter run
```

---

## 🧪 Testing

### Backend

```bash
cd backend

pytest
```

### Frontend

```bash
cd frontend

npm install

npx tsc --noEmit

npm run build
```

### Mobile

```bash
cd mobile

flutter analyze

flutter test
```

---

## 🗺️ Development Roadmap

- [x] FastAPI backend foundation.
- [x] Modular backend architecture.
- [x] Passenger and rider authentication foundation.
- [x] Vehicle registration API.
- [x] Ride creation API.
- [x] Booking API foundation.
- [x] Next.js frontend foundation.
- [x] Passenger, rider, and admin interfaces.
- [x] Docker configuration and container builds.
- [ ] Complete route-based ride matching validation.
- [ ] Complete frontend-backend integration.
- [ ] Complete passenger and rider end-to-end workflows.
- [ ] Complete Flutter mobile integration.
- [ ] Google Maps route integration.
- [ ] Complete payment workflow testing.
- [ ] Production deployment and security hardening.

---

## 🔒 Security

SmartRide follows security-conscious development practices:

- Environment-based configuration.
- JWT-based authentication.
- Protected API endpoints.
- Role-based access control.
- Secure payment credential configuration.
- Separation of development and production settings.

**Security Note:** Never upload API keys, passwords, access tokens, database credentials, or private configuration files to GitHub.

---

## 🎯 Project Vision

SmartRide aims to make everyday transportation smarter by connecting people travelling in similar directions.

The goal is to create a convenient ride-sharing ecosystem where vehicle owners can share their existing journeys and passengers can discover suitable rides along those routes.

**Share the Route. Save the Journey. Travel Smarter.**

---

## 👨‍💻 Author

**Shubham Prajapati**

AI/ML Engineer | Machine Learning | Generative AI

- GitHub: [@prajapatishubham336](https://github.com/prajapatishubham336)
- Project Repository: [SmartRide](https://github.com/prajapatishubham336/SmartRide)

---

## 📄 License

This project is currently under active development. License details will be added separately.

---

<p align="center">
  ⭐ If you find this project interesting, consider giving it a star!
</p>

<p align="center">
  <b>SmartRide — Making Everyday Journeys Smarter. 🚗</b>
</p>