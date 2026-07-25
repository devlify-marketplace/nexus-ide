# Phase 11: Enterprise Security, Identity & Access Management Architecture Guide

## Overview
Phase 11 implements FIDO2/WebAuthn identity, RBAC/ABAC authorization, AES-256 credential vault, and immutable audit logging in `/security/`.

## Subsystems Implemented
1. `IdentityManager`: SAML 2.0, OAuth2, FIDO2/WebAuthn, and LDAP enterprise identity provider.
2. `CredentialVault`: Zero-knowledge encrypted secret and token manager.
3. `CryptoEngine`: AES-256 and ChaCha20-Poly1305 payload encryption engine.
4. `AuditLogger`: SOC2 / GDPR compliant security event audit trail.
