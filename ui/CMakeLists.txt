cmake_minimum_required(VERSION 3.20)
project(NexusUIPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/ui/include)

file(GLOB_RECURSE UI_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_UI_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/ui/src/*.cpp")

add_library(nexus_ui_platform_static STATIC ${UI_SRCS} ${NATIVE_UI_SRCS})

add_executable(test_phase2_ui tests/test_phase2_ui.cpp)
target_link_libraries(test_phase2_ui PRIVATE nexus_ui_platform_static)
