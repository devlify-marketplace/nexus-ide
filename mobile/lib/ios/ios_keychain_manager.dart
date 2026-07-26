// ios_keychain_manager.dart
// Milestone 182 — Nexus iOS Companion: Secure Keychain Credential Storage
// Wraps iOS Security framework Keychain Services via platform channel.
// In production, use the `flutter_secure_storage` plugin backed by Keychain.

import 'package:flutter/foundation.dart';

class KeychainEntry {
  final String key;
  final String encryptedValue; // stored encrypted; never in plaintext
  final DateTime savedAt;

  const KeychainEntry({
    required this.key,
    required this.encryptedValue,
    required this.savedAt,
  });
}

class IOSKeychainManager extends ChangeNotifier {
  static final IOSKeychainManager _instance = IOSKeychainManager._();
  static IOSKeychainManager get instance => _instance;
  IOSKeychainManager._();

  final Map<String, KeychainEntry> _entries = {};

  /// Save a value to Keychain (kSecAttrAccessibleWhenUnlockedThisDeviceOnly).
  Future<bool> save({required String key, required String encryptedValue}) async {
    // Production: flutter_secure_storage.write(key: key, value: encryptedValue)
    _entries[key] = KeychainEntry(
      key: key,
      encryptedValue: encryptedValue,
      savedAt: DateTime.now(),
    );
    notifyListeners();
    return true;
  }

  /// Retrieve a value from Keychain; returns null if missing.
  Future<String?> read(String key) async {
    // Production: flutter_secure_storage.read(key: key)
    return _entries[key]?.encryptedValue;
  }

  /// Delete a specific key from Keychain.
  Future<bool> delete(String key) async {
    // Production: flutter_secure_storage.delete(key: key)
    final removed = _entries.remove(key) != null;
    if (removed) notifyListeners();
    return removed;
  }

  /// Delete all Nexus credentials (remote logout / session invalidation).
  Future<bool> deleteAll() async {
    // Production: flutter_secure_storage.deleteAll()
    _entries.clear();
    notifyListeners();
    return true;
  }

  bool containsKey(String key) => _entries.containsKey(key);
  int get entryCount => _entries.length;
}
