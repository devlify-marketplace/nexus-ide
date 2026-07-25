package marketplace

type Extension struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Version     string `json:"version"`
	Publisher   string `json:"publisher"`
	DownloadURL string `json:"download_url"`
}

type Service struct {
	registry map[string]Extension
}

func NewService() *Service {
	s := &Service{registry: make(map[string]Extension)}
	s.PublishExtension(Extension{
		ID:          "nexus.cpp-pack",
		Name:        "Nexus C++ Language Pack",
		Version:     "1.0.0",
		Publisher:   "Nexus Team",
		DownloadURL: "https://marketplace.nexus.dev/packages/cpp-pack.vsix",
	})
	return s
}

func (s *Service) PublishExtension(ext Extension) bool {
	s.registry[ext.ID] = ext
	return true
}

func (s *Service) SearchExtensions(query string) []Extension {
	var result []Extension
	for _, ext := range s.registry {
		result = append(result, ext)
	}
	return result
}
