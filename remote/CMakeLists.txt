cmake_minimum_required(VERSION 3.20)
project(nexus_remote CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_library(nexus_remote_static STATIC
    src/remote_daemon_engine.cpp
    src/container_connector.cpp
)

add_executable(test_milestone205_remote_daemon
    tests/test_milestone205_remote_daemon.cpp
)
target_link_libraries(test_milestone205_remote_daemon PRIVATE nexus_remote_static)

add_executable(test_milestone206_container_connector
    tests/test_milestone206_container_connector.cpp
)
target_link_libraries(test_milestone206_container_connector PRIVATE nexus_remote_static)

