cmake_minimum_required(VERSION 3.20)
project(NexusQuality VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE QUALITY_SRCS "src/*.cpp")

add_library(nexus_quality_static STATIC ${QUALITY_SRCS})

# Milestone 196
add_executable(test_milestone196_qa tests/test_milestone196_qa.cpp)
target_link_libraries(test_milestone196_qa PRIVATE nexus_quality_static)
