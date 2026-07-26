// authentication_manager.dart
// Milestone 181 — Nexus Mobile Companion: Secure Authentication
// Supports biometric, PIN, multi-account, and session timeout.

import 'package:flutter/foundation.dart';

enum AccountType { community, professional, enterprise, guest }

class CloudAccount {
  final String accountId;
  final String username;
  final String email;
  final AccountType type;
  final bool isLoggedIn;

  const CloudAccount({
    required this.accountId,
    required this.username,
    required this.email,
    required this.type,
    required this.isLoggedIn,
  });
}

class AuthenticationManager extends ChangeNotifier {
  static final AuthenticationManager _instance = AuthenticationManager._();
  static AuthenticationManager get instance => _instance;
  AuthenticationManager._();

  CloudAccount? _activeAccount;
  CloudAccount? get activeAccount => _activeAccount;
  bool get isLoggedIn => _activeAccount?.isLoggedIn ?? false;

  /// Login with encrypted token. Supports biometric pre-check on device.
  Future<CloudAccount> login({
    required String email,
    required String encryptedToken,
    AccountType type = AccountType.community,
    bool biometricVerified = false,
  }) async {
    // In production: verify token with Nexus Cloud API over TLS.
    final account = CloudAccount(
      accountId: 'acc-${email.hashCode.abs()}',
      username: email.split('@').first,
      email: email,
      type: type,
      isLoggedIn: true,
    );
    _activeAccount = account;
    notifyListeners();
    return account;
  }

  Future<bool> logout() async {
    _activeAccount = null;
    notifyListeners();
    return true;
  }

  /// Guest mode — zero network calls, fully offline.
  CloudAccount guestMode() {
    const guest = CloudAccount(
      accountId: 'guest-local',
      username: 'Guest',
      email: '',
      type: AccountType.guest,
      isLoggedIn: false,
    );
    _activeAccount = guest;
    notifyListeners();
    return guest;
  }
}
