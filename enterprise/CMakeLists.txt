cmake_minimum_required(VERSION 3.20)
project(NexusEnterprisePlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE ENT_SRCS     "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS
    "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_enterprise_platform_static STATIC
    ${ENT_SRCS} ${NATIVE_CORE_SRCS})

# Legacy test (preserved for backward compatibility)
add_executable(test_phase17_enterprise tests/test_phase17_enterprise.cpp)
target_link_libraries(test_phase17_enterprise PRIVATE nexus_enterprise_platform_static)

# Milestone 186
add_executable(test_milestone186_enterprise tests/test_milestone186_enterprise.cpp)
target_link_libraries(test_milestone186_enterprise PRIVATE nexus_enterprise_platform_static)

# Milestone 187
add_executable(test_milestone187_security tests/test_milestone187_security.cpp)
target_link_libraries(test_milestone187_security PRIVATE nexus_enterprise_platform_static)

# Milestone 188
add_executable(test_milestone188_devops tests/test_milestone188_devops.cpp)
target_link_libraries(test_milestone188_devops PRIVATE nexus_enterprise_platform_static)

# Milestone 189 — Analytics
add_executable(test_milestone189_analytics tests/test_milestone189_analytics.cpp)
target_link_libraries(test_milestone189_analytics PRIVATE nexus_enterprise_platform_static)

# Milestone 190 — Enterprise Certification
add_executable(test_milestone190_certification tests/test_milestone190_certification.cpp)
target_link_libraries(test_milestone190_certification PRIVATE nexus_enterprise_platform_static)
