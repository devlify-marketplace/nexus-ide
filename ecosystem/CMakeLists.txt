cmake_minimum_required(VERSION 3.20)
project(NexusEcosystem VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE ECOSYSTEM_SRCS "src/*.cpp")

add_library(nexus_ecosystem_static STATIC ${ECOSYSTEM_SRCS})

# Milestone 194
add_executable(test_milestone194_ecosystem tests/test_milestone194_ecosystem.cpp)
target_link_libraries(test_milestone194_ecosystem PRIVATE nexus_ecosystem_static)
