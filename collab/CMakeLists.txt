cmake_minimum_required(VERSION 3.20)
project(nexus_collab CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_collab_static STATIC
    src/crdt_engine.cpp
)

add_executable(test_milestone207_crdt_engine
    tests/test_milestone207_crdt_engine.cpp
)

target_link_libraries(test_milestone207_crdt_engine PRIVATE nexus_collab_static)
