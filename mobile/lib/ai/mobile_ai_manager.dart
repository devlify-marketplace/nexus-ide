// mobile_ai_manager.dart
// Milestone 184 — Nexus Mobile Productivity: Remote AI Operations
// Extends M181 AIChatManager with voice AI, workspace-aware context,
// code explanation, bug analysis, commit summaries, and documentation.

import 'package:flutter/foundation.dart';

enum AIRequestType {
  chat,
  voiceChat,
  codeExplanation,
  bugAnalysis,
  architectureSummary,
  commitSummary,
  releaseSummary,
  documentationAssist,
  meetingSummary,
}

class AIRequest {
  final String requestId;
  final AIRequestType type;
  final String prompt;
  final String workspaceId;
  final DateTime createdAt;

  const AIRequest({
    required this.requestId,
    required this.type,
    required this.prompt,
    required this.workspaceId,
    required this.createdAt,
  });
}

class AIResponse {
  final String responseId;
  final String requestId;
  final AIRequestType type;
  final String content;
  final int tokensUsed;
  final bool cached;       // true if served from offline cache
  final Duration latency;

  const AIResponse({
    required this.responseId,
    required this.requestId,
    required this.type,
    required this.content,
    required this.tokensUsed,
    required this.cached,
    required this.latency,
  });
}

class MobileAIManager extends ChangeNotifier {
  static final MobileAIManager _instance = MobileAIManager._();
  static MobileAIManager get instance => _instance;
  MobileAIManager._();

  final List<AIRequest> _history = [];
  List<AIRequest> get history => List.unmodifiable(_history);

  bool _isProcessing = false;
  bool get isProcessing => _isProcessing;

  String _activeWorkspaceId = '';
  String get activeWorkspaceId => _activeWorkspaceId;

  int _totalTokensUsed = 0;
  int get totalTokensUsed => _totalTokensUsed;

  void setWorkspaceContext(String workspaceId) {
    _activeWorkspaceId = workspaceId;
  }

  Future<AIResponse> sendRequest({
    required AIRequestType type,
    required String prompt,
    String? workspaceId,
  }) async {
    final wsId = workspaceId ?? _activeWorkspaceId;
    _isProcessing = true;
    notifyListeners();

    final request = AIRequest(
      requestId: 'req-${type.name}-${DateTime.now().millisecondsSinceEpoch}',
      type: type,
      prompt: prompt,
      workspaceId: wsId,
      createdAt: DateTime.now(),
    );
    _history.add(request);

    // Production: stream from Nexus AI Gateway over TLS / WebSocket.
    await Future.delayed(const Duration(milliseconds: 30));

    final tokens = 150 + (prompt.length ~/ 4);
    _totalTokensUsed += tokens;

    final response = AIResponse(
      responseId: 'res-${type.name}-${DateTime.now().millisecondsSinceEpoch}',
      requestId: request.requestId,
      type: type,
      content: '[${type.name.toUpperCase()}] Response to: "$prompt" '
          '[workspace: $wsId]',
      tokensUsed: tokens,
      cached: false,
      latency: const Duration(milliseconds: 30),
    );

    _isProcessing = false;
    notifyListeners();
    return response;
  }

  void clearHistory() {
    _history.clear();
    _totalTokensUsed = 0;
    notifyListeners();
  }
}
