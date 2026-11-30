import { z } from "zod";
import {
  EmailSignInSchema,
  EmailSignUpSchema,
  OAuthSignInSchema,
  GuestSignInSchema,
  PasswordResetRequestSchema,
  PasswordResetConfirmSchema,
  PasswordChangeSchema,
} from "./schemas";
import type {
  EmailSignInInput,
  EmailSignUpInput,
  OAuthSignInInput,
  GuestSignInInput,
  PasswordResetRequestInput,
  PasswordResetConfirmInput,
  PasswordChangeInput,
  AuthError,
} from "./types";

/**
 * Madam Cycle — Auth Validation Helpers
 * Pure utility functions for safe parsing, sanitization, and structured error extraction.
 */

export interface ValidationResult<T> {
  isValid: boolean;
  data?: T;
  errors?: Record<string, string>;
  firstError?: string;
}

function formatZodErrors<T>(error: z.ZodError<T>): { errors: Record<string, string>; firstError: string } {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".") || "root";
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }
  const firstError = error.issues[0]?.message || "Validation failed";
  return { errors, firstError };
}

export function validateSignIn(input: unknown): ValidationResult<EmailSignInInput> {
  const result = EmailSignInSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

export function validateSignUp(input: unknown): ValidationResult<EmailSignUpInput> {
  const result = EmailSignUpSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

export function validateOAuthSignIn(input: unknown): ValidationResult<OAuthSignInInput> {
  const result = OAuthSignInSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

export function validateGuestSignIn(input: unknown): ValidationResult<GuestSignInInput> {
  const result = GuestSignInSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

export function validatePasswordResetRequest(input: unknown): ValidationResult<PasswordResetRequestInput> {
  const result = PasswordResetRequestSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

export function validatePasswordResetConfirm(input: unknown): ValidationResult<PasswordResetConfirmInput> {
  const result = PasswordResetConfirmSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

export function validatePasswordChange(input: unknown): ValidationResult<PasswordChangeInput> {
  const result = PasswordChangeSchema.safeParse(input);
  if (!result.success) {
    const { errors, firstError } = formatZodErrors(result.error);
    return { isValid: false, errors, firstError };
  }
  return { isValid: true, data: result.data };
}

/**
 * Maps arbitrary authentication errors into a structured domain AuthError
 */
export function normalizeAuthError(err: unknown): AuthError {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = String((err as { code: string }).code);
    switch (code) {
      case "auth/email-already-in-use":
        return {
          code: "EMAIL_ALREADY_IN_USE",
          message: "An account with this email already exists. Try signing in.",
          field: "email",
        };
      case "auth/invalid-email":
        return {
          code: "INVALID_EMAIL",
          message: "Please enter a valid email address.",
          field: "email",
        };
      case "auth/weak-password":
        return {
          code: "WEAK_PASSWORD",
          message: "Password must be at least 6 characters.",
          field: "password",
        };
      case "auth/wrong-password":
      case "auth/invalid-credential":
      case "auth/user-not-found":
        return {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password. Please check your credentials.",
        };
      case "auth/operation-not-allowed":
        return {
          code: "OPERATION_NOT_ALLOWED",
          message: "Email/password authentication is not enabled in the Firebase console. We have initialized a secure local session for you.",
        };
      case "auth/popup-closed-by-user":
        return {
          code: "POPUP_CLOSED",
          message: "Sign-in popup was closed before completing.",
        };
      case "auth/network-request-failed":
        return {
          code: "NETWORK_ERROR",
          message: "Network error. Please check your internet connection.",
        };
      default:
        return {
          code: "UNKNOWN_ERROR",
          message: (err as { message?: string }).message || "Authentication failed.",
          originalError: err,
        };
    }
  }

  if (err instanceof Error) {
    return {
      code: "UNKNOWN_ERROR",
      message: err.message,
      originalError: err,
    };
  }

  return {
    code: "UNKNOWN_ERROR",
    message: "An unexpected authentication error occurred.",
  };
}
