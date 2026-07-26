// ai_chat_manager.dart
// Milestone 181 — Nexus Mobile Companion: AI Chat & Conversation History
// Supports text/voice chat, streaming responses, and workspace-aware context.

import 'package:flutter/foundation.dart';

class ChatMessage {
  final String messageId;
  final String role; // 'user' | 'assistant'
  final String content;
  final DateTime timestamp;
  final bool isStreaming;

  const ChatMessage({
    required this.messageId,
    required this.role,
    required this.content,
    required this.timestamp,
    this.isStreaming = false,
  });
}

class AIChatManager extends ChangeNotifier {
  static final AIChatManager _instance = AIChatManager._();
  static AIChatManager get instance => _instance;
  AIChatManager._();

  final List<ChatMessage> _history = [];
  List<ChatMessage> get history => List.unmodifiable(_history);

  bool _isStreaming = false;
  bool get isStreaming => _isStreaming;

  String _activeWorkspaceId = '';
  String get activeWorkspaceId => _activeWorkspaceId;

  void setWorkspaceContext(String workspaceId) {
    _activeWorkspaceId = workspaceId;
  }

  /// Send a message and simulate a streaming AI response.
  Future<ChatMessage> sendMessage(String content) async {
    final userMsg = ChatMessage(
      messageId: 'msg-user-${DateTime.now().millisecondsSinceEpoch}',
      role: 'user',
      content: content,
      timestamp: DateTime.now(),
    );
    _history.add(userMsg);
    notifyListeners();

    _isStreaming = true;
    notifyListeners();

    // Production: stream from Nexus AI gateway (WebSocket / SSE).
    await Future.delayed(const Duration(milliseconds: 50));

    final assistantMsg = ChatMessage(
      messageId: 'msg-ai-${DateTime.now().millisecondsSinceEpoch}',
      role: 'assistant',
      content: 'AI response to: "$content" [workspace: $_activeWorkspaceId]',
      timestamp: DateTime.now(),
    );
    _history.add(assistantMsg);
    _isStreaming = false;
    notifyListeners();
    return assistantMsg;
  }

  void clearHistory() {
    _history.clear();
    notifyListeners();
  }
}
