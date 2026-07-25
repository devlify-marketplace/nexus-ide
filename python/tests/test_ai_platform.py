import unittest
from nexus_ai.local_llm import LocalLLMManager
from nexus_ai.voice_assistant import VoiceAssistant
from nexus_ai.project_memory import ProjectMemory
from nexus_ai.swarm_orchestrator import SwarmOrchestrator

class TestAIPlatform(unittest.TestCase):

    def test_local_llm(self):
        llm = LocalLLMManager()
        self.assertTrue(llm.load_model())
        code = llm.generate_code("Create main function")
        self.assertIn("generatedFunction", code)

    def test_voice_assistant(self):
        va = VoiceAssistant()
        text = va.speech_to_text(b"AUDIO_DATA")
        self.assertIn("Refactor", text)
        tts_bytes = va.text_to_speech("Hello Nexus")
        self.assertGreater(len(tts_bytes), 0)

    def test_project_memory(self):
        mem = ProjectMemory()
        mem.index_file("src/main.cpp", "int main() {}")
        matches = mem.search_similar("main")
        self.assertEqual(len(matches), 1)

    def test_swarm_orchestrator(self):
        swarm = SwarmOrchestrator()
        res = swarm.dispatch_task("Audit security")
        self.assertEqual(len(res), 15)
        self.assertIn("Security", res)

if __name__ == "__main__":
    unittest.main()
