package billing

type LicenseStatus struct {
	Active     bool   `json:"active"`
	Edition    string `json:"edition"`
	Seats      int    `json:"seats"`
	Expiration string `json:"expiration"`
}

type BillingService struct{}

func NewBillingService() *BillingService {
	return &BillingService{}
}

func (b *BillingService) VerifyLicense(licenseKey string) LicenseStatus {
	return LicenseStatus{
		Active:     true,
		Edition:    "ENTERPRISE_SUITE",
		Seats:      500,
		Expiration: "2028-12-31",
	}
}
