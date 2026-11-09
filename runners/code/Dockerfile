FROM python:3.14-slim
ARG VERSION=dev
LABEL org.opencontainers.image.version=$VERSION

RUN useradd --create-home --uid 10001 runner
WORKDIR /app
COPY runners/code/pyproject.toml /app/pyproject.toml
COPY runners/code/README.md /app/README.md
COPY runners/code/src /app/src
RUN pip install --no-cache-dir /app
RUN mkdir -p /run/solutionbench && chown -R runner:runner /run/solutionbench
ENTRYPOINT ["python", "-s", "-m", "solutionbench_runner.service_main"]
