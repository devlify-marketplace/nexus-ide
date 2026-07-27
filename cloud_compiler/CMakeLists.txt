cmake_minimum_required(VERSION 3.20)
project(nexus_cloud_compiler CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_cloud_compiler_static STATIC
    src/cloud_compiler_grid.cpp
)

add_executable(test_milestone210_cloud_compiler
    tests/test_milestone210_cloud_compiler.cpp
)

target_link_libraries(test_milestone210_cloud_compiler PRIVATE nexus_cloud_compiler_static)
