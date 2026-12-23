
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:smartride_mobile/app.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('SmartRide app starts', (tester) async {
    await tester.pumpWidget(const SmartRideApp());

    await tester.pumpAndSettle();

    expect(find.text('SmartRide'), findsOneWidget);
    expect(find.text('Your journey, shared smarter.'), findsOneWidget);
    expect(find.text('Send OTP'), findsOneWidget);
  });
}
