cmake_minimum_required(VERSION 3.20)
project(NexusNativeEditor VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE EDITOR_SOURCES "src/*.cpp")

add_library(nexus_editor_static STATIC ${EDITOR_SOURCES})

add_executable(test_editor_engine tests/test_editor_engine.cpp)
target_link_libraries(test_editor_engine PRIVATE nexus_editor_static)
