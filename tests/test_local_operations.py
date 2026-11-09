from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_local_operation_scripts_are_present_and_guard_destructive_actions() -> None:
    expected = {
        "demo.ps1": "SolutionBench demo is ready",
        "diagnose.ps1": "system/diagnostics",
        "backup.ps1": "checksums.sha256",
        "restore.ps1": "-Force",
        "offline.ps1": "Complete image export failed",
        "upgrade.ps1": "backup.ps1",
        "rollback.ps1": "restore.ps1",
    }
    for name, marker in expected.items():
        script = (ROOT / "scripts" / name).read_text(encoding="utf-8")
        assert marker in script


def test_deployment_profiles_are_declared() -> None:
    cpu = (ROOT / "infra" / "compose.cpu.yaml").read_text(encoding="utf-8")
    arm = (ROOT / "infra" / "compose.arm.yaml").read_text(encoding="utf-8")
    gpu = (ROOT / "infra" / "compose.gpu.yaml").read_text(encoding="utf-8")
    assert "local-cpu" in cpu
    assert "linux/arm64" in arm
    assert 'profiles: ["gpu"]' in gpu
    assert "nvidia" in gpu


def test_optional_api_token_is_wired_to_api_and_web() -> None:
    compose = (ROOT / "infra" / "compose.yaml").read_text(encoding="utf-8")
    dockerfile = (ROOT / "apps" / "web" / "Dockerfile").read_text(encoding="utf-8")
    nginx = (ROOT / "apps" / "web" / "nginx.conf").read_text(encoding="utf-8")
    transport = (ROOT / "apps" / "web" / "src" / "transport.ts").read_text(encoding="utf-8")
    assert "SOLUTIONBENCH_API_TOKEN" in compose
    assert "VITE_API_TOKEN" not in dockerfile
    assert "ARG SOLUTIONBENCH_API_TOKEN" not in dockerfile
    assert 'proxy_set_header Authorization "Bearer ${SOLUTIONBENCH_API_TOKEN}"' in nginx
    assert "Authorization" in transport
    assert "localStorage" not in transport
    assert "sessionStorage" not in transport


def test_complete_selection_demo_package_is_present() -> None:
    example = ROOT / "examples" / "selection-demo"
    for name in [
        "README.md",
        "task.json",
        "dataset.csv",
        "solution-http.yaml",
        "rubric.yaml",
        "plan.json",
    ]:
        assert (example / name).is_file()
    plan = (example / "plan.json").read_text(encoding="utf-8")
    assert '"decision_policy"' in plan
    assert '"execution_policy"' in plan
