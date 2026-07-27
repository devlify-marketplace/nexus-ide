cmake_minimum_required(VERSION 3.20)
project(nexus_web_portal CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_web_portal_static STATIC
    src/web_portal_container.cpp
)

add_executable(test_milestone215_web_portal
    tests/test_milestone215_web_portal.cpp
)

target_link_libraries(test_milestone215_web_portal PRIVATE nexus_web_portal_static)
