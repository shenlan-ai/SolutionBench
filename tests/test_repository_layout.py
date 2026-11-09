from pathlib import Path

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]


def test_governance_files_exist() -> None:
    relative_paths = (
        "AGENTS.md",
        "LICENSE",
        "README.md",
        "acceptance/registry.yaml",
        "acceptance/traceability.yaml",
        "docs/decisions/technical-decision-register.md",
        "openspec/config.yaml",
    )
    assert all((REPOSITORY_ROOT / relative_path).is_file() for relative_path in relative_paths)


def test_monorepo_roots_exist() -> None:
    relative_paths = ("apps", "packages", "runners", "openspec", "acceptance", "docs", "infra")
    assert all((REPOSITORY_ROOT / relative_path).is_dir() for relative_path in relative_paths)
