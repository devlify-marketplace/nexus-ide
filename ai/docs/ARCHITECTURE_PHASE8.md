# Phase 8: AI Platform, Voice Assistant & Intelligent Engineering Partner Architecture Guide

## Overview
Phase 8 implements the local/cloud hybrid AI inference platform, voice assistant engine, and 12-agent AI engineering swarm in `/ai/`.

## Subsystems Implemented
1. `AIRuntimeManager`: Local (llama.cpp/ONNX) and cloud AI inference host.
2. `VoiceAssistant`: Whisper Speech-to-Text and Piper Text-to-Speech voice engine.
3. `AIAgentSwarm`: 12-role specialized AI agent delegator (Architect, Frontend, Backend, Desktop, Mobile, Cloud, DB, Security, DevOps, QA, Docs, Perf).
4. `RAGEngine`: Vector database semantic code search indexer.
