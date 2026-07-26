cmake_minimum_required(VERSION 3.20)
project(NexusCloudPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE CLOUD_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_cloud_platform_static STATIC ${CLOUD_SRCS} ${NATIVE_CORE_SRCS})

# Legacy test (preserved for backward compatibility)
add_executable(test_phase9_cloud tests/test_phase9_cloud.cpp)
target_link_libraries(test_phase9_cloud PRIVATE nexus_cloud_platform_static)

# Milestone 176
add_executable(test_milestone176_cloud_foundation tests/test_milestone176_cloud_foundation.cpp)
target_link_libraries(test_milestone176_cloud_foundation PRIVATE nexus_cloud_platform_static)

# Milestone 177
add_executable(test_milestone177_cloud_workspaces tests/test_milestone177_cloud_workspaces.cpp)
target_link_libraries(test_milestone177_cloud_workspaces PRIVATE nexus_cloud_platform_static)

# Milestone 178
add_executable(test_milestone178_collaboration tests/test_milestone178_collaboration.cpp)
target_link_libraries(test_milestone178_collaboration PRIVATE nexus_cloud_platform_static)

# Milestone 179
add_executable(test_milestone179_remote_dev tests/test_milestone179_remote_dev.cpp)
target_link_libraries(test_milestone179_remote_dev PRIVATE nexus_cloud_platform_static)

# Milestone 180
add_executable(test_milestone180_cloud_certification tests/test_milestone180_cloud_certification.cpp)
target_link_libraries(test_milestone180_cloud_certification PRIVATE nexus_cloud_platform_static)
