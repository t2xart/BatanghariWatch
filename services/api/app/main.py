from __future__ import annotations

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.routes import router as v1_router
from app.core.config import settings
from app.services.public_apis import PublicApiAggregator
from app.services.repository import ReportRepository


def create_app(
    sqlite_path: str | None = None,
    enable_live_public_apis: bool | None = None,
) -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Open-Source Multi-Hazard Watershed, Peatland Fire, Air Quality & River Turbidity "
            "Civic Intelligence API for Provinsi Jambi (Satu Data Ready + Live Public Internet APIs)."
        ),
        license_info={"name": "Apache 2.0", "url": "https://www.apache.org/licenses/LICENSE-2.0"},
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
        if isinstance(exc.detail, dict) and "code" in exc.detail:
            payload = {
                "error": {
                    "code": exc.detail["code"],
                    "message": exc.detail.get("message", "Permintaan tidak dapat diproses."),
                    "details": exc.detail.get("details"),
                }
            }
        else:
            payload = {
                "error": {
                    "code": f"HTTP_{exc.status_code}",
                    "message": str(exc.detail),
                }
            }
        return JSONResponse(status_code=exc.status_code, content=payload)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Data masukan tidak memenuhi skema validasi BatanghariWatch.",
                    "details": exc.errors(),
                }
            },
        )

    live_flag = (
        settings.enable_live_public_apis
        if enable_live_public_apis is None
        else enable_live_public_apis
    )
    app.state.database_url = settings.database_url
    app.state.report_repo = ReportRepository(sqlite_path or settings.sqlite_path)
    app.state.public_api_aggregator = PublicApiAggregator(
        cache_ttl_seconds=settings.public_api_cache_ttl_seconds,
        enabled=live_flag,
    )
    app.include_router(v1_router)
    return app


app = create_app()
