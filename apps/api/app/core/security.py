import base64
import hashlib
import ipaddress
import socket
from urllib.parse import urlparse
from cryptography.fernet import Fernet

from app.core.config import get_settings


def _get_fernet() -> Fernet:
    raw = get_settings().ENCRYPTION_KEY.encode("utf-8")
    digest = hashlib.sha256(raw).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_secret(plaintext: str) -> str:
    return _get_fernet().encrypt(plaintext.encode("utf-8")).decode("utf-8")


def decrypt_secret(ciphertext: str) -> str:
    return _get_fernet().decrypt(ciphertext.encode("utf-8")).decode("utf-8")


def validate_ollama_url(url: str) -> str:
    """
    Validate that an Ollama URL is a safe http/https server-reachable address.
    Blocks loopback, private, link-local, and metadata IPs to prevent SSRF.
    """
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Ollama URL must use http:// or https:// with a valid hostname.")

    hostname = parsed.hostname.lower()
    if hostname in ("localhost", "127.0.0.1", "::1", "0.0.0.0"):
        raise ValueError("Unsafe internal address blocked for Ollama URL.")

    try:
        ip = ipaddress.ip_address(hostname)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
            raise ValueError("Unsafe private or metadata IP blocked for Ollama URL.")
    except ValueError as exc:
        if "blocked" in str(exc):
            raise
        # Hostname (not a literal IP): resolve and check
        try:
            resolved = socket.gethostbyname(hostname)
            ip = ipaddress.ip_address(resolved)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                raise ValueError("Resolved Ollama host points to a blocked internal IP.")
        except socket.gaierror:
            pass

    return url.strip()
