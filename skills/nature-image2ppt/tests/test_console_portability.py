from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from support import SCRIPTS, image2ppt_runtime_script, write_json


class ConsolePortabilityTests(unittest.TestCase):
    def test_runtime_errors_preserve_chinese_paths_on_legacy_windows_codepage(self) -> None:
        with tempfile.TemporaryDirectory() as name:
            run = Path(name)
            write_json(run / "deck_manifest.json", {"output": "../输出.pptx"})
            write_json(run / "page_jobs.json", {"pages": []})
            # Both errors occur before any deck build or network request.
            cases = [
                ("finalize_deck_run.py", [], "Final output must stay inside run directory: ../输出.pptx"),
                (
                    "paddle_text_hints.py",
                    ["--source", "输入.png", "--token", "unused"],
                    f"Missing source image: {run.resolve() / '输入.png'}",
                ),
            ]
            for script, args, expected in cases:
                with self.subTest(script=script):
                    result = subprocess.run(
                        [sys.executable, str(image2ppt_runtime_script(script)), str(run), *args],
                        env={**os.environ, "PYTHONIOENCODING": "cp1252"},
                        capture_output=True,
                    )
                    self.assertEqual(result.returncode, 1)
                    self.assertIn(expected, result.stderr.decode("utf-8"))

    def test_page_qa_json_is_ascii_safe_on_legacy_windows_codepage(self) -> None:
        with tempfile.TemporaryDirectory() as name:
            page = Path(name) / "中文页面"
            page.mkdir()
            env = os.environ.copy()
            env["PYTHONIOENCODING"] = "cp1252"
            result = subprocess.run(
                [sys.executable, str(SCRIPTS / "run_image2ppt_qa.py"), str(page)],
                env=env,
                capture_output=True,
                check=False,
            )
            self.assertEqual(result.returncode, 2, result.stderr.decode("utf-8", errors="replace"))
            report = json.loads(result.stdout.decode("ascii"))
            self.assertEqual(report["page_dir"], str(page.resolve()))


if __name__ == "__main__":
    unittest.main()
