import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/session_service.dart';
import 'auth_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  bool _loading = false;
  String? _error;
  List<dynamic> _items = [];
  final _origin = TextEditingController();
  final _destination = TextEditingController();
  String _role = 'passenger';
  String _name = '';

  @override
  void initState() {
    super.initState();
    _loadSession();
  }

  @override
  void dispose() {
    _origin.dispose();
    _destination.dispose();
    super.dispose();
  }

  Future<void> _loadSession() async {
    final role = await SessionService.role();
    final name = await SessionService.name();
    if (!mounted) return;
    setState(() { _role = role; _name = name; });
    await _loadItems();
  }

  Future<void> _loadItems() async {
    setState(() { _loading = true; _error = null; });
    try {
      final path = _role == 'rider' ? 'rides/my' : 'bookings/my';
      final result = await ApiService.get(path, auth: true);
      setState(() => _items = result is List ? result : []);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _searchRides() async {
    if (_origin.text.trim().length < 2 || _destination.text.trim().length < 2) {
      setState(() => _error = 'Enter pickup and destination (at least 2 characters).');
      return;
    }
    setState(() { _loading = true; _error = null; });
    try {
      final result = await ApiService.get('rides/search', auth: true, query: {
        'origin': _origin.text.trim(),
        'destination': _destination.text.trim(),
        'passenger_count': '1',
        'limit': '30',
      });
      setState(() => _items = result is List ? result : []);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _logout() async {
    await SessionService.clear();
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const AuthScreen()), (_) => false);
  }

  String _value(dynamic item, String key) {
    if (item is Map) return (item[key] ?? '').toString();
    return '';
  }

  @override
  Widget build(BuildContext context) {
    final isRider = _role == 'rider';
    return Scaffold(
      appBar: AppBar(
        title: const Text('SmartRide'),
        actions: [IconButton(onPressed: _loadItems, icon: const Icon(Icons.refresh)), IconButton(onPressed: _logout, icon: const Icon(Icons.logout))],
      ),
      body: RefreshIndicator(
        onRefresh: _loadItems,
        child: ListView(
          padding: const EdgeInsets.all(18),
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('Hello${_name.isEmpty ? '' : ', $_name'}',
                    style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  Text(isRider ? 'Rider dashboard' : 'Passenger dashboard'),
                ]),
              ),
            ),
            if (!isRider) ...[
              const SizedBox(height: 18),
              Text('Find a ride', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 10),
              TextField(controller: _origin, decoration: const InputDecoration(labelText: 'Pickup location')),
              const SizedBox(height: 10),
              TextField(controller: _destination, decoration: const InputDecoration(labelText: 'Drop location')),
              const SizedBox(height: 12),
              FilledButton.icon(onPressed: _loading ? null : _searchRides, icon: const Icon(Icons.search), label: const Text('Search rides')),
            ],
            const SizedBox(height: 22),
            Text(isRider ? 'Your rides' : 'Your bookings / search results',
              style: Theme.of(context).textTheme.titleLarge),
            if (_loading) const Padding(
              padding: EdgeInsets.all(24), child: Center(child: CircularProgressIndicator())),
            if (_error != null) Padding(
              padding: const EdgeInsets.symmetric(vertical: 12),
              child: Text(_error!, style: const TextStyle(color: Colors.red))),
            if (!_loading && _items.isEmpty && _error == null)
              const Padding(
                padding: EdgeInsets.all(20),
                child: Text('No records found yet.', textAlign: TextAlign.center)),
            ..._items.map((item) {
              final title = _value(item, isRider ? 'origin' : 'pickup_location');
              final subtitle = _value(item, isRider ? 'destination' : 'drop_location');
              final status = _value(item, 'status');
              final fare = _value(item, 'total_fare');
              return Card(
                child: ListTile(
                  leading: const CircleAvatar(child: Icon(Icons.route)),
                  title: Text(title.isEmpty ? 'SmartRide trip' : title),
                  subtitle: Text([
                    if (subtitle.isNotEmpty) subtitle,
                    if (status.isNotEmpty) 'Status: $status',
                    if (fare.isNotEmpty) 'Fare: ₹$fare',
                  ].join(' • ')),
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
