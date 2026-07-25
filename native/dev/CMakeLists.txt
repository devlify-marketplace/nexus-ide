cmake_minimum_required(VERSION 3.20)
project(NexusNativeDev VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include_directories(include)

file(GLOB_RECURSE DEV_SOURCES "src/*.cpp")

add_library(nexus_dev_static STATIC ${DEV_SOURCES})

add_executable(test_dev_platform tests/test_dev_platform.cpp)
target_link_libraries(test_dev_platform PRIVATE nexus_dev_static)
