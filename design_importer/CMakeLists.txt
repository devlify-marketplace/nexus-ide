cmake_minimum_required(VERSION 3.20)
project(nexus_design_importer CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_design_importer_static STATIC
    src/design_importer_pipeline.cpp
)

add_executable(test_milestone213_design_importer
    tests/test_milestone213_design_importer.cpp
)

target_link_libraries(test_milestone213_design_importer PRIVATE nexus_design_importer_static)
