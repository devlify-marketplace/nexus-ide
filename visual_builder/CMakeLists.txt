cmake_minimum_required(VERSION 3.20)
project(nexus_visual_builder CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_visual_builder_static STATIC
    src/visual_builder_canvas.cpp
)

add_executable(test_milestone211_visual_builder
    tests/test_milestone211_visual_builder.cpp
)

target_link_libraries(test_milestone211_visual_builder PRIVATE nexus_visual_builder_static)
