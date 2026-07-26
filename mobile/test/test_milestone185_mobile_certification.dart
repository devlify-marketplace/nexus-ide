// test_milestone185_mobile_certification.dart
// Milestone 185 — Nexus Mobile Platform v1.0 Certification Test Suite

import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_mobile_companion/certification/mobile_certification_manager.dart';
import 'package:nexus_mobile_companion/certification/mobile_security_auditor.dart';
import 'package:nexus_mobile_companion/certification/mobile_reliability_manager.dart';
import 'package:nexus_mobile_companion/certification/mobile_release_readiness_manager.dart';

void main() {
  group('Milestone 185: Nexus Mobile Platform v1.0 Certification', () {

    // ─── 1. Platform Certification (M181–M185) ────────────────────────────
    group('MobileCertificationManager', () {
      test('certifyPlatform certifies all 5 milestones', () {
        final report =
            MobileCertificationManager.instance.certifyPlatform();
        expect(report.totalSubsystems, 5);
        expect(report.certifiedSubsystems, 5);
        expect(report.platformCertified, isTrue);
        expect(report.platformVersion, '1.0.0');
        expect(report.subsystems.length, 5);
      });

      test('every subsystem passes all 5 certification dimensions', () {
        final report = MobileCertificationManager.instance.certifyPlatform();
        for (final cert in report.subsystems) {
          expect(cert.certified, isTrue);
          expect(cert.milestoneId, isNotEmpty);
          for (final dimension in CertificationDimension.values) {
            expect(cert.dimensionResults[dimension], isTrue,
                reason: '${cert.milestoneId} failed dimension: $dimension');
          }
        }
      });

      test('certifySubsystem spot-check on M182 iOS Companion', () {
        final cert = MobileCertificationManager.instance
            .certifySubsystem('M182', 'iOS Companion');
        expect(cert.milestoneId, 'M182');
        expect(cert.certified, isTrue);
        expect(cert.dimensionResults[CertificationDimension.security], isTrue);
        expect(cert.dimensionResults[CertificationDimension.offlineSupport], isTrue);
      });

      test('milestone IDs cover M181 through M185', () {
        final report = MobileCertificationManager.instance.certifyPlatform();
        final ids = report.subsystems.map((s) => s.milestoneId).toSet();
        for (final expected in ['M181', 'M182', 'M183', 'M184', 'M185']) {
          expect(ids, contains(expected));
        }
      });
    });

    // ─── 2. Security Audit (10 categories, 0 violations) ─────────────────
    group('MobileSecurityAuditor', () {
      test('10 security categories audited, 0 violations', () {
        final cert = MobileSecurityAuditor.instance.auditPlatformSecurity();
        expect(cert.categoriesAudited, 10);
        expect(cert.passed, 10);
        expect(cert.violations, 0);
        expect(cert.certified, isTrue);
      });

      test('every category has a non-empty detail string', () {
        final cert = MobileSecurityAuditor.instance.auditPlatformSecurity();
        for (final r in cert.results) {
          expect(r.passed, isTrue);
          expect(r.detail, isNotEmpty);
          expect(r.category, isNotEmpty);
        }
      });

      test('biometric login category is explicitly audited', () {
        final cert = MobileSecurityAuditor.instance.auditPlatformSecurity();
        final biometric = cert.results.firstWhere(
          (r) => r.category.toLowerCase().contains('biometric'),
        );
        expect(biometric.passed, isTrue);
      });

      test('encrypted storage category covers both iOS and Android', () {
        final cert = MobileSecurityAuditor.instance.auditPlatformSecurity();
        final storage = cert.results.firstWhere(
          (r) => r.category.toLowerCase().contains('encrypted storage'),
        );
        expect(storage.detail, contains('Keychain'));
        expect(storage.detail, contains('Android'));
      });
    });

    // ─── 3. Reliability & Compatibility Suite ────────────────────────────
    group('MobileReliabilityManager', () {
      test('12 reliability scenarios all pass ≥99.5% gate', () {
        final report = MobileReliabilityManager.instance.runFullSuite();
        expect(report.reliabilityResults.length, 12);
        expect(report.allReliabilityPassed, isTrue);
        for (final r in report.reliabilityResults) {
          expect(r.passedGate, isTrue,
              reason: '${r.scenario} failed gate (${r.successRatePct}%)');
          expect(r.successRatePct, greaterThanOrEqualTo(99.5));
        }
      });

      test('9 devices all mark compatible', () {
        final report = MobileReliabilityManager.instance.runFullSuite();
        expect(report.compatibilityResults.length, 9);
        expect(report.allCompatibilityPassed, isTrue);
        for (final c in report.compatibilityResults) {
          expect(c.compatible, isTrue,
              reason: '${c.deviceName} failed compatibility');
        }
      });

      test('recovery metrics are all verified', () {
        final report = MobileReliabilityManager.instance.runFullSuite();
        expect(report.offlineRecoveriesVerified, greaterThanOrEqualTo(1));
        expect(report.syncRecoveriesVerified, greaterThanOrEqualTo(1));
        expect(report.crashRecoveriesVerified, greaterThanOrEqualTo(1));
      });

      test('compatibility covers all target platforms', () {
        final report = MobileReliabilityManager.instance.runFullSuite();
        final platforms = report.compatibilityResults
            .map((c) => c.platform)
            .toSet();
        for (final expected in ['Android', 'iOS', 'Wear OS', 'iPadOS', 'watchOS']) {
          expect(platforms, contains(expected),
              reason: 'Missing platform: $expected');
        }
      });
    });

    // ─── 4. Release Readiness & Deployment Manifest ──────────────────────
    group('MobileReleaseReadinessManager', () {
      test('manifest reflects correct v1.0 release metadata', () {
        final manifest =
            MobileReleaseReadinessManager.instance.generateManifest();
        expect(manifest.platformVersion, '1.0.0');
        expect(manifest.totalMilestones, 5);
        expect(manifest.totalSubsystems, 5);
        expect(manifest.totalModules, 18);
        expect(manifest.knownIssues, isEmpty);
        expect(manifest.readyForDeployment, isTrue);
        expect(manifest.completedFeatures.length, greaterThanOrEqualTo(18));
      });

      test('checklist returns all 10 gates as true', () {
        final cl =
            MobileReleaseReadinessManager.instance.generateChecklist();
        expect(cl.allTestsPassed, isTrue);
        expect(cl.securityAuditPassed, isTrue);
        expect(cl.reliabilityCertified, isTrue);
        expect(cl.compatibilityVerified, isTrue);
        expect(cl.offlineModeVerified, isTrue);
        expect(cl.performanceCertified, isTrue);
        expect(cl.wearablePlatformVerified, isTrue);
        expect(cl.tabletPlatformVerified, isTrue);
        expect(cl.aiIntegrationCertified, isTrue);
        expect(cl.documentationComplete, isTrue);
      });

      test('isFullyReady returns true when all gates pass', () {
        final cl =
            MobileReleaseReadinessManager.instance.generateChecklist();
        expect(cl.isFullyReady, isTrue);
      });

      test('isReadyForDeployment() is true', () {
        expect(
          MobileReleaseReadinessManager.instance.isReadyForDeployment(),
          isTrue,
        );
      });

      test('completed features cover all 5 milestones', () {
        final manifest =
            MobileReleaseReadinessManager.instance.generateManifest();
        final features = manifest.completedFeatures.join(' ');
        // Each milestone has at least one feature in the list
        expect(features, contains('login'));           // M181
        expect(features, contains('Face ID'));         // M182
        expect(features, contains('Wear OS'));         // M183
        expect(features, contains('AI request'));      // M184
        expect(features, contains('Certification'));   // M185
      });
    });
  });
}
