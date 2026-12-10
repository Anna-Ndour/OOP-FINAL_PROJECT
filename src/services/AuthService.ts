import type { Repository } from "../storage/Repository";
import type { User } from "../domain/User";

export type AuthResult = { ok: true; user: User } | { ok: false; reason: string };

export class AuthService {
  private readonly users: Repository<User>;

  public constructor(users: Repository<User>) {
    this.users = users;
  }

  public authenticate(email: string, password: string): AuthResult {
    const user = this.users.findAll().find((candidate) => candidate.getEmail() === email);
    if (user === undefined) return { ok: false, reason: "Account not found" };
    if (!user.checkPassword(password)) return { ok: false, reason: "Access denied" };
    if (user.getRole() !== "student") return { ok: false, reason: "Access denied: teacher account" };
    return { ok: true, user: user };
  }
}
