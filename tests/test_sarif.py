import json
import tempfile
import unittest
from pathlib import Path
from sarif import validate, check_directory

clean = {"tool": {"driver": {"name": "CodeQL"}}, "results": []}
ok = {"executionSuccessful": True}
report = {"version": "2.1.0", "runs": [clean]}


class Reports(unittest.TestCase):
    def test_valid(self):
        validate(report)
        validate(dict(report, runs=[dict(clean, invocations=[ok], automationDetails={
            "id": "/language:javascript-typescript/"})]))

    def test_invalid(self):
        for bad in [None, {}, dict(report, runs=[{}]), dict(report, runs=[{"tool": clean["tool"]}]), dict(report, runs=[]), dict(report, version="2.0.0")]:
            with self.assertRaises(ValueError):
                validate(bad)
        for changes in [{"automationDetails": []}, {"results": None}, {"results": [{}]},
                        {"tool": {"driver": {"name": "Unknown"}}},
                        {"automationDetails": {"id": "/language:python"}},
                        {"invocations": [{}]}, {"invocations": [ok, {"executionSuccessful": False}]},
                        {"invocations": [dict(ok, exitCode=1)]},
                        *[{"invocations": [{**ok, key: [{"level": "error"}]}]}
                          for key in ("toolExecutionNotifications", "toolConfigurationNotifications")]]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                validate(dict(report, runs=[clean, {**clean, **changes}]))

    def test_directory(self):
        with tempfile.TemporaryDirectory() as root:
            with self.assertRaises(ValueError):
                check_directory(root)
            Path(root, "first.sarif").write_text(json.dumps(report))
            check_directory(root)
            Path(root, "second.sarif").write_text("{")
            with self.assertRaises(ValueError):
                check_directory(root)


if __name__ == "__main__":
    unittest.main()
