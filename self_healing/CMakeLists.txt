cmake_minimum_required(VERSION 3.20)
project(nexus_self_healing CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_self_healing_static STATIC
    src/build_interceptor.cpp
)

add_executable(test_milestone209_self_healing
    tests/test_milestone209_self_healing.cpp
)

target_link_libraries(test_milestone209_self_healing PRIVATE nexus_self_healing_static)
