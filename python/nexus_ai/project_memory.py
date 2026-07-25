from typing import List, Dict

class ProjectMemory:
    """Vector database indexer storing project embeddings and architectural context."""

    def __init__(self):
        self.memory_store: Dict[str, str] = {}

    def index_file(self, file_path: str, content: str) -> None:
        self.memory_store[file_path] = content

    def search_similar(self, query: str) -> List[str]:
        return [path for path in self.memory_store.keys() if query in path]
