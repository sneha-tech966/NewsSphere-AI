from abc import ABC, abstractmethod
from typing import Iterator


class LLMProvider(ABC):
    """Unified interface for Mock, OpenAI, Anthropic, Gemini, xAI, Perplexity, Mistral, and Ollama."""

    @abstractmethod
    def stream_chat(
        self,
        article_title: str,
        article_excerpt: str,
        user_prompt: str,
        related_titles: list[str] | None = None,
    ) -> Iterator[str]:
        raise NotImplementedError


class MockAIProvider(LLMProvider):
    """Zero-key local AI provider that treats article text strictly as data and cites sources."""

    def stream_chat(
        self,
        article_title: str,
        article_excerpt: str,
        user_prompt: str,
        related_titles: list[str] | None = None,
    ) -> Iterator[str]:
        related_note = (
            f" Related coverage: {', '.join(related_titles[:2])}."
            if related_titles
            else ""
        )
        response = (
            f"Based on \"{article_title}\": {article_excerpt} "
            f"[Fact] This is grounded directly in the open article's reporting. "
            f"[Context] For your question (\"{user_prompt}\"), the key takeaway is how this "
            f"affects readers and policy.{related_note} "
            f"(AI-generated · Mock Provider)"
        )
        for word in response.split(" "):
            yield word + " "


def get_ai_provider(provider_name: str = "mock") -> LLMProvider:
    # Additional providers (OpenAI, Anthropic, Gemini, xAI, Perplexity, Mistral, Ollama)
    # plug into this same interface when user keys are configured in Settings.
    return MockAIProvider()
