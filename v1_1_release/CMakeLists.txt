cmake_minimum_required(VERSION 3.20)
project(nexus_v1_1_release CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_v1_1_release_static STATIC
    src/release_certification.cpp
)

add_executable(test_milestone208_release
    tests/test_milestone208_release.cpp
)

target_link_libraries(test_milestone208_release PRIVATE nexus_v1_1_release_static)
