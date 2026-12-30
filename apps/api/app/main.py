from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.config import get_settings
from app.core.database import Base, engine, get_db
from app.models.entities import Category, User
from app.routers.articles import router as articles_router
from app.routers.chat import router as chat_router
from app.routers.quizzes import router as quizzes_router
from app.routers.settings import router as settings_router
from app.routers.timelines import router as timelines_router
from app.routers.user_data import router as user_data_router

settings = get_settings()

app = FastAPI(title=settings.APP_NAME, version="1.0.0")
app.include_router(articles_router)
app.include_router(chat_router)
app.include_router(settings_router)
app.include_router(timelines_router)
app.include_router(quizzes_router)
app.include_router(user_data_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set(settings.cors_origins_list + ["https://news-sphere-ai.vercel.app"])),
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    from app.core.database import SessionLocal
    from app.seed import CATEGORIES
    with SessionLocal() as db:
        for slug, name in CATEGORIES:
            if not db.query(Category).filter(Category.slug == slug).first():
                db.add(Category(slug=slug, name=name))
        db.commit()


@app.get("/health")
def healthcheck():
    return {"status": "ok", "app": settings.APP_NAME, "env": settings.APP_ENV}


@app.get("/api/me")
def read_current_user(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "clerk_id": current_user.clerk_id,
        "email": current_user.email,
        "display_name": current_user.display_name,
    }


@app.get("/api/categories")
def list_categories(db: Session = Depends(get_db)):
    return [{"id": c.id, "slug": c.slug, "name": c.name} for c in db.query(Category).all()]
