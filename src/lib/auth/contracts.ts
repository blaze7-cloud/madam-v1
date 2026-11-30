import type {
  AuthUser,
  AuthSession,
  EmailSignInInput,
  EmailSignUpInput,
  OAuthSignInInput,
  GuestSignInInput,
  PasswordResetRequestInput,
  PasswordResetConfirmInput,
  PasswordChangeInput,
  SessionUpgradeInput,
  AuthResult,
  AuthOnboardingHandshake,
} from "./types";

/**
 * Madam Cycle — Auth Service & Subsystem Contracts
 * Defines decoupled interfaces for authenticators, storage engines,
 * session managers, and observer events.
 */

// ==========================================
// 1. Core Authentication Service Contract
// ==========================================

export interface IAuthService {
  /**
   * Authenticate with email and password
   */
  signInWithEmail(credentials: EmailSignInInput): Promise<AuthResult<AuthUser>>;

  /**
   * Register a new user with email and password
   */
  signUpWithEmail(payload: EmailSignUpInput): Promise<AuthResult<AuthUser>>;

  /**
   * Authenticate with an OAuth provider (e.g. Google, Apple)
   */
  signInWithOAuth(payload: OAuthSignInInput): Promise<AuthResult<AuthUser>>;

  /**
   * Create an anonymous guest session
   */
  signInAsGuest(payload?: GuestSignInInput): Promise<AuthResult<AuthUser>>;

  /**
   * Upgrade an anonymous guest session into a permanent email account
   */
  upgradeGuestAccount(payload: SessionUpgradeInput): Promise<AuthResult<AuthUser>>;

  /**
   * Send a password reset email
   */
  requestPasswordReset(payload: PasswordResetRequestInput): Promise<AuthResult<void>>;

  /**
   * Confirm password reset with an out-of-band code
   */
  confirmPasswordReset(payload: PasswordResetConfirmInput): Promise<AuthResult<void>>;

  /**
   * Change current user's password
   */
  changePassword(payload: PasswordChangeInput): Promise<AuthResult<void>>;

  /**
   * Sign out the active user
   */
  signOut(): Promise<AuthResult<void>>;

  /**
   * Retrieve the current active user synchronously or from cache
   */
  getCurrentUser(): AuthUser | null;

  /**
   * Retrieve active session info
   */
  getSession(): Promise<AuthSession | null>;
}

// ==========================================
// 2. Session & Token Storage Contract
// ==========================================

export interface ISessionStorage {
  saveSession(session: AuthSession): Promise<void>;
  getSession(): Promise<AuthSession | null>;
  clearSession(): Promise<void>;
  hasValidSession(): Promise<boolean>;
}

// ==========================================
// 3. Onboarding Bridge Contract
// ==========================================

export interface IAuthOnboardingBridge {
  /**
   * Evaluates if user needs to be routed to Onboarding vs Homepage
   */
  resolveUserDestination(user: AuthUser): Promise<AuthOnboardingHandshake>;

  /**
   * Marks user onboarding state as completed
   */
  markOnboardingCompleted(userId: string): Promise<void>;
}

// ==========================================
// 4. Auth Event Subscriptions & Observer Contract
// ==========================================

export type AuthEventType =
  | "SIGNED_IN"
  | "SIGNED_OUT"
  | "USER_UPDATED"
  | "SESSION_EXPIRED"
  | "AUTH_ERROR"
  | "ONBOARDING_REQUIRED";

export interface AuthEventPayload {
  type: AuthEventType;
  user: AuthUser | null;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export type AuthEventListener = (event: AuthEventPayload) => void;

export interface IAuthEventDispatcher {
  subscribe(listener: AuthEventListener): () => void;
  emit(event: AuthEventPayload): void;
}
