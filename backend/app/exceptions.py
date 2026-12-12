"""Domain exception hierarchy translated into uniform JSON HTTP errors by main.py."""

class AppError(Exception):
    """Base domain exception mapped to a consistent HTTP JSON error response."""

    status_code: int = 400

    def __init__(self, detail: str) -> None:
        self.detail = detail
        super().__init__(detail)


class BadRequestError(AppError):
    status_code = 400


class ForbiddenError(AppError):
    status_code = 403


class NotFoundError(AppError):
    status_code = 404
