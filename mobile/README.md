# SmartRide Mobile (Flutter)

This is a Flutter mobile client starter integrated with the existing SmartRide FastAPI endpoints found in the supplied project archive.

## Included
- Material 3 responsive mobile UI
- Passenger and rider OTP login
- JWT storage using `shared_preferences`
- Authenticated passenger ride search
- Passenger booking list
- Rider's own ride list
- Loading, empty and API error states
- Configurable API base URL

## Requirements
- Flutter SDK (stable)
- Android Studio / Android SDK or Xcode for iOS
- SmartRide FastAPI backend running

## Configure API URL

Android emulator (default):
```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1
```

Physical Android phone on the same Wi-Fi:
```bash
flutter run --dart-define=API_BASE_URL=http://YOUR_COMPUTER_LAN_IP:8000/api/v1
```

iOS simulator:
```bash
flutter run --dart-define=API_BASE_URL=http://127.0.0.1:8000/api/v1
```

For a real phone, the backend must be reachable from that phone. `localhost` on a phone means the phone itself, not your PC. Configure FastAPI CORS and firewall as required. Use HTTPS for production.

## Run
```bash
flutter pub get
flutter analyze
flutter test
flutter run
```

## Important integration notes
- The backend OTP request endpoint only allows an existing active account.
- In development mode the OTP is printed in the backend terminal; SMS delivery is not configured in production.
- The selected role is a UI hint only. The app trusts the role returned by the backend after OTP verification.
- Account creation/signup is not implemented because the supplied backend API router does not expose a confirmed public registration endpoint.
- Rider ride creation, vehicle registration, booking creation/payment, maps/live tracking, push notifications, document upload, and admin screens are not included in this first mobile integration because their complete request/response contracts and workflows require additional verification.
- This project has not been built or tested on an Android/iOS device in this environment. Run the commands above locally and fix any SDK/platform-specific issues before release.
