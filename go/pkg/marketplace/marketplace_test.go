package marketplace_test

import (
	"testing"
	"github.com/nexus-ide/nexus-cloud/pkg/marketplace"
	"github.com/nexus-ide/nexus-cloud/pkg/auth"
	"github.com/nexus-ide/nexus-cloud/pkg/billing"
	"github.com/nexus-ide/nexus-cloud/pkg/cloud"
)

func TestGoCloudServices(t *testing.T) {
	// 1. Marketplace
	m := marketplace.NewService()
	exts := m.SearchExtensions("cpp")
	if len(exts) == 0 {
		t.Fatalf("Expected extensions in marketplace")
	}

	// 2. Auth Service
	a := auth.NewAuthService()
	session, err := a.AuthenticateSAML("valid_token")
	if err != nil || !session.Verified {
		t.Fatalf("Failed SAML authentication")
	}

	// 3. Billing Service
	b := billing.NewBillingService()
	lic := b.VerifyLicense("NEXUS-KEY")
	if !lic.Active {
		t.Fatalf("License verification failed")
	}

	// 4. Cloud Project Sync
	p := cloud.NewProjectSyncService()
	if !p.SyncWorkspace("proj_101", []byte("DELTA")) {
		t.Fatalf("Project sync failed")
	}
}
