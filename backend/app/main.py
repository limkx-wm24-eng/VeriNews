from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from .config import MAX_BODY_BYTES, Settings
from .schemas import ErrorResponse, HealthResponse, VerificationRequest, VerificationResponse
from .services.orchestrator import VerificationService, component_statuses


def get_verification_service() -> VerificationService:
    return VerificationService()


def error_response(status: int, code: str, message: str, fields: dict | None = None):
    return JSONResponse(
        status_code=status,
        content={"error": {"code": code, "message": message, "fields": fields or {}}},
    )


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings.from_env()
    app = FastAPI(title="VeriNews API", version="0.1.0", description="Stage 1 foundation. AI services are explicitly unavailable.")

    @app.middleware("http")
    async def request_limits(request: Request, call_next):
        if request.method == "POST" and request.url.path == "/api/verify":
            if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
                return error_response(415, "unsupported_media_type", "Submit financial text as a JSON request.")
            # Read a bounded stream before JSON parsing, including requests without Content-Length.
            body = bytearray()
            async for chunk in request.stream():
                body.extend(chunk)
                if len(body) > MAX_BODY_BYTES:
                    return error_response(413, "request_too_large", "The submitted request is too large.")
            request._body = bytes(body)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response

    @app.exception_handler(RequestValidationError)
    async def invalid_request(request: Request, exc: RequestValidationError):
        fields = {}
        for issue in exc.errors():
            field = str(issue["loc"][-1])
            if field in ("text", "article_url"):
                fields[field] = issue["msg"].removeprefix("Value error, ")
        return error_response(422, "validation_error", "Check your submission and try again.", fields)

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException):
        messages = {404: "The requested API route was not found.", 405: "This request method is not supported."}
        return error_response(exc.status_code, "http_error", messages.get(exc.status_code, "The request could not be completed."))

    @app.exception_handler(Exception)
    async def unexpected_error(request: Request, exc: Exception):
        return error_response(500, "internal_error", "The service could not complete your request. Please try again.")

    @app.get("/api/health", response_model=HealthResponse)
    async def health():
        return HealthResponse(components=component_statuses())

    @app.post("/api/verify", response_model=VerificationResponse, responses={
        413: {"model": ErrorResponse}, 415: {"model": ErrorResponse},
        422: {"model": ErrorResponse}, 500: {"model": ErrorResponse},
    })
    async def verify(request: VerificationRequest, service: VerificationService = Depends(get_verification_service)):
        return await service.verify(request)

    # Restrict browser cross-origin access to the explicitly configured local origins.
    app.add_middleware(
        CORSMiddleware, allow_origins=list(settings.allowed_origins),
        allow_methods=["GET", "POST"], allow_headers=["Content-Type"], allow_credentials=False,
    )
    return app


app = create_app()
