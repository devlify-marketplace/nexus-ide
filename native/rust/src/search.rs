/**
 * @nexus/native — High-Performance Native Search Engine (Rust)
 *
 * Implements multi-threaded regex, literal, and symbol search algorithms
 * running in parallel over workspace file lists.
 */

use rayon::prelude::*;
use regex::RegexBuilder;
use std::fs;
use std::path::Path;
use serde::{Serialize, Deserialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchMatch {
    pub file_path: String,
    pub line_number: usize,
    pub line_content: String,
}

pub struct RustSearchEngine;

impl RustSearchEngine {
    /** Execute regular expression search over a list of file paths in parallel */
    pub fn regex_search(query: &str, file_paths: &[String], case_sensitive: bool) -> Vec<SearchMatch> {
        let regex = match RegexBuilder::new(query)
            .case_insensitive(!case_sensitive)
            .build()
        {
            Ok(r) => r,
            Err(_) => return Vec::new(), // Invalid regex pattern
        };

        // Parallel iteration using Rayon
        file_paths
            .par_iter()
            .flat_map(|path_str| {
                let path = Path::new(path_str);
                if !path.exists() || !path.is_file() {
                    return Vec::new();
                }

                let content = match fs::read_to_string(path) {
                    Ok(c) => c,
                    Err(_) => return Vec::new(),
                };

                let mut matches = Vec::new();
                for (i, line) in content.lines().enumerate() {
                    if regex.is_match(line) {
                        matches.push(SearchMatch {
                            file_path: path_str.clone(),
                            line_number: i + 1,
                            line_content: line.trim().to_string(),
                        });
                    }
                }
                matches
            })
            .collect()
    }

    /** Execute literal string search (much faster, skips regex engines) */
    pub fn literal_search(query: &str, file_paths: &[String], case_sensitive: bool) -> Vec<SearchMatch> {
        let query_lower = query.to_lowercase();

        file_paths
            .par_iter()
            .flat_map(|path_str| {
                let path = Path::new(path_str);
                if !path.exists() || !path.is_file() {
                    return Vec::new();
                }

                let content = match fs::read_to_string(path) {
                    Ok(c) => c,
                    Err(_) => return Vec::new(),
                };

                let mut matches = Vec::new();
                for (i, line) in content.lines().enumerate() {
                    let matches_condition = if case_sensitive {
                        line.contains(query)
                    } else {
                        line.to_lowercase().contains(&query_lower)
                    };

                    if matches_condition {
                        matches.push(SearchMatch {
                            file_path: path_str.clone(),
                            line_number: i + 1,
                            line_content: line.trim().to_string(),
                        });
                    }
                }
                matches
            })
            .collect()
    }
}
