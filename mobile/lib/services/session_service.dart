import 'package:shared_preferences/shared_preferences.dart';

class SessionService {
  static const _tokenKey = 'smartride_access_token';
  static const _roleKey = 'smartride_role';
  static const _nameKey = 'smartride_name';
  static const _phoneKey = 'smartride_phone';

  static Future<void> save({
    required String token,
    required String role,
    String name = '',
    String phone = '',
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
    await prefs.setString(_roleKey, role);
    await prefs.setString(_nameKey, name);
    await prefs.setString(_phoneKey, phone);
  }

  static Future<String?> token() async =>
      (await SharedPreferences.getInstance()).getString(_tokenKey);

  static Future<String> role() async =>
      (await SharedPreferences.getInstance()).getString(_roleKey) ?? 'passenger';

  static Future<String> name() async =>
      (await SharedPreferences.getInstance()).getString(_nameKey) ?? '';

  static Future<String> phone() async =>
      (await SharedPreferences.getInstance()).getString(_phoneKey) ?? '';

  static Future<bool> isLoggedIn() async => (await token())?.isNotEmpty ?? false;

  static Future<void> clear() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_roleKey);
    await prefs.remove(_nameKey);
    await prefs.remove(_phoneKey);
  }
}
