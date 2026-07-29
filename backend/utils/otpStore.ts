export interface PendingUserRegistration {
  otp: string;
  firstName: string;
  lastName: string;
  email: string;
  hashedPassword: string;
  expiresAt: number;
}

export interface PendingPasswordReset {
  otp: string;
  email: string;
  expiresAt: number;
  resetToken?: string;
  verified?: boolean;
}

class OtpStore {
  private store = new Map<string, PendingUserRegistration>();
  private resetStore = new Map<string, PendingPasswordReset>();

  // Store OTP and pending user info for 10 minutes
  set(email: string, registration: PendingUserRegistration) {
    this.store.set(email.toLowerCase(), registration);
  }

  get(email: string): PendingUserRegistration | undefined {
    const data = this.store.get(email.toLowerCase());
    if (!data) return undefined;

    // Check expiration
    if (Date.now() > data.expiresAt) {
      this.store.delete(email.toLowerCase());
      return undefined;
    }
    return data;
  }

  delete(email: string) {
    this.store.delete(email.toLowerCase());
  }

  // Password reset store helpers
  setReset(email: string, resetData: PendingPasswordReset) {
    this.resetStore.set(email.toLowerCase(), resetData);
  }

  getReset(email: string): PendingPasswordReset | undefined {
    const data = this.resetStore.get(email.toLowerCase());
    if (!data) return undefined;

    if (Date.now() > data.expiresAt) {
      this.resetStore.delete(email.toLowerCase());
      return undefined;
    }
    return data;
  }

  deleteReset(email: string) {
    this.resetStore.delete(email.toLowerCase());
  }
}

export const otpStore = new OtpStore();
