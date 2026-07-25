package cloud

type ProjectSyncService struct{}

func NewProjectSyncService() *ProjectSyncService {
	return &ProjectSyncService{}
}

func (p *ProjectSyncService) SyncWorkspace(projectID string, deltaBytes []byte) bool {
	return len(deltaBytes) > 0 || projectID != ""
}
