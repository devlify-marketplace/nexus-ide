#ifndef NEXUS_LEARNING_PLATFORM_HPP
#define NEXUS_LEARNING_PLATFORM_HPP

#include <string>
#include <vector>

namespace nexus::ecosystem {

enum class CourseLevel    { beginner, intermediate, advanced, enterprise };
enum class CourseFormat   { video, interactive, lab, walkthrough, project };
enum class LearnerStatus  { notStarted, inProgress, completed };

struct CourseModule {
    std::string moduleId;
    std::string title;
    CourseFormat format;
    unsigned int durationMinutes{0};
    bool         handsonLab{false};
};

struct Course {
    std::string  courseId;
    std::string  title;
    CourseLevel  level;
    std::string  description;
    std::vector<CourseModule> modules;
    unsigned int totalMinutes{0};
    std::string  targetAudience;
    std::vector<std::string> tags;
};

struct LearnerProgress {
    std::string   learnerId;
    std::string   courseId;
    LearnerStatus status{LearnerStatus::notStarted};
    int           completedModules{0};
    int           totalModules{0};
    double        progressPct{0.0};
};

struct LearningPath {
    std::string              pathId;
    std::string              name;
    std::vector<std::string> courseIds;   // ordered
    std::string              credential;  // awarded on completion
};

class LearningPlatform {
public:
    static LearningPlatform& instance();

    Course createCourse(const std::string& title,
                         CourseLevel level,
                         const std::string& description,
                         const std::string& audience,
                         const std::vector<CourseModule>& modules,
                         const std::vector<std::string>& tags = {});

    LearningPath createPath(const std::string& name,
                             const std::vector<std::string>& courseIds,
                             const std::string& credential);

    LearnerProgress startCourse(const std::string& learnerId,
                                 const std::string& courseId);

    bool advanceModule(const std::string& learnerId,
                        const std::string& courseId);

    bool completeCourse(const std::string& learnerId,
                         const std::string& courseId);

    const LearnerProgress* findProgress(const std::string& learnerId,
                                         const std::string& courseId) const;

    std::vector<Course> byLevel(CourseLevel level) const;
    const std::vector<Course>&         allCourses() const;
    const std::vector<LearningPath>&   allPaths()   const;

private:
    LearningPlatform() = default;
    std::vector<Course>          _courses;
    std::vector<LearningPath>    _paths;
    std::vector<LearnerProgress> _progress;
};

} // namespace nexus::ecosystem
#endif // NEXUS_LEARNING_PLATFORM_HPP
