FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim

WORKDIR /app

COPY pyproject.toml uv.lock ./
COPY src ./src
COPY tests ./tests

RUN uv sync --frozen

ENTRYPOINT ["uv", "run", "--no-sync", "bovine-preprocess"]
CMD ["run", "--data-dir", "/data"]
