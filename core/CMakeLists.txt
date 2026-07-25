cmake_minimum_required(VERSION 3.20)
project(NexusCoreFoundation VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE CORE_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_core_foundation_static STATIC ${CORE_SRCS} ${NATIVE_CORE_SRCS})

add_executable(test_phase1_core tests/test_phase1_core.cpp)
target_link_libraries(test_phase1_core PRIVATE nexus_core_foundation_static)

add_executable(bench_phase1_core benchmark/bench_phase1_core.cpp)
target_link_libraries(bench_phase1_core PRIVATE nexus_core_foundation_static)
