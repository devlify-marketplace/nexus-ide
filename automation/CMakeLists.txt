cmake_minimum_required(VERSION 3.20)
project(NexusAutomationPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE AUTO_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_automation_platform_static STATIC ${AUTO_SRCS} ${NATIVE_CORE_SRCS})

add_executable(test_phase15_automation tests/test_phase15_automation.cpp)
target_link_libraries(test_phase15_automation PRIVATE nexus_automation_platform_static)
