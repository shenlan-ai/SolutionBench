ARG GO_IMAGE=golang:1.26.11-alpine
FROM ${GO_IMAGE} AS build

WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY tests/mock-provider/main.go ./tests/mock-provider/main.go
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/mock-provider ./tests/mock-provider

FROM alpine:3.22
RUN apk add --no-cache ca-certificates
COPY --from=build /out/mock-provider /usr/local/bin/mock-provider
RUN addgroup -S mock && adduser -S -G mock mock
USER mock
EXPOSE 8000
ENTRYPOINT ["/usr/local/bin/mock-provider"]
