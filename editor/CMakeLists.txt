cmake_minimum_required(VERSION 3.20)
project(NexusEditorEngine VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/editor/include)

file(GLOB_RECURSE EDITOR_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_EDITOR_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/editor/src/*.cpp")

add_library(nexus_editor_engine_static STATIC ${EDITOR_SRCS} ${NATIVE_EDITOR_SRCS})

add_executable(test_phase3_editor tests/test_phase3_editor.cpp)
target_link_libraries(test_phase3_editor PRIVATE nexus_editor_engine_static)
