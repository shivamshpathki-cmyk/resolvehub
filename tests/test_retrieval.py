import pytest
from backend.rag import vector


def test_vectors_reject_invalid_dimensions_and_nonfinite_values():
    with pytest.raises(ValueError):
        vector([0.0])
    with pytest.raises(ValueError):
        vector([float("nan")]*768)
    assert vector([0.0]*768).startswith("[0.0")
