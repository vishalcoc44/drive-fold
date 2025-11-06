// Simple in-memory database for OTPs and users
// In production, use a real database like PostgreSQL, MongoDB, etc.

interface OTPRecord {
  email: string
  otp: string
  expiresAt: Date
}

interface User {
  id: string
  email: string
  createdAt: Date
}

class InMemoryDB {
  private otps: Map<string, OTPRecord> = new Map()
  private users: Map<string, User> = new Map()

  // OTP methods
  saveOTP(email: string, otp: string, expiresInMinutes: number = 10): void {
    const expiresAt = new Date()
    expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes)
    
    this.otps.set(email.toLowerCase(), {
      email: email.toLowerCase(),
      otp,
      expiresAt,
    })
  }

  verifyOTP(email: string, otp: string): boolean {
    const record = this.otps.get(email.toLowerCase())
    
    if (!record) return false
    if (record.otp !== otp) return false
    if (new Date() > record.expiresAt) {
      this.otps.delete(email.toLowerCase())
      return false
    }

    this.otps.delete(email.toLowerCase())
    return true
  }

  // User methods
  createUser(email: string): User {
    const user: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: email.toLowerCase(),
      createdAt: new Date(),
    }
    
    this.users.set(email.toLowerCase(), user)
    return user
  }

  getUserByEmail(email: string): User | undefined {
    return this.users.get(email.toLowerCase())
  }

  getOrCreateUser(email: string): User {
    const existingUser = this.getUserByEmail(email)
    if (existingUser) return existingUser
    return this.createUser(email)
  }
}

export const db = new InMemoryDB()

