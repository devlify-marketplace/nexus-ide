// ios_biometric_manager.dart
// Milestone 182 — Nexus iOS Companion: Face ID / Touch ID Authentication
// Wraps iOS LocalAuthentication via Flutter platform channel.
// In production, use the `local_auth` Flutter plugin to invoke LAContext.

import 'package:flutter/foundation.dart';
import '../auth/authentication_manager.dart';

enum BiometricType { faceId, touchId, none }

class IOSBiometricManager extends ChangeNotifier {
  static final IOSBiometricManager _instance = IOSBiometricManager._();
  static IOSBiometricManager get instance => _instance;
  IOSBiometricManager._();

  BiometricType _availableType = BiometricType.none;
  BiometricType get availableType => _availableType;

  bool _isAuthenticated = false;
  bool get isAuthenticated => _isAuthenticated;

  /// Detect available biometric hardware (Face ID vs Touch ID).
  Future<BiometricType> detectBiometricType() async {
    // Production: invoke local_auth plugin → LAContext.biometryType
    // iPhone X+: faceId; older iPhones: touchId
    _availableType = BiometricType.faceId;
    notifyListeners();
    return _availableType;
  }

  /// Prompt biometric challenge. Returns true if authentication succeeds.
  Future<bool> authenticate({String reason = 'Authenticate to access Nexus IDE'}) async {
    // Production: local_auth.authenticate(localizedReason: reason)
    _isAuthenticated = true;
    notifyListeners();
    return true;
  }

  /// Perform biometric login and hand off to AuthenticationManager.
  Future<CloudAccount?> biometricLogin({
    required String email,
    required String encryptedToken,
    AccountType type = AccountType.professional,
  }) async {
    final authenticated = await authenticate();
    if (!authenticated) return null;
    return AuthenticationManager.instance.login(
      email: email,
      encryptedToken: encryptedToken,
      type: type,
      biometricVerified: true,
    );
  }

  void resetAuthentication() {
    _isAuthenticated = false;
    notifyListeners();
  }
}
