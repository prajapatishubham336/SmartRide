class ApiConfig {
  // Android emulator: 10.0.2.2 points to the host computer.
  // Physical phone: replace with your computer's LAN IP, e.g. 192.168.1.5.
  // Production: use your deployed HTTPS API URL.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8000/api/v1',
  );
}
