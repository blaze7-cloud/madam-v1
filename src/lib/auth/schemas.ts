import { z } from "zod";

/**
 * Madam Cycle — Authentication & Identity Zod Schemas
 * Comprehensive runtime validation schemas for authentication, credentials,
 * sessions, identity federation, and onboarding handshakes.
 */

// ==========================================
// 1. Primitive & Field Level Building Blocks
// ==========================================

export const EmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Please enter a valid email address")
  .max(255, "Email cannot exceed 255 characters");

export const PasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password cannot exceed 128 characters");

export const StrongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password cannot exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const DisplayNameSchema = z
  .string()
  .trim()
  .min(1, "Display name cannot be empty")
  .max(50, "Display name cannot exceed 50 characters")
  .optional();

export const UserIdSchema = z
  .string()
  .min(1, "User ID is required")
  .max(128, "User ID is too long");

// ==========================================
// 2. Authentication Providers & Roles
// ==========================================

export const AuthProviderTypeSchema = z.enum([
  "password",
  "google.com",
  "apple.com",
  "anonymous",
  "custom",
]);

export const UserRoleSchema = z.enum([
  "member",
  "premium",
  "guest",
  "administrator",
]);

export const AuthStatusSchema = z.enum([
  "unauthenticated",
  "authenticated",
  "anonymous",
  "authenticating",
  "error",
]);

// ==========================================
// 3. User Identity & Profile Schemas
// ==========================================

export const AuthUserSchema = z.object({
  uid: UserIdSchema,
  email: z.string().email().nullable(),
  displayName: z.string().nullable(),
  photoURL: z.string().url().nullable().optional(),
  emailVerified: z.boolean().default(false),
  isAnonymous: z.boolean().default(false),
  providerId: AuthProviderTypeSchema.default("password"),
  role: UserRoleSchema.default("member"),
  phoneNumber: z.string().nullable().optional(),
  createdAt: z.string().datetime().optional(),
  lastLoginAt: z.string().datetime().optional(),
});

export const UserPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("light"),
  notificationsEnabled: z.boolean().default(true),
  dailyReminderTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)").default("08:00"),
  passcodeLockEnabled: z.boolean().default(false),
  biometricsEnabled: z.boolean().default(false),
  dataSharingOptIn: z.boolean().default(false),
});

// ==========================================
// 4. Sign-in & Sign-up Schemas
// ==========================================

export const EmailSignInSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  rememberMe: z.boolean().default(true),
});

export const EmailSignUpSchema = z
  .object({
    email: EmailSchema,
    password: PasswordSchema,
    confirmPassword: z.string().optional(),
    displayName: DisplayNameSchema,
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms of service and privacy policy",
    }).optional().default(true),
  })
  .refine(
    (data) => {
      if (data.confirmPassword !== undefined) {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export const OAuthSignInSchema = z.object({
  provider: z.enum(["google.com", "apple.com"]),
  redirectUrl: z.string().url().optional(),
  scopes: z.array(z.string()).optional(),
});

export const GuestSignInSchema = z.object({
  temporaryDisplayName: z.string().optional().default("Guest Member"),
  deviceIdentifier: z.string().optional(),
});

// ==========================================
// 5. Password Lifecycle Schemas
// ==========================================

export const PasswordResetRequestSchema = z.object({
  email: EmailSchema,
});

export const PasswordResetConfirmSchema = z
  .object({
    oobCode: z.string().min(1, "Reset code is required"),
    newPassword: PasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const PasswordChangeSchema = z
  .object({
    currentPassword: PasswordSchema,
    newPassword: PasswordSchema,
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "New passwords do not match",
    path: ["confirmNewPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

// ==========================================
// 6. Session & Token Schemas
// ==========================================

export const AuthSessionSchema = z.object({
  user: AuthUserSchema,
  accessToken: z.string().min(1, "Access token is required"),
  refreshToken: z.string().optional(),
  expiresAt: z.number().int().positive(),
  issuedAt: z.number().int().positive(),
});

export const SessionUpgradeSchema = z.object({
  anonymousUid: UserIdSchema,
  targetEmail: EmailSchema,
  targetPassword: PasswordSchema,
  displayName: DisplayNameSchema,
});

// ==========================================
// 7. Onboarding & Integration Handshake
// ==========================================

export const AuthOnboardingHandshakeSchema = z.object({
  userId: UserIdSchema,
  isNewUser: z.boolean(),
  hasCompletedOnboarding: z.boolean().default(false),
  email: z.string().email().nullable(),
  displayName: z.string().nullable(),
  initialPreferences: UserPreferencesSchema.optional(),
  redirectPath: z.string().default("/"),
});

// ==========================================
// 8. Auth Error & Validation Payload Schemas
// ==========================================

export const AuthErrorCodeSchema = z.enum([
  "INVALID_CREDENTIALS",
  "USER_NOT_FOUND",
  "EMAIL_ALREADY_IN_USE",
  "WEAK_PASSWORD",
  "INVALID_EMAIL",
  "TOO_MANY_REQUESTS",
  "POPUP_CLOSED",
  "NETWORK_ERROR",
  "OPERATION_NOT_ALLOWED",
  "SESSION_EXPIRED",
  "UNAUTHORIZED",
  "UNKNOWN_ERROR",
]);

export const AuthErrorSchema = z.object({
  code: AuthErrorCodeSchema,
  message: z.string(),
  field: z.string().optional(),
  originalError: z.unknown().optional(),
});
