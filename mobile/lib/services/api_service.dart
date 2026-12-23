import 'dart:convert';
import 'package:http/http.dart' as http;
import '../core/api_config.dart';
import 'session_service.dart';

class ApiException implements Exception {
  ApiException(this.message, {this.statusCode});
  final String message;
  final int? statusCode;
  @override
  String toString() => message;
}

class ApiService {
  static Uri _uri(String path, [Map<String, String>? query]) {
    final base = Uri.parse(ApiConfig.baseUrl);
    return base.replace(
      path: '${base.path}/$path'.replaceAll('//', '/'),
      queryParameters: query,
    );
  }

  static Future<Map<String, String>> _headers({bool auth = false}) async {
    final headers = <String, String>{'Content-Type': 'application/json'};
    if (auth) {
      final token = await SessionService.token();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  static dynamic _decode(http.Response response) {
    dynamic body;
    try {
      body = response.body.isEmpty ? null : jsonDecode(response.body);
    } catch (_) {
      body = response.body;
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      final message = body is Map
          ? (body['detail'] ?? body['message'] ?? 'Request failed')
          : 'Request failed (${response.statusCode})';
      throw ApiException(message.toString(), statusCode: response.statusCode);
    }
    return body;
  }

  static Future<dynamic> post(String path, Map<String, dynamic> data,
      {bool auth = false}) async {
    final response = await http.post(
      _uri(path),
      headers: await _headers(auth: auth),
      body: jsonEncode(data),
    ).timeout(const Duration(seconds: 25));
    return _decode(response);
  }

  static Future<dynamic> get(String path,
      {Map<String, String>? query, bool auth = false}) async {
    final response = await http.get(
      _uri(path, query),
      headers: await _headers(auth: auth),
    ).timeout(const Duration(seconds: 25));
    return _decode(response);
  }
}
