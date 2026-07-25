cmake_minimum_required(VERSION 3.20)
project(NexusSampleDesktopApp VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Qt6 REQUIRED COMPONENTS Widgets)

add_executable(NexusSampleDesktopApp main.cpp)
target_link_libraries(NexusSampleDesktopApp PRIVATE Qt6::Widgets)
