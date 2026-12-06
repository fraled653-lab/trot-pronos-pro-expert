from scoring import score_runner


def test_insufficient_data_does_not_invent_score():
    result = score_runner({"recent_form_score": 70})
    assert result["status"] == "insufficient_data"
    assert result["score"] is None


def test_exploratory_score_requires_multiple_signals():
    result = score_runner({
        "recent_form_score": 80,
        "driver_score": 60,
        "trainer_score": 70,
    })
    assert result["status"] == "exploratory"
    assert 0 <= result["score"] <= 100
    assert "probabilité" in result["message"]
