cmake_minimum_required(VERSION 3.20)
project(NexusUIPlatform VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(Qt6 COMPONENTS Widgets QUIET)
find_package(Qt5 COMPONENTS Widgets QUIET)

include_directories(include ${CMAKE_CURRENT_SOURCE_DIR}/../native/core/include)

file(GLOB_RECURSE UI_SRCS "src/*.cpp")
file(GLOB_RECURSE NATIVE_CORE_SRCS "${CMAKE_CURRENT_SOURCE_DIR}/../native/core/src/*.cpp")

add_library(nexus_ui_platform_static STATIC ${UI_SRCS} ${NATIVE_CORE_SRCS})

if(Qt6_FOUND)
    target_link_libraries(nexus_ui_platform_static PUBLIC Qt6::Widgets)
elseif(Qt5_FOUND)
    target_link_libraries(nexus_ui_platform_static PUBLIC Qt5::Widgets)
endif()

add_executable(test_milestones_1_200 tests/test_milestones_1_200.cpp)
target_link_libraries(test_milestones_1_200 PRIVATE nexus_ui_platform_static)
if(Qt6_FOUND)
    target_link_libraries(test_milestones_1_200 PRIVATE Qt6::Widgets)
elseif(Qt5_FOUND)
    target_link_libraries(test_milestones_1_200 PRIVATE Qt5::Widgets)
endif()
