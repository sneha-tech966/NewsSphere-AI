from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.entities import Article, Bookmark, Collection, ReadingEvent, User

router = APIRouter(prefix="/api", tags=["user-data"])


class BookmarkTogglePayload(BaseModel):
    article_id: int
    collection_name: str = "UPSC"


class ReadingLogPayload(BaseModel):
    article_id: int
    mode: str = "quick"
    duration_seconds: int = 120


@router.get("/bookmarks")
def list_bookmarks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id)
        .order_by(Bookmark.created_at.desc())
        .all()
    )
    result = []
    for b in rows:
        art = db.query(Article).filter(Article.id == b.article_id).first()
        col = db.query(Collection).filter(Collection.id == b.collection_id).first() if b.collection_id else None
        if art:
            result.append(
                {
                    "collection": col.name if col else "UPSC",
                    "article": {
                        "id": art.id,
                        "title": art.title,
                        "url": art.url,
                        "image_url": art.image_url,
                        "excerpt": art.excerpt,
                        "category": art.category.name if art.category else "General",
                        "category_slug": art.category.slug if art.category else "general",
                        "publisher": art.source.name if art.source else "Wire",
                        "allows_full_text": bool(art.source.allows_full_text) if art.source else False,
                        "licensed_full_text": None,
                        "published_at": art.published_at.isoformat() if art.published_at else "",
                        "summary": None,
                    },
                }
            )
    return result


@router.post("/bookmarks/toggle")
def toggle_bookmark(
    payload: BookmarkTogglePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id, Bookmark.article_id == payload.article_id)
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False}

    col = (
        db.query(Collection)
        .filter(Collection.user_id == current_user.id, Collection.name == payload.collection_name)
        .first()
    )
    if not col:
        col = Collection(user_id=current_user.id, name=payload.collection_name)
        db.add(col)
        db.flush()

    db.add(Bookmark(user_id=current_user.id, article_id=payload.article_id, collection_id=col.id))
    db.commit()
    return {"saved": True}


@router.get("/reading-logs")
def list_reading_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(ReadingEvent)
        .filter(ReadingEvent.user_id == current_user.id)
        .order_by(ReadingEvent.created_at.desc())
        .all()
    )
    result = []
    for ev in rows:
        art = db.query(Article).filter(Article.id == ev.article_id).first()
        dt = ev.created_at or datetime.now(timezone.utc)
        result.append(
            {
                "articleId": ev.article_id,
                "category": art.category.name if art and art.category else "General",
                "minutes": max(1, ev.duration_seconds // 60),
                "date": dt.strftime("%Y-%m-%d"),
                "loggedAt": int(dt.timestamp() * 1000),
            }
        )
    return result


@router.post("/reading-logs")
def create_reading_log(
    payload: ReadingLogPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.add(
        ReadingEvent(
            user_id=current_user.id,
            article_id=payload.article_id,
            mode=payload.mode,
            duration_seconds=payload.duration_seconds,
            completed=True,
        )
    )
    db.commit()
    return {"status": "logged"}
