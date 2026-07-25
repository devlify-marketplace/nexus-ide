cmake_minimum_required(VERSION 3.20)
project(NexusMasterIntegration VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(
    ${CMAKE_CURRENT_SOURCE_DIR}/core/include
    ${CMAKE_CURRENT_SOURCE_DIR}/ui/include
    ${CMAKE_CURRENT_SOURCE_DIR}/editor/include
    ${CMAKE_CURRENT_SOURCE_DIR}/dev/include
)

add_subdirectory(core)
add_subdirectory(ui)
add_subdirectory(editor)
add_subdirectory(dev)

add_executable(test_master_integration tests/test_master_integration.cpp)
target_link_libraries(test_master_integration PRIVATE
    nexus_core_static
    nexus_ui_static
    nexus_editor_static
    nexus_dev_static
)
