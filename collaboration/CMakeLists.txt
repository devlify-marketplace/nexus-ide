cmake_minimum_required(VERSION 3.20)
project(NexusCollaborationPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE COLLAB_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_collaboration_platform_static STATIC ${COLLAB_SRCS} ${NATIVE_CORE_SRCS})

add_executable(test_phase12_collaboration tests/test_phase12_collaboration.cpp)
target_link_libraries(test_phase12_collaboration PRIVATE nexus_collaboration_platform_static)
