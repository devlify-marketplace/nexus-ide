#ifndef NEXUS_COLLABORATION_MANAGER_HPP
#define NEXUS_COLLABORATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct MeetingSummary {
    std::string topic;
    std::vector<std::string> actionItems;
    std::vector<std::string> keyDecisions;
};

class CollaborationManager {
public:
    static CollaborationManager& instance();

    MeetingSummary summarizeMeetingNotes(const std::string& meetingNotes);

private:
    CollaborationManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_COLLABORATION_MANAGER_HPP
