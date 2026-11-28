"""Real Home Assistant tests for the fork's features (config flow, entry setup).

Kept apart from tests/ (upstream's fast stub-based suite) because these need
pytest-homeassistant-custom-component. Run from the repo root:
    .venv-ha/bin/python -m pytest tests_ha
"""

import pytest

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield
