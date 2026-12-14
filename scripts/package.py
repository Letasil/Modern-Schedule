"""Package the integration at the archive root expected by HACS."""
import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", type=Path)
output = parser.parse_args().archive
repo = Path(__file__).resolve().parents[1]
integration = repo / "custom_components" / "modern_schedule"
manifest = json.loads((integration / "manifest.json").read_text())
package = json.loads((repo / "package.json").read_text())
hacs = json.loads((repo / "hacs.json").read_text())
assert manifest["version"] == package["version"]
assert manifest["domain"] == integration.name
assert hacs["zip_release"] and hacs["filename"] == output.name
with ZipFile(output, "w", ZIP_DEFLATED) as archive:
    for source in sorted(integration.rglob("*")):
        relative = source.relative_to(integration)
        if source.is_file() and all(not part.startswith(".") and part != "__pycache__" for part in relative.parts):
            archive.write(source, relative.as_posix())
    archive.write(repo / "LICENSE", "LICENSE")
with ZipFile(output) as archive:
    assert archive.testzip() is None
    assert {"__init__.py", "manifest.json", "frontend/panel.js", "frontend/style.css"} <= set(archive.namelist())
