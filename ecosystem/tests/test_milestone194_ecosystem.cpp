#include <iostream>
#include <cassert>
#include <cmath>
#include "nexus/ecosystem/documentation_manager.hpp"
#include "nexus/ecosystem/learning_platform.hpp"
#include "nexus/ecosystem/community_certification.hpp"
#include "nexus/ecosystem/ecosystem_search_support.hpp"

using namespace nexus::ecosystem;

int main() {
    std::cout << "=== Nexus IDE Milestone 194: Developer Ecosystem ===" << std::endl;

    // 1. DocumentationManager ────────────────────────────────────────────
    std::cout << "[1/4] Testing DocumentationManager (doc pages + API docs)..." << std::endl;
    auto& dm = DocumentationManager::instance();

    // Publish 12 guide categories
    auto pg1  = dm.publishPage("Getting Started with Nexus IDE", DocCategory::userGuide,
                                "Complete beginner guide to Nexus IDE setup and usage.",
                                "1.0.0", {"beginner","setup","quickstart"}, {"en","fr","de"});
    auto pg2  = dm.publishPage("Plugin Development Guide", DocCategory::pluginGuide,
                                "How to create, test, and publish Nexus IDE plugins.",
                                "1.0.0", {"plugin","sdk","development"});
    auto pg3  = dm.publishPage("Enterprise Administration Guide", DocCategory::adminGuide,
                                "Manage organizations, RBAC, and compliance policies.",
                                "1.0.0", {"enterprise","admin","rbac"});
    auto pg4  = dm.publishPage("AI Integration Guide", DocCategory::aiGuide,
                                "Connect AI models, configure agents, and use AI APIs.",
                                "1.0.0", {"ai","agents","llm"});
    auto pg5  = dm.publishPage("Architecture Overview", DocCategory::architectureGuide,
                                "System design, component boundaries, data flows.",
                                "1.0.0", {"architecture","design","internals"});
    auto pg6  = dm.publishPage("Troubleshooting Common Issues", DocCategory::troubleshooting,
                                "Diagnose and resolve the most frequent problems.",
                                "1.0.0", {"debug","errors","faq"});

    assert(dm.allPages().size() == 6);

    // Mark indexed
    assert(dm.markIndexed(pg1.pageId));
    assert(dm.markIndexed(pg2.pageId));
    assert(dm.markIndexed(pg3.pageId));
    assert(dm.indexedCount() == 3);
    assert(!dm.markIndexed("page-nonexistent"));

    // View tracking
    dm.recordView(pg1.pageId);
    dm.recordView(pg1.pageId);
    dm.recordView(pg1.pageId);
    assert(dm.findPage(pg1.pageId)->viewCount == 3);

    // Localization support
    assert(dm.findPage(pg1.pageId)->locales.size() == 3); // en,fr,de
    assert(dm.findPage(pg2.pageId)->locales.size() == 1); // en only

    // byCategory
    assert(dm.pagesByCategory(DocCategory::userGuide).size()       == 1);
    assert(dm.pagesByCategory(DocCategory::pluginGuide).size()     == 1);
    assert(dm.pagesByCategory(DocCategory::troubleshooting).size() == 1);

    // API docs across SDK languages
    auto api1 = dm.registerApiDoc("WorkspaceManager::create",    SdkLanguage::cpp,
                                   "WorkspaceRecord create(const WorkspaceConfig&)",
                                   "Creates a new isolated workspace.", "auto ws = mgr.create(cfg);",
                                   {"workspace","core"});
    auto api2 = dm.registerApiDoc("nexus.workspace.create",      SdkLanguage::python,
                                   "def create(config: WorkspaceConfig) -> WorkspaceRecord",
                                   "Creates a new isolated workspace.", "ws = nexus.workspace.create(cfg)",
                                   {"workspace","python"});
    auto api3 = dm.registerApiDoc("nexus.WorkspaceManager.Create", SdkLanguage::go,
                                   "func Create(cfg WorkspaceConfig) (WorkspaceRecord, error)",
                                   "Creates a new workspace.", "ws, err := mgr.Create(cfg)",
                                   {"workspace","go"});
    auto api4 = dm.registerApiDoc("workspace create",             SdkLanguage::cli,
                                   "nexus workspace create [flags]",
                                   "CLI command to create a workspace.", "nexus workspace create --name=my-ws",
                                   {"cli","workspace"});

    assert(dm.allApiDocs().size() == 4);
    assert(dm.apiDocsByLanguage(SdkLanguage::cpp).size()    == 1);
    assert(dm.apiDocsByLanguage(SdkLanguage::python).size() == 1);
    assert(dm.apiDocsByLanguage(SdkLanguage::go).size()     == 1);
    assert(dm.apiDocsByLanguage(SdkLanguage::cli).size()    == 1);
    assert(dm.findApiDoc(api1.entryId) != nullptr);
    assert(dm.findApiDoc("api-nonexistent") == nullptr);

    std::cout << " -> DocumentationManager OK! (6 pages/3 indexed/view tracking/locales; 4 API docs across C++/Python/Go/CLI)" << std::endl;

    // 2. LearningPlatform ────────────────────────────────────────────────
    std::cout << "[2/4] Testing LearningPlatform (courses/paths/progress)..." << std::endl;
    auto& lp = LearningPlatform::instance();

    // Build courses
    const std::vector<CourseModule> beginnerMods = {
        {"m1", "Intro to Nexus IDE", CourseFormat::video,       20, false},
        {"m2", "First Workspace",    CourseFormat::interactive,  30, true},
        {"m3", "Exploring Features", CourseFormat::walkthrough,  25, false},
    };
    const std::vector<CourseModule> advMods = {
        {"m4", "Plugin Architecture",  CourseFormat::lab,         45, true},
        {"m5", "AI Integration",       CourseFormat::interactive,  60, true},
        {"m6", "Enterprise Features",  CourseFormat::project,     90, true},
    };
    const std::vector<CourseModule> entMods = {
        {"m7", "Zero Trust Security", CourseFormat::lab,          60, true},
        {"m8", "RBAC & Governance",   CourseFormat::walkthrough,  40, false},
    };

    auto c1 = lp.createCourse("Nexus IDE Fundamentals", CourseLevel::beginner,
                               "Master the basics of Nexus IDE in 75 minutes.",
                               "New developers", beginnerMods, {"beginner","ide"});
    auto c2 = lp.createCourse("Advanced Nexus Development", CourseLevel::advanced,
                               "Deep-dive into plugins, AI, and enterprise features.",
                               "Senior developers", advMods, {"advanced","plugins","ai"});
    auto c3 = lp.createCourse("Enterprise Operations", CourseLevel::enterprise,
                               "Administer Nexus for large organizations.",
                               "Enterprise admins", entMods, {"enterprise","admin"});

    assert(lp.allCourses().size() == 3);
    assert(c1.totalMinutes == 75);   // 20+30+25
    assert(c2.totalMinutes == 195);  // 45+60+90
    assert(c3.totalMinutes == 100);  // 60+40

    assert(lp.byLevel(CourseLevel::beginner).size()    == 1);
    assert(lp.byLevel(CourseLevel::advanced).size()    == 1);
    assert(lp.byLevel(CourseLevel::enterprise).size()  == 1);
    assert(lp.byLevel(CourseLevel::intermediate).size() == 0);

    // Learning path
    auto path1 = lp.createPath("Full Developer Path",
                                 {c1.courseId, c2.courseId},
                                 "Nexus Certified Developer");
    assert(lp.allPaths().size() == 1);
    assert(path1.courseIds.size() == 2);
    assert(path1.credential == "Nexus Certified Developer");

    // Learner progress
    auto prog1 = lp.startCourse("learner-001", c1.courseId);
    assert(prog1.status          == LearnerStatus::inProgress);
    assert(prog1.totalModules    == 3);
    assert(prog1.completedModules == 0);
    assert(prog1.progressPct     == 0.0);

    assert(lp.advanceModule("learner-001", c1.courseId));
    assert(lp.findProgress("learner-001", c1.courseId)->completedModules == 1);
    assert(std::abs(lp.findProgress("learner-001", c1.courseId)->progressPct - 33.33) < 0.1);

    assert(lp.advanceModule("learner-001", c1.courseId));
    assert(std::abs(lp.findProgress("learner-001", c1.courseId)->progressPct - 66.66) < 0.1);

    assert(lp.completeCourse("learner-001", c1.courseId));
    assert(lp.findProgress("learner-001", c1.courseId)->status       == LearnerStatus::completed);
    assert(lp.findProgress("learner-001", c1.courseId)->progressPct  == 100.0);

    // Cannot advance completed course
    assert(!lp.advanceModule("learner-001", c1.courseId));
    assert(lp.findProgress("learner-nonexistent", c1.courseId) == nullptr);

    std::cout << " -> LearningPlatform OK! (3 courses; 1 path; start/advance/complete; progress%)" << std::endl;

    // 3. CommunityManager + CertificationManager ──────────────────────────
    std::cout << "[3/4] Testing CommunityManager & CertificationManager..." << std::endl;
    auto& cm  = CommunityManager::instance();
    auto& crt = CertificationManager::instance();

    // Developer profiles
    auto dev1 = cm.registerDeveloper("alice_dev",   DeveloperRole::pluginAuthor,
                                      "Plugin author and Rust enthusiast", true);
    auto dev2 = cm.registerDeveloper("bob_student", DeveloperRole::student,
                                      "Learning Nexus IDE basics");
    auto dev3 = cm.registerDeveloper("nexus_admin", DeveloperRole::enterpriseAdmin,
                                      "Enterprise ops lead", true);

    assert(cm.allDevelopers().size() == 3);
    assert(dev1.verified && !dev2.verified);
    assert(cm.findDeveloper(dev1.profileId)->username == "alice_dev");
    assert(cm.findDeveloper("dev-nonexistent") == nullptr);

    // Reputation
    assert(cm.incrementReputation(dev1.profileId, 50));
    assert(cm.incrementReputation(dev1.profileId, 25));
    assert(cm.findDeveloper(dev1.profileId)->reputation == 75);
    assert(!cm.incrementReputation("dev-ghost", 10));

    // Forum posts
    auto post1 = cm.createPost(dev1.profileId, "How to publish a plugin?",
                                "I created my first plugin but can't find the publish button...",
                                "plugins");
    auto post2 = cm.createPost(dev2.profileId, "Error on workspace startup",
                                "Getting NEXUS_WORKSPACE_INIT_FAILED on Linux...",
                                "general");
    auto post3 = cm.createPost(dev3.profileId, "Best practice for RBAC at scale",
                                "Managing 2,000 users — what RBAC patterns work best?",
                                "enterprise");

    assert(cm.allPosts().size() == 3);
    assert(cm.postsByCategory("plugins").size()    == 1);
    assert(cm.postsByCategory("enterprise").size() == 1);

    assert(cm.upvotePost(post1.postId));
    assert(cm.upvotePost(post1.postId));
    assert(cm.upvotePost(post3.postId));
    assert(cm.allPosts()[0].upvotes == 2);

    assert(cm.markAnswered(post2.postId));
    assert(cm.allPosts()[1].answered);
    assert(!cm.markAnswered(post2.postId)); // already answered
    assert(!cm.upvotePost("post-ghost"));

    // Events
    auto evt1 = cm.createEvent("Nexus DevDay 2026",       "2026-09-15", "hackathon");
    auto evt2 = cm.createEvent("Plugin Workshop",          "2026-08-01", "workshop");
    auto evt3 = cm.createEvent("1.0.0 Release Webinar",   "2026-07-26", "webinar");
    assert(cm.allEvents().size() == 3);
    assert(evt1.type == "hackathon");

    // Certifications
    auto exam1 = crt.startExam("learner-001", CertLevel::beginner);
    assert(exam1.status == ExamStatus::inProgress);
    assert(crt.submitExam(exam1.attemptId, 88));
    assert(crt.findAttempt(exam1.attemptId)->status == ExamStatus::passed);
    assert(crt.findAttempt(exam1.attemptId)->score  == 88);

    auto cert1 = crt.issueCertificate("learner-001", CertLevel::beginner, "2026-07-27");
    assert(!cert1.credentialCode.empty());
    assert(cert1.credentialCode.find("NEXUS-") != std::string::npos);
    assert(cert1.valid);

    // Failed exam
    auto exam2 = crt.startExam("learner-002", CertLevel::professional);
    assert(crt.submitExam(exam2.attemptId, 60)); // below 75
    assert(crt.findAttempt(exam2.attemptId)->status == ExamStatus::failed);

    // Cannot resubmit
    assert(!crt.submitExam(exam2.attemptId, 90));

    // Retry
    auto exam3 = crt.startExam("learner-002", CertLevel::professional);
    assert(crt.submitExam(exam3.attemptId, 82));
    assert(crt.findAttempt(exam3.attemptId)->status == ExamStatus::passed);
    auto cert2 = crt.issueCertificate("learner-002", CertLevel::professional, "2026-07-27");

    assert(crt.passedCount()                         == 2);
    assert(crt.allAttempts().size()                  == 3);
    assert(crt.allCertificates().size()              == 2);
    assert(crt.certificatesFor("learner-001").size() == 1);
    assert(crt.certificatesFor("learner-002").size() == 1);
    assert(crt.certificatesFor("learner-999").empty());
    assert(crt.findAttempt("exam-ghost")     == nullptr);
    assert(crt.findCertificate("cert-ghost") == nullptr);

    // Enterprise exam with custom passing score
    auto exam4 = crt.startExam("learner-003", CertLevel::enterprise, 90);
    assert(crt.submitExam(exam4.attemptId, 89)); // below 90 → fail
    assert(crt.findAttempt(exam4.attemptId)->status == ExamStatus::failed);

    std::cout << " -> CommunityManager OK! (3 devs/reputation/3 posts/upvotes/answers/3 events)" << std::endl;
    std::cout << " -> CertificationManager OK! (4 exams: 2 passed/2 failed; 2 certs; retry; custom passing score)" << std::endl;

    // 4. EcosystemSearchEngine + SupportCenter ───────────────────────────
    std::cout << "[4/4] Testing EcosystemSearchEngine & SupportCenter..." << std::endl;
    auto& se = EcosystemSearchEngine::instance();
    auto& sc = SupportCenter::instance();

    // Index content across all scopes
    se.indexItem(pg1.pageId,   "Getting Started with Nexus IDE",
                               "beginner guide setup quickstart install",
                               SearchScope::documentation, {"beginner","setup"});
    se.indexItem(pg2.pageId,   "Plugin Development Guide",
                               "plugin sdk development publish marketplace",
                               SearchScope::documentation, {"plugin","sdk"});
    se.indexItem(api1.entryId, "WorkspaceManager::create C++ API",
                               "creates an isolated workspace WorkspaceConfig",
                               SearchScope::api, {"cpp","workspace"});
    se.indexItem(c1.courseId,  "Nexus IDE Fundamentals Course",
                               "beginner course hands-on lab workspace setup",
                               SearchScope::tutorials, {"course","beginner"});
    se.indexItem(c2.courseId,  "Advanced Nexus Development Course",
                               "plugins AI enterprise features deep-dive",
                               SearchScope::tutorials, {"course","advanced"});
    se.indexItem(post1.postId, "How to publish a plugin?",
                               "publish plugin marketplace first steps",
                               SearchScope::community, {"plugin","community"});

    assert(se.indexedItemCount() == 6);

    // Upsert: re-indexing existing item updates content
    se.indexItem(pg1.pageId, "Getting Started — Updated", "updated content", SearchScope::documentation);
    assert(se.indexedItemCount() == 6); // no duplicate

    // Search "plugin" — found in docs + community
    auto r1 = se.search("plugin");
    assert(r1.totalFound >= 2);
    assert(r1.searchTimeMs > 0.0);
    // Top result should have highest relevance
    assert(r1.results.front().relevanceScore >= r1.results.back().relevanceScore);

    // Search scoped to tutorials only
    auto r2 = se.search("beginner", SearchScope::tutorials);
    assert(r2.totalFound == 1);
    assert(r2.results[0].scope == SearchScope::tutorials);

    // Search scoped to API
    auto r3 = se.search("workspace", SearchScope::api);
    assert(r3.totalFound == 1);
    assert(r3.results[0].scope == SearchScope::api);

    // Empty query — returns all in scope
    auto r4 = se.search("", SearchScope::documentation);
    assert(r4.totalFound == 2); // pg1 + pg2 in doc scope

    // maxResults cap
    auto r5 = se.search("", SearchScope::all, 3);
    assert(r5.results.size() <= 3);

    // Support center — knowledge base
    auto kb1 = sc.publishArticle("How to reset your workspace",
                                  "Navigate to Settings → Workspace → Reset. Confirm in the dialog.",
                                  "workspace");
    auto kb2 = sc.publishArticle("Common installation errors",
                                  "If installer fails, check your system's disk space and permissions.",
                                  "installation");
    auto kb3 = sc.publishArticle("Configuring RBAC for large teams",
                                  "Use group policies and nested roles to manage 1000+ users efficiently.",
                                  "enterprise");

    assert(sc.allArticles().size() == 3);
    assert(sc.articlesByCategory("workspace").size()   == 1);
    assert(sc.articlesByCategory("enterprise").size()  == 1);
    assert(sc.articlesByCategory("nonexistent").empty());

    sc.recordArticleView(kb1.articleId);
    sc.recordArticleView(kb1.articleId);
    assert(sc.findArticle(kb1.articleId)->viewCount == 2);

    assert(sc.rateArticle(kb1.articleId, 4.8));
    assert(std::abs(sc.findArticle(kb1.articleId)->helpfulRating - 4.8) < 0.01);
    assert(!sc.rateArticle("kb-ghost", 5.0));

    // Support tickets lifecycle
    auto t1 = sc.openTicket("user-001", "Workspace won't start",
                             "Getting NEXUS_INIT_FAILED after last update.",
                             TicketPriority::high);
    auto t2 = sc.openTicket("user-002", "Plugin install hangs",
                             "The Git plugin installer freezes at 80%.",
                             TicketPriority::medium);
    auto t3 = sc.openTicket("user-003", "Feature request: dark mode hotkey",
                             "Would love a shortcut to toggle dark mode.",
                             TicketPriority::low);

    assert(sc.allTickets().size() == 3);
    assert(sc.ticketsByStatus(TicketStatus::open).size() == 3);

    assert(sc.assignTicket(t1.ticketId, "agent-sarah"));
    assert(sc.findTicket(t1.ticketId)->status     == TicketStatus::inProgress);
    assert(sc.findTicket(t1.ticketId)->assignedTo == "agent-sarah");
    assert(!sc.assignTicket(t1.ticketId, "agent-bob")); // already in progress

    assert(sc.resolveTicket(t1.ticketId, "Fixed by rolling back the workspace init patch."));
    assert(sc.findTicket(t1.ticketId)->status == TicketStatus::resolved);
    assert(!sc.findTicket(t1.ticketId)->resolution.empty());

    assert(sc.closeTicket(t1.ticketId));
    assert(sc.findTicket(t1.ticketId)->status == TicketStatus::closed);
    assert(!sc.closeTicket(t1.ticketId)); // already closed

    assert(sc.resolveTicket(t2.ticketId, "Identified as network timeout; workaround documented."));
    assert(sc.resolvedCount() == 2); // t1 (closed) + t2 (resolved)
    assert(sc.ticketsByStatus(TicketStatus::open).size() == 1); // only t3 remains open

    assert(sc.findTicket("tick-ghost") == nullptr);
    assert(sc.findArticle("kb-ghost")  == nullptr);

    std::cout << " -> EcosystemSearchEngine OK! (6 items; upsert; scoped/full search; relevance sort; maxResults)" << std::endl;
    std::cout << " -> SupportCenter OK! (3 KB articles/views/ratings; 3 tickets: assign/resolve/close lifecycle)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 194: DEVELOPER ECOSYSTEM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
