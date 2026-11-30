import { z } from "zod";
import {
  EmailSchema,
  PasswordSchema,
  StrongPasswordSchema,
  DisplayNameSchema,
  UserIdSchema,
  AuthProviderTypeSchema,
  UserRoleSchema,
  AuthStatusSchema,
  AuthUserSchema,
  UserPreferencesSchema,
  EmailSignInSchema,
  EmailSignUpSchema,
  OAuthSignInSchema,
  GuestSignInSchema,
  PasswordResetRequestSchema,
  PasswordResetConfirmSchema,
  PasswordChangeSchema,
  AuthSessionSchema,
  SessionUpgradeSchema,
  AuthOnboardingHandshakeSchema,
  AuthErrorCodeSchema,
  AuthErrorSchema,
} from "./schemas";

/**
 * Madam Cycle — Inferred Auth Type Definitions
 * Generated dynamically from Zod schemas for end-to-end type safety.
 */

// Primitives & Enums
export type Email = z.infer<typeof EmailSchema>;
export type Password = z.infer<typeof PasswordSchema>;
export type DisplayName = z.infer<typeof DisplayNameSchema>;
export type UserId = z.infer<typeof UserIdSchema>;
export type AuthProviderType = z.infer<typeof AuthProviderTypeSchema>;
export type UserRole = z.infer<typeof UserRoleSchema>;
export type AuthStatus = z.infer<typeof AuthStatusSchema>;

// User & Preferences
export type AuthUser = z.infer<typeof AuthUserSchema>;
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

// Credentials & Forms
export type EmailSignInInput = z.infer<typeof EmailSignInSchema>;
export type EmailSignUpInput = z.infer<typeof EmailSignUpSchema>;
export type OAuthSignInInput = z.infer<typeof OAuthSignInSchema>;
export type GuestSignInInput = z.infer<typeof GuestSignInSchema>;

// Password Management
export type PasswordResetRequestInput = z.infer<typeof PasswordResetRequestSchema>;
export type PasswordResetConfirmInput = z.infer<typeof PasswordResetConfirmSchema>;
export type PasswordChangeInput = z.infer<typeof PasswordChangeSchema>;

// Sessions & Tokens
export type AuthSession = z.infer<typeof AuthSessionSchema>;
export type SessionUpgradeInput = z.infer<typeof SessionUpgradeSchema>;

// Onboarding & Handshakes
export type AuthOnboardingHandshake = z.infer<typeof AuthOnboardingHandshakeSchema>;

// Error Handling
export type AuthErrorCode = z.infer<typeof AuthErrorCodeSchema>;
export type AuthError = z.infer<typeof AuthErrorSchema>;

/**
 * Standard Result envelope for functional auth operations
 */
export type AuthResult<T = void> =
  | { success: true; data: T; error?: never }
  | { success: false; error: AuthError; data?: never };
