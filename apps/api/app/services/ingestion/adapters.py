from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime, timezone
import html
import re
import feedparser
import httpx


def clean_text(raw: str) -> str:
    """Decode HTML entities (e.g. &#8230;) and strip HTML tags."""
    if not raw:
        return ""
    unescaped = html.unescape(raw)
    stripped = re.sub(r"<[^>]+>", " ", unescaped)
    return re.sub(r"\s+", " ", stripped).strip()


@dataclass
class IngestedItem:
    title: str
    url: str
    excerpt: str
    published_at: datetime
    image_url: str | None = None
    licensed_full_text: str | None = None


class SourceAdapter(ABC):
    """Pluggable interface for RSS feeds and licensed news APIs."""

    @abstractmethod
    def fetch(self, source_url: str, allows_full_text: bool = False) -> list[IngestedItem]:
        raise NotImplementedError


class RSSAdapter(SourceAdapter):
    def fetch(self, source_url: str, allows_full_text: bool = False) -> list[IngestedItem]:
        with httpx.Client(timeout=5.0, follow_redirects=True) as client:
            resp = client.get(source_url)
            resp.raise_for_status()
            parsed = feedparser.parse(resp.text)
        items: list[IngestedItem] = []
        for entry in parsed.entries[:25]:
            excerpt = clean_text(getattr(entry, "summary", ""))[:500]
            title = clean_text(getattr(entry, "title", "Untitled"))
            img = None
            if getattr(entry, "media_content", None):
                img = entry.media_content[0].get("url")
            elif getattr(entry, "media_thumbnail", None):
                img = entry.media_thumbnail[0].get("url")
            elif getattr(entry, "enclosures", None):
                img = entry.enclosures[0].get("href")
            items.append(
                IngestedItem(
                    title=title,
                    url=getattr(entry, "link", ""),
                    excerpt=excerpt,
                    published_at=datetime.now(timezone.utc),
                    image_url=img,
                    licensed_full_text=excerpt if allows_full_text else None,
                )
            )
        return [i for i in items if i.url]


class LicensedAPIAdapter(SourceAdapter):
    """Adapter for licensed JSON news APIs. Never scrapes paywalled pages."""

    def fetch(self, source_url: str, allows_full_text: bool = False) -> list[IngestedItem]:
        with httpx.Client(timeout=10.0) as client:
            resp = client.get(source_url)
            resp.raise_for_status()
            data = resp.json()

        items: list[IngestedItem] = []
        for row in data.get("articles", [])[:25]:
            excerpt = (row.get("description") or "")[:500]
            full_text = row.get("content") if allows_full_text else None
            if row.get("url"):
                items.append(
                    IngestedItem(
                        title=row.get("title", "Untitled"),
                        url=row["url"],
                        excerpt=excerpt,
                        published_at=datetime.now(timezone.utc),
                        licensed_full_text=full_text,
                    )
                )
        return items
