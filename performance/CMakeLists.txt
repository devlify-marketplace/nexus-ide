cmake_minimum_required(VERSION 3.20)
project(NexusPerformancePlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE PERF_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_performance_platform_static STATIC ${PERF_SRCS} ${NATIVE_CORE_SRCS})

add_executable(test_phase16_performance tests/test_phase16_performance.cpp)
target_link_libraries(test_phase16_performance PRIVATE nexus_performance_platform_static)
