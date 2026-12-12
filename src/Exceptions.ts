export const ErrorCodes = {
    VALIDATION_ERROR: "validation.error",
    UNAUTHORIZED: "auth.unauthorized",
    FORBIDDEN: "auth.forbidden",
    NOT_FOUND: "resource.not_found",
    CONFLICT: "resource.conflict",
    RATE_LIMITED: "rate_limited",
    INTERNAL: "internal.error",
    EXTERNAL_SERVICE: "external.service_error",
    TIMEOUT: "external.timeout",
    DATABASE: "database.error",
};

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

export interface ExceptionOptions {
    statusCode?: number;
    code?: ErrorCode | string;
    details?: unknown;
    cause?: unknown;
    retryable?: boolean;
    exposeMessage?: boolean;
    isOperational?: boolean;
}

export class Exception extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly details?: unknown;
    readonly retryable: boolean;
    readonly exposeMessage: boolean;
    readonly isOperational: boolean;

    constructor(message: string, options: ExceptionOptions = {}) {
        super(message, options.cause === undefined ? undefined : { cause: options.cause });

        this.name = new.target.name;
        this.statusCode = options.statusCode ?? 500;
        this.code = options.code ?? ErrorCodes.INTERNAL;
        this.details = options.details;
        this.retryable = options.retryable ?? false;
        this.exposeMessage = options.exposeMessage ?? false;
        this.isOperational = options.isOperational ?? true;

        Error.captureStackTrace(this, new.target);
    }
}

export class ValidationError extends Exception {
    constructor(message = "Validation failed", details?: unknown, options?: ExceptionOptions) {
        super(message, {
            statusCode: 400,
            code: ErrorCodes.VALIDATION_ERROR,
            details,
            exposeMessage: true,
            ...options,
        });
    }
}

export class UnauthorizedError extends Exception {
    constructor(message = "Authentication required", options?: ExceptionOptions) {
        super(message, {
            statusCode: 401,
            code: ErrorCodes.UNAUTHORIZED,
            exposeMessage: true,
            ...options,
        });
    }
}

export class ForbiddenError extends Exception {
    constructor(message = "Access denied", options?: ExceptionOptions) {
        super(message, {
            statusCode: 403,
            code: ErrorCodes.FORBIDDEN,
            exposeMessage: true,
            ...options,
        });
    }
}

export class NotFoundError extends Exception {
    constructor(
        message = "Not Found",
        details?: unknown,
        options?: ExceptionOptions,
        statusCode: number = 404,
    ) {
        super(message, {
            statusCode,
            code: ErrorCodes.NOT_FOUND,
            details,
            exposeMessage: true,
            ...options,
        });
    }
}

export class ConflictError extends Exception {
    constructor(message = "Conflict", details?: unknown, options?: ExceptionOptions) {
        super(message, {
            statusCode: 409,
            code: ErrorCodes.CONFLICT,
            details,
            exposeMessage: true,
            ...options,
        });
    }
}

export class RateLimitedError extends Exception {
    constructor(message = "Too many requests", options?: ExceptionOptions) {
        super(message, {
            statusCode: 429,
            code: ErrorCodes.RATE_LIMITED,
            exposeMessage: true,
            ...options,
        });
    }
}

export class InternalError extends Exception {
    constructor(message = "Internal server error", options?: ExceptionOptions) {
        super(message, {
            statusCode: 500,
            code: ErrorCodes.INTERNAL,
            exposeMessage: false,
            ...options,
        });
    }
}

export class DatabaseError extends Exception {
    constructor(message = "Database error", options?: ExceptionOptions) {
        super(message, {
            statusCode: 500,
            code: ErrorCodes.DATABASE,
            exposeMessage: false,
            ...options,
        });
    }
}

export class ExternalServiceError extends Exception {
    constructor(message = "External service error", options?: ExceptionOptions) {
        super(message, {
            statusCode: 502,
            code: ErrorCodes.EXTERNAL_SERVICE,
            exposeMessage: false,
            ...options,
        });
    }
}

export class TimeoutError extends Exception {
    constructor(message = "Operation timed out", options?: ExceptionOptions) {
        super(message, {
            statusCode: 504,
            code: ErrorCodes.TIMEOUT,
            retryable: true,
            exposeMessage: false,
            ...options,
        });
    }
}
