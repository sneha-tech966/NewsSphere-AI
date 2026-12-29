from app.routers.quizzes import QuizQuestionSchema, _has_banned_option, _shuffle_question_options


def test_quiz_schema_and_banned_options():
    q = QuizQuestionSchema(
        question="What did the central bank announce regarding repo rates?",
        options=[
            "It held the benchmark rate steady at 6.5%",
            "It cut rates by 100 basis points",
            "It suspended all bond auctions",
            "It pegged the currency to gold",
        ],
        correct_index=0,
        explanation="The report states the committee voted to hold the rate steady.",
        type="mcq",
        difficulty="easy",
        article_id=1,
        source="Sample Wire",
        source_url="https://example.com/1",
    )
    assert not _has_banned_option(q.options)
    assert _has_banned_option(["A", "B", "None of the above", "D"])

    shuffled = _shuffle_question_options(q)
    assert shuffled.options[shuffled.correct_index] == "It held the benchmark rate steady at 6.5%"
