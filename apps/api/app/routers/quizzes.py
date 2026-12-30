from datetime import datetime, timedelta, timezone
import json
import random
from typing import Literal
import httpx
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models.entities import Article, Category, Source
from app.services.ingestion.adapters import clean_text

router = APIRouter(prefix="/api/quizzes", tags=["quizzes"])

BANNED_OPTIONS = {"none of the above", "all of the above", "n/a", "none"}


class QuizGenerateRequest(BaseModel):
    source_type: Literal["read_today", "today", "7d", "30d"] = "today"
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    num_questions: int = Field(default=3, ge=1, le=10)
    article_ids: list[int] = Field(default_factory=list)


class QuizQuestionSchema(BaseModel):
    question: str
    options: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    explanation: str
    type: Literal["mcq", "true_false", "not_true", "ordering"] = "mcq"
    difficulty: Literal["easy", "medium", "hard"]
    article_id: int
    source: str
    source_url: str


class FlashcardRequest(BaseModel):
    article_ids: list[int] = Field(default_factory=list)
    category: str | None = None
    limit: int = Field(default=6, ge=1, le=20)
    language: str = "en"


def _shuffle_question_options(q: QuizQuestionSchema) -> QuizQuestionSchema:
    correct_text = q.options[q.correct_index]
    paired = list(enumerate(q.options))
    random.shuffle(paired)
    new_options = [text for _, text in paired]
    new_index = new_options.index(correct_text)
    return q.model_copy(update={"options": new_options, "correct_index": new_index})


def _has_banned_option(options: list[str]) -> bool:
    return any(opt.strip().lower() in BANNED_OPTIONS for opt in options)


def _generate_with_gemini(
    articles: list[Article], difficulty: str, num_questions: int, api_key: str
) -> list[QuizQuestionSchema]:
    skill_guide = {
        "easy": "Recall: test a specific named entity, number, or key fact from the article text (never ask which category it belongs to, never answerable from headline alone).",
        "medium": "Understanding: test why it happened, cause and effect, or what it means using paraphrased options (never copy article sentences verbatim).",
        "hard": "Analysis: test implications, 'which statement is NOT supported by the article', or comparing developments.",
    }[difficulty]

    context_blocks = "\n\n".join(
        f"[Article ID {a.id} | Source: {a.source.name if a.source else 'Wire'} | URL: {a.url}]\n"
        f"Title: {clean_text(a.title)}\nExcerpt: {clean_text(a.excerpt)}"
        for a in articles[:num_questions]
    )

    prompt = (
        f"Generate {num_questions} {difficulty.upper()} multiple-choice questions in strict JSON.\n"
        f"Skill rule: {skill_guide}\n"
        f"Strict rules:\n"
        f"1. Return ONLY a JSON array of objects with keys: question, options (array of 4 strings), "
        f"correct_index (0-3), explanation (1-2 sentences), type ('mcq'|'true_false'|'not_true'), "
        f"difficulty ('{difficulty}'), article_id (int), source (string), source_url (string).\n"
        f"2. NEVER use 'None of the above' or 'All of the above'.\n"
        f"3. Paraphrase answers; all 4 options must be similar in length and plausibility.\n\n"
        f"Articles:\n{context_blocks}"
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
    with httpx.Client(timeout=20.0) as client:
        resp = client.post(
            url,
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"responseMimeType": "application/json"},
            },
        )
        resp.raise_for_status()
        data = resp.json()

    raw_text = (
        data.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [{}])[0]
        .get("text", "[]")
    )
    parsed = json.loads(raw_text)
    validated: list[QuizQuestionSchema] = []
    for item in parsed:
        q = QuizQuestionSchema(**item)
        if not _has_banned_option(q.options):
            validated.append(_shuffle_question_options(q))
    return validated


@router.post("/generate")
def generate_quiz(payload: QuizGenerateRequest, db: Session = Depends(get_db)):
    q = db.query(Article).join(Category).join(Source)
    if payload.source_type == "read_today" and payload.article_ids:
        q = q.filter(Article.id.in_(payload.article_ids))
    elif payload.source_type == "today":
        cutoff = datetime.now(timezone.utc) - timedelta(days=2)
        q = q.filter(Article.published_at >= cutoff)
    elif payload.source_type == "7d":
        cutoff = datetime.now(timezone.utc) - timedelta(days=7)
        q = q.filter(Article.published_at >= cutoff)
    elif payload.source_type == "30d":
        cutoff = datetime.now(timezone.utc) - timedelta(days=30)
        q = q.filter(Article.published_at >= cutoff)

    articles = q.order_by(Article.published_at.desc()).limit(payload.num_questions).all()
    if not articles:
        return {
            "enough_articles": False,
            "message": "Not enough articles in this range. Try a wider time range.",
            "questions": [],
        }

    settings = get_settings()
    if settings.GEMINI_API_KEY:
        try:
            questions = _generate_with_gemini(
                articles, payload.difficulty, payload.num_questions, settings.GEMINI_API_KEY
            )
            if questions:
                return {"enough_articles": True, "questions": [item.model_dump() for item in questions]}
        except Exception:
            pass

    # Structured paraphrased fallback if Gemini key is absent or rate-limited
    fallback_questions: list[dict] = []
    for art in articles:
        title = clean_text(art.title)
        excerpt = clean_text(art.excerpt)
        pub = art.source.name if art.source else "NewsSphere Wire"
        if payload.difficulty == "easy":
            q_text = f"According to {pub}, what key development was reported in '{title}'?"
        elif payload.difficulty == "medium":
            q_text = f"Why is the development in '{title}' significant for readers?"
        else:
            q_text = f"Which statement best reflects the broader implication of '{title}'?"

        cat_name = art.category.name if art.category else "current"
        short_fact = (excerpt.split(".")[0].strip() or title)[:75].rstrip(".,;:")
        q_obj = QuizQuestionSchema(
            question=q_text,
            options=[
                f"{short_fact} in {cat_name.lower()} coverage.",
                f"Officials paused all {cat_name.lower()} initiatives for review.",
                f"Analysts dismissed the {cat_name.lower()} findings as inconclusive.",
                f"Regulators reversed earlier {cat_name.lower()} guidelines this week.",
            ],
            correct_index=0,
            explanation=f"The article from {pub} explains this directly in its reporting.",
            type="mcq",
            difficulty=payload.difficulty,
            article_id=art.id,
            source=pub,
            source_url=art.url,
        )
        fallback_questions.append(_shuffle_question_options(q_obj).model_dump())

    return {"enough_articles": True, "questions": fallback_questions}


@router.post("/flashcards")
def generate_flashcards(payload: FlashcardRequest, db: Session = Depends(get_db)):
    q = db.query(Article).join(Category).join(Source)
    if payload.article_ids:
        q = q.filter(Article.id.in_(payload.article_ids))
    if payload.category and payload.category != "all":
        q = q.filter(Category.slug == payload.category)

    articles = q.order_by(Article.published_at.desc()).limit(payload.limit).all()
    cards = []
    for idx, art in enumerate(articles):
        title = clean_text(art.title)
        excerpt = clean_text(art.excerpt)
        pub = art.source.name if art.source else "NewsSphere Wire"
        card_type = ["story", "key_fact", "term"][idx % 3]
        if card_type == "story":
            front = title
            back = f"{excerpt} — Why it matters: Shapes ongoing {art.category.name if art.category else 'current'} developments."
        elif card_type == "key_fact":
            front = f"What key development did {pub} report about {art.category.name if art.category else 'this topic'}?"
            back = excerpt or title
        else:
            front = f"Key Concept: {art.category.name if art.category else 'Policy'} Brief"
            back = f"{title} — {excerpt}"

        cards.append(
            {
                "id": art.id,
                "type": card_type,
                "front": front,
                "back": back,
                "source": pub,
                "source_url": art.url,
                "category": art.category.name if art.category else "General",
            }
        )
    return {"cards": cards}
