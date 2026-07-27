cmake_minimum_required(VERSION 3.20)
project(NexusLaunch VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE LAUNCH_SRCS "src/*.cpp")

add_library(nexus_launch_static STATIC ${LAUNCH_SRCS})

# Milestone 198
add_executable(test_milestone198_launch tests/test_milestone198_launch.cpp)
target_link_libraries(test_milestone198_launch PRIVATE nexus_launch_static)
