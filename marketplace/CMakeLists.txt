cmake_minimum_required(VERSION 3.20)
project(NexusMarketplace VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE MARKETPLACE_SRCS "src/*.cpp")

add_library(nexus_marketplace_static STATIC ${MARKETPLACE_SRCS})

# Milestone 193
add_executable(test_milestone193_marketplace tests/test_milestone193_marketplace.cpp)
target_link_libraries(test_milestone193_marketplace PRIVATE nexus_marketplace_static)
