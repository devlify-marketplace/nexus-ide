cmake_minimum_required(VERSION 3.20)
project(NexusNativeCore VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE CORE_SOURCES "src/*.cpp")

add_library(nexus_core_static STATIC ${CORE_SOURCES})

add_executable(test_core_step1_full tests/test_core_step1_full.cpp)
target_link_libraries(test_core_step1_full PRIVATE nexus_core_static)
