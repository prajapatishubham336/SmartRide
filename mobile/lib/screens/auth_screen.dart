import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/session_service.dart';
import 'home_screen.dart';

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});
  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _phone = TextEditingController();
  final _otp = TextEditingController();
  String _role = 'passenger';
  bool _otpSent = false;
  bool _busy = false;
  String? _error;
  String? _info;

  @override
  void dispose() {
    _phone.dispose();
    _otp.dispose();
    super.dispose();
  }

  Future<void> _requestOtp() async {
    if (_phone.text.trim().length < 10) {
      setState(() => _error = 'Enter a valid 10-digit mobile number.');
      return;
    }
    setState(() { _busy = true; _error = null; _info = null; });
    try {
      final result = await ApiService.post('auth/otp/request', {
        'phone': _phone.text.trim(),
      });
      setState(() {
        _otpSent = true;
        _info = result is Map ? (result['message']?.toString() ?? 'OTP requested. Check backend terminal in development.') : 'OTP requested.';
      });
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _verifyOtp() async {
    if (_otp.text.trim().length != 6) {
      setState(() => _error = 'Enter the 6-digit OTP.');
      return;
    }
    setState(() { _busy = true; _error = null; });
    try {
      final result = await ApiService.post('auth/otp/verify', {
        'phone': _phone.text.trim(),
        'otp': _otp.text.trim(),
      });
      if (result is! Map || result['access_token'] == null) {
        throw ApiException('Login response did not contain an access token.');
      }
      final user = result['user'] is Map ? result['user'] as Map : {};
      final actualRole = (user['role'] ?? _role).toString();
      await SessionService.save(
        token: result['access_token'].toString(),
        role: actualRole,
        name: (user['full_name'] ?? user['name'] ?? '').toString(),
        phone: _phone.text.trim(),
      );
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const HomeScreen()),
      );
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 460),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Icon(Icons.route_rounded, size: 62, color: Color(0xFF176B5B)),
                  const SizedBox(height: 12),
                  Text('SmartRide', textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  const Text('Your journey, shared smarter.', textAlign: TextAlign.center),
                  const SizedBox(height: 32),
                  DropdownButtonFormField<String>(
                    value: _role,
                    decoration: const InputDecoration(labelText: 'I want to continue as'),
                    items: const [
                      DropdownMenuItem(value: 'passenger', child: Text('Passenger')),
                      DropdownMenuItem(value: 'rider', child: Text('Rider')),
                    ],
                    onChanged: _otpSent ? null : (v) => setState(() => _role = v ?? 'passenger'),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _phone,
                    keyboardType: TextInputType.phone,
                    maxLength: 10,
                    decoration: const InputDecoration(labelText: 'Mobile number', prefixText: '+91 '),
                  ),
                  if (_otpSent) ...[
                    const SizedBox(height: 8),
                    TextField(
                      controller: _otp,
                      keyboardType: TextInputType.number,
                      maxLength: 6,
                      decoration: const InputDecoration(labelText: '6-digit OTP'),
                    ),
                  ],
                  if (_info != null) Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(_info!, style: const TextStyle(color: Colors.green)),
                  ),
                  if (_error != null) Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(_error!, style: const TextStyle(color: Colors.red)),
                  ),
                  FilledButton(
                    onPressed: _busy ? null : (_otpSent ? _verifyOtp : _requestOtp),
                    child: _busy
                        ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                        : Text(_otpSent ? 'Verify & Login' : 'Send OTP'),
                  ),
                  if (_otpSent)
                    TextButton(
                      onPressed: _busy ? null : () => setState(() { _otpSent = false; _otp.clear(); _info = null; _error = null; }),
                      child: const Text('Change mobile number'),
                    ),
                  const SizedBox(height: 12),
                  const Text(
                    'Only existing registered accounts can log in. In development mode, OTP is printed in the backend terminal.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 12, color: Colors.black54),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
