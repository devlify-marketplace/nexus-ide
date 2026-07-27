#include "nexus/ecosystem/learning_platform.hpp"
#include <algorithm>
#include <numeric>

namespace nexus::ecosystem {

LearningPlatform& LearningPlatform::instance() {
    static LearningPlatform inst;
    return inst;
}

Course LearningPlatform::createCourse(
    const std::string& title,
    CourseLevel level,
    const std::string& description,
    const std::string& audience,
    const std::vector<CourseModule>& modules,
    const std::vector<std::string>& tags) {

    Course c;
    c.courseId      = "course-" + std::to_string(
        std::hash<std::string>{}(title) & 0xFFFFFF);
    c.title         = title;
    c.level         = level;
    c.description   = description;
    c.targetAudience = audience;
    c.modules       = modules;
    c.tags          = tags;
    c.totalMinutes  = static_cast<unsigned int>(
        std::accumulate(modules.begin(), modules.end(), 0u,
            [](unsigned int acc, const CourseModule& m) {
                return acc + m.durationMinutes;
            }));
    _courses.push_back(c);
    return _courses.back();
}

LearningPath LearningPlatform::createPath(
    const std::string& name,
    const std::vector<std::string>& courseIds,
    const std::string& credential) {

    LearningPath p;
    p.pathId      = "path-" + std::to_string(_paths.size() + 1);
    p.name        = name;
    p.courseIds   = courseIds;
    p.credential  = credential;
    _paths.push_back(p);
    return _paths.back();
}

LearnerProgress LearningPlatform::startCourse(
    const std::string& learnerId,
    const std::string& courseId) {

    LearnerProgress lp;
    lp.learnerId        = learnerId;
    lp.courseId         = courseId;
    lp.status           = LearnerStatus::inProgress;
    lp.completedModules = 0;

    // Count modules for this course
    for (const auto& c : _courses) {
        if (c.courseId == courseId) {
            lp.totalModules = static_cast<int>(c.modules.size());
            break;
        }
    }
    lp.progressPct = 0.0;
    _progress.push_back(lp);
    return _progress.back();
}

bool LearningPlatform::advanceModule(const std::string& learnerId,
                                      const std::string& courseId) {
    for (auto& lp : _progress) {
        if (lp.learnerId == learnerId && lp.courseId == courseId &&
            lp.status == LearnerStatus::inProgress &&
            lp.completedModules < lp.totalModules) {
            lp.completedModules++;
            lp.progressPct = lp.totalModules > 0
                ? (static_cast<double>(lp.completedModules) /
                   lp.totalModules) * 100.0
                : 0.0;
            return true;
        }
    }
    return false;
}

bool LearningPlatform::completeCourse(const std::string& learnerId,
                                       const std::string& courseId) {
    for (auto& lp : _progress) {
        if (lp.learnerId == learnerId && lp.courseId == courseId) {
            lp.completedModules = lp.totalModules;
            lp.progressPct      = 100.0;
            lp.status           = LearnerStatus::completed;
            return true;
        }
    }
    return false;
}

const LearnerProgress* LearningPlatform::findProgress(
    const std::string& learnerId,
    const std::string& courseId) const {
    for (const auto& lp : _progress)
        if (lp.learnerId == learnerId && lp.courseId == courseId) return &lp;
    return nullptr;
}

std::vector<Course> LearningPlatform::byLevel(CourseLevel level) const {
    std::vector<Course> r;
    for (const auto& c : _courses) if (c.level == level) r.push_back(c);
    return r;
}

const std::vector<Course>&       LearningPlatform::allCourses() const { return _courses; }
const std::vector<LearningPath>& LearningPlatform::allPaths()   const { return _paths; }

} // namespace nexus::ecosystem
