from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.entities import Article, User
from app.services.ai_provider import get_ai_provider
from app.services.vector_store import vector_store

router = APIRouter(prefix="/api", tags=["chat"])


class ChatRequest(BaseModel):
    article_id: int
    prompt: str


@router.post("/chat/stream")
def stream_article_chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = db.query(Article).filter(Article.id == payload.article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    related = (
        db.query(Article)
        .filter(Article.category_id == article.category_id, Article.id != article.id)
        .limit(2)
        .all()
    )
    chroma_titles = vector_store.query_related(f"{article.title} {payload.prompt}", n_results=2)
    related_titles = list(dict.fromkeys([r.title for r in related] + chroma_titles))

    try:
        provider = get_ai_provider("gemini")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    def event_stream():
        try:
            for chunk in provider.stream_chat(
                article_title=article.title,
                article_excerpt=article.excerpt,
                user_prompt=payload.prompt,
                related_titles=related_titles,
            ):
                yield f"data: {chunk}\n\n"
        except Exception as exc:
            yield f"data: [AI Error: {str(exc)}]\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
