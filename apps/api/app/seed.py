from datetime import date, datetime, timezone
from sqlalchemy.orm import Session

from app.core.database import Base, SessionLocal, engine
from app.models.entities import (
    Article,
    Category,
    Collection,
    Preference,
    Quiz,
    Source,
    Streak,
    Summary,
    Timeline,
    TimelineEvent,
    User,
)

CATEGORIES = [
    ("india", "India"),
    ("world", "World"),
    ("business", "Business"),
    ("economy", "Economy"),
    ("technology", "Technology"),
    ("ai", "AI"),
    ("science", "Science"),
    ("health", "Health"),
    ("education", "Education"),
    ("environment", "Environment"),
    ("sports", "Sports"),
    ("entertainment", "Entertainment"),
    ("editorials", "Editorials"),
    ("opinion", "Opinion"),
]


def seed_database(db: Session) -> None:
    # 1. Categories
    cat_map: dict[str, Category] = {}
    for slug, name in CATEGORIES:
        cat = db.query(Category).filter(Category.slug == slug).first()
        if not cat:
            cat = Category(slug=slug, name=name)
            db.add(cat)
            db.flush()
        cat_map[slug] = cat

    # 2. Demo user + preferences + streak + collections
    user = db.query(User).filter(User.clerk_id == "demo_user_001").first()
    if not user:
        user = User(
            clerk_id="demo_user_001",
            email="demo@newssphere.ai",
            display_name="Demo Reader",
        )
        db.add(user)
        db.flush()

        db.add(
            Preference(
                user_id=user.id,
                interests=["economy", "ai", "science", "india"],
                daily_minutes=10,
                language="en",
                theme="light",
                font_size="medium",
                ai_provider="mock",
            )
        )
        db.add(Streak(user_id=user.id, current_streak=3, longest_streak=7, last_read_date=date.today()))
        for cname in ["UPSC", "Finance", "Weekend Reading"]:
            db.add(Collection(user_id=user.id, name=cname))

    # 3. Sample sources
    source = db.query(Source).filter(Source.name == "NewsSphere Sample Wire").first()
    if not source:
        source = Source(
            name="NewsSphere Sample Wire",
            adapter_type="rss",
            url="https://example.com/rss",
            allows_full_text=True,
            is_active=True,
        )
        db.add(source)
        db.flush()

    # 4. Sample articles + summaries + quiz
    sample_articles = [
        {
            "slug": "economy",
            "title": "Why central banks are pausing rate cuts this quarter",
            "url": "https://example.com/articles/central-banks-pause-rates",
            "excerpt": "Core inflation cooled to 4.1%, giving policymakers room to watch food supply chains before easing further.",
            "quick": "• Benchmark rate held steady at 6.5%\n• Core inflation eased to 4.1%\n• Food price volatility remains the key watchpoint",
            "detailed": "Central bank policymakers voted to keep interest rates unchanged this quarter. While core inflation has moderated steadily, uneven rainfall and supply-chain pressures in food staples keep headline inflation sensitive.",
        },
        {
            "slug": "ai",
            "title": "Open-weight climate models cut forecast errors by 18%",
            "url": "https://example.com/articles/open-weight-climate-models",
            "excerpt": "Researchers released a lightweight atmospheric model that runs on regional weather stations.",
            "quick": "• 18% lower 72-hour rainfall forecast error\n• Runs on single-GPU regional servers\n• Open-weight license for public meteorological agencies",
            "detailed": "A consortium of atmospheric scientists published an open-weight forecasting model trained on 40 years of reanalysis data, enabling faster localized storm warnings.",
        },
    ]

    for item in sample_articles:
        art = db.query(Article).filter(Article.url == item["url"]).first()
        if not art:
            art = Article(
                source_id=source.id,
                category_id=cat_map[item["slug"]].id,
                title=item["title"],
                url=item["url"],
                excerpt=item["excerpt"],
                licensed_full_text=item["detailed"],
                published_at=datetime.now(timezone.utc),
            )
            db.add(art)
            db.flush()

            db.add(
                Summary(
                    article_id=art.id,
                    language="en",
                    quick_summary=item["quick"],
                    detailed_explanation=item["detailed"],
                    provider_used="mock",
                )
            )
            db.add(
                Quiz(
                    article_id=art.id,
                    questions=[
                        {
                            "question": f"What is the key takeaway of '{item['title']}'?",
                            "options": [
                                item["excerpt"],
                                "Unrelated market speculation",
                                "No policy or scientific impact",
                            ],
                            "answer_index": 0,
                            "explanation": "The article highlights this core finding directly.",
                        }
                    ],
                )
            )

    # 5. Sample timeline
    if not db.query(Timeline).filter(Timeline.slug == "digital-public-infra-2026").first():
        tl = Timeline(
            slug="digital-public-infra-2026",
            title="Digital Public Infrastructure Expansion",
            description="How open digital rails expanded across credit, health, and education.",
        )
        db.add(tl)
        db.flush()
        db.add_all(
            [
                TimelineEvent(
                    timeline_id=tl.id,
                    event_date=date(2026, 1, 15),
                    title="Draft framework published",
                    summary="Initial interoperability standards released for public comment.",
                    source_name="NewsSphere Sample Wire",
                    source_url="https://example.com/timeline/1",
                ),
                TimelineEvent(
                    timeline_id=tl.id,
                    event_date=date(2026, 6, 10),
                    title="Pilot launched in 4 sectors",
                    summary="Regional banks and universities joined the open verification pilot.",
                    source_name="NewsSphere Sample Wire",
                    source_url="https://example.com/timeline/2",
                ),
            ]
        )

    db.commit()


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        seed_database(session)
    print("Seeded NewsSphere AI database successfully.")
