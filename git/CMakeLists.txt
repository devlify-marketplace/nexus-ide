cmake_minimum_required(VERSION 3.20)
project(NexusGitPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/dev/include)

file(GLOB_RECURSE GIT_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_DEV_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/dev/src/*.cpp")

add_library(nexus_git_platform_static STATIC ${GIT_SRCS} ${NATIVE_DEV_SRCS})

add_executable(test_phase6_git tests/test_phase6_git.cpp)
target_link_libraries(test_phase6_git PRIVATE nexus_git_platform_static)
