# SmartRide Product Blueprint

## Product goal
SmartRide is an India-first ride-sharing platform with passenger, rider/vehicle-owner and administrator experiences.

## Core trip workflow
1. Rider registers/signs in and adds an eligible vehicle.
2. Rider publishes a daily trip with origin, destination, departure details and route information.
3. Passenger enters pickup and drop locations and searches available trips.
4. The platform should return trips where both passenger locations can be served on or along the rider's published route.
5. Passenger selects a trip and creates a booking.
6. Rider manages requests and trip status.
7. Payment, wallet and trip history reflect the confirmed backend state.

## Vehicle categories
- `bike` — Bike
- `auto` — Auto
- `four_wheeler` — 4 wheelers

## User experiences
- Passenger: search, booking, trip history, wallet, profile and support.
- Rider: vehicle management, trip posting, requests, active trip, earnings, documents, profile and support.
- Admin: user/rider management, document verification, ride/booking oversight, payments, complaints, SOS, offers, reports and settings.

## Platform expectations
- Mobile-first responsive web experience.
- Flutter mobile client as a separate native application.
- OTP authentication; additional Google/email login only when fully configured.
- English and Hindi localization.
- Maps and distance-aware fare calculation.
- Role-based access control and secure payment handling.

## Definition of done
A feature is complete only when its UI, API, authorization, persistence, error states and tests work together.
Demo buttons, hardcoded sample data and local-only state do not count as completed integrations.
