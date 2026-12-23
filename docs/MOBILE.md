# Flutter Mobile Client

The separately supplied `smartride-mobile-complete.zip` is a starter Flutter client, not a finished native
release. It currently contains OTP login, token persistence, passenger ride search, passenger booking list
and a basic rider rides view.

## Requirements
- Flutter stable SDK
- Android Studio / Android SDK for Android
- Xcode on macOS for iOS builds

## Run
```bash
flutter pub get
flutter analyze
flutter test
flutter run
```

## API URL
Android emulator:
```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1
```
Physical phone:
```bash
flutter run --dart-define=API_BASE_URL=http://YOUR_PC_LAN_IP:8000/api/v1
```
iOS simulator:
```bash
flutter run --dart-define=API_BASE_URL=http://127.0.0.1:8000/api/v1
```

A phone cannot use its own `localhost` to reach the developer PC. The API must be reachable over the network.
Use HTTPS and production configuration for release builds.

## Not yet included/verified
Signup, vehicle registration, rider trip creation, full booking lifecycle, payments, Google Maps, live location,
push notifications, document upload/verification, admin mobile workflows and production release signing.
