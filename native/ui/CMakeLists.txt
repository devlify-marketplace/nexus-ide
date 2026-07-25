cmake_minimum_required(VERSION 3.20)
project(NexusNativeUI VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE UI_SOURCES "src/*.cpp")

add_library(nexus_ui_static STATIC ${UI_SOURCES})

add_executable(test_desktop_engine tests/test_desktop_engine.cpp)
target_link_libraries(test_desktop_engine PRIVATE nexus_ui_static)
