cmake_minimum_required(VERSION 3.20)
project(nexus_v2_0_release CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_v2_0_release_static STATIC
    src/release_certification_v2.cpp
)

add_executable(test_milestone216_v2_release
    tests/test_milestone216_v2_release.cpp
)

target_link_libraries(test_milestone216_v2_release PRIVATE nexus_v2_0_release_static)
