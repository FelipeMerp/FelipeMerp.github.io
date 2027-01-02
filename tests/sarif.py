"""Condiciones de publicación para los informes de CodeQL."""
import json
import os
from pathlib import Path

CATEGORY = "/language:javascript-typescript"


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def validate(report):
    require(isinstance(report, dict), "Documento SARIF incorrecto")
    require(report.get("version") == "2.1.0", "Versión SARIF inesperada")
    runs = report.get("runs")
    require(isinstance(runs, list) and runs, "Faltan ejecuciones")
    for run in runs:
        require(isinstance(run, dict), "Ejecución incorrecta")
        tool = run.get("tool")
        require(isinstance(tool, dict) and isinstance(tool.get("driver"), dict)
                and tool["driver"].get("name") == "CodeQL", "Generador inesperado")
        require(run.get("results") == [], "Resultados ausentes o alertas de CodeQL")
        details = run.get("automationDetails", {})
        require(isinstance(details, dict), "Metadatos de automatización incorrectos")
        if "id" in details:
            category = run["automationDetails"]["id"]
            require(isinstance(category, str) and (category == CATEGORY or category.startswith(CATEGORY + "/")),
                    "Categoría inesperada")
        invocations = run.get("invocations", [])
        require(isinstance(invocations, list), "Invocaciones incorrectas")
        for invocation in invocations:
            require(isinstance(invocation, dict) and invocation.get("executionSuccessful") is True and
                    invocation.get("exitCode", 0) == 0 and
                    not invocation.get("exitSignalName") and not invocation.get("exitSignalNumber"),
                    "Ejecución de CodeQL fallida o incompleta")
            for key in ("toolExecutionNotifications", "toolConfigurationNotifications"):
                notes = invocation.get(key, [])
                require(isinstance(notes, list), "Notificaciones incorrectas")
                for note in notes:
                    require(isinstance(note, dict) and note.get("level", "warning") in ("none", "note", "warning")
                            and "exception" not in note, "Error interno de CodeQL")


def check_directory(path):
    require(path and Path(path).is_dir(), "Falta el directorio SARIF")
    files = list(Path(path).rglob("*.sarif"))
    require(files, "CodeQL no generó informes")
    for file in files:
        validate(json.loads(file.read_text(encoding="utf-8-sig")))
    print(f"Informes de CodeQL verificados: {len(files)}")


if __name__ == "__main__":
    check_directory(os.getenv("REPORTS"))
