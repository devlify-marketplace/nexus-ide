cmake_minimum_required(VERSION 3.20)
project(NexusEcosystemPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE ECO_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_ecosystem_platform_static STATIC ${ECO_SRCS} ${NATIVE_CORE_SRCS})

add_executable(test_phase19_ecosystem tests/test_phase19_ecosystem.cpp)
target_link_libraries(test_phase19_ecosystem PRIVATE nexus_ecosystem_platform_static)
