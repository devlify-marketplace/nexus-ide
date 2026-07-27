cmake_minimum_required(VERSION 3.20)
project(NexusValidation VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE VALIDATION_SRCS "src/*.cpp")

add_library(nexus_validation_static STATIC ${VALIDATION_SRCS})

# Milestone 197
add_executable(test_milestone197_final tests/test_milestone197_final.cpp)
target_link_libraries(test_milestone197_final PRIVATE nexus_validation_static)
