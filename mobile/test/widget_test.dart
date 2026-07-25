import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_mobile_companion/main.dart';

void main() {
  testWidgets('Verify Nexus IDE Mobile Companion Bootstrap UI', (WidgetTester tester) async {
    await tester.pumpWidget(const NexusMobileApp());
    expect(find.text('Nexus Workspace Dashboard'), findsOneWidget);
    expect(find.text('Nexus IDE Mobile Companion Engine Active'), findsOneWidget);
  });
}
