import gzip
import hashlib
import json
from typing import Any

from fastapi import Request, Response
from fastapi.encoders import jsonable_encoder


def compress_response(data: Any, request: Request | None = None) -> Response:
    """Compress data and return it as a FastAPI Response with appropriate headers.

    When ``request`` is provided, the response carries a strong ``ETag``
    (derived from the serialized payload) and honours ``If-None-Match`` with a
    ``304 Not Modified``. Large, rarely-changing payloads such as the component
    registry then cost a single round trip on repeat visits instead of a full
    re-download.
    """
    json_data = json.dumps(jsonable_encoder(data)).encode("utf-8")

    etag = f'"{hashlib.md5(json_data, usedforsecurity=False).hexdigest()}"'
    base_headers = {"ETag": etag, "Cache-Control": "no-cache", "Vary": "Accept-Encoding"}

    if request is not None:
        if_none_match = request.headers.get("if-none-match")
        if if_none_match and etag in {tag.strip() for tag in if_none_match.split(",")}:
            return Response(status_code=304, headers=base_headers)

    compressed_data = gzip.compress(json_data, compresslevel=6)

    return Response(
        content=compressed_data,
        media_type="application/json",
        headers={
            **base_headers,
            "Content-Encoding": "gzip",
            "Content-Length": str(len(compressed_data)),
        },
    )
