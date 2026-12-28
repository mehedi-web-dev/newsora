import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status: error.statusCode },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed.",
          details: error.flatten(),
        },
      },
      { status: 400 },
    );
  }

  // Mongoose duplicate key error
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    return NextResponse.json(
      {
        error: {
          code: "DUPLICATE_RESOURCE",
          message: "A record with the same unique identifier or slug already exists.",
        },
      },
      { status: 409 },
    );
  }

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    console.error("[Newsora API Error]", error);
  }

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: isProd
          ? "An unexpected server error occurred."
          : error instanceof Error
            ? error.message
            : "An unexpected server error occurred.",
      },
    },
    { status: 500 },
  );
}
