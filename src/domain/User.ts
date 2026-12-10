import type { Identifiable } from "./Identifiable";

export type Role = "student" | "teacher";

export abstract class User implements Identifiable {
  private readonly id: string;
  private readonly name: string;
  private readonly email: string;
  private readonly password: string;
  private readonly role: Role;

  protected constructor(id: string, name: string, email: string, password: string, role: Role) {
    if (!id.trim() || !email.trim()) throw new Error("User ID and email are required.");
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role;
  }

  public getId(): string {
    return this.id;
  }

  public getName(): string {
    return this.name;
  }

  public getEmail(): string {
    return this.email;
  }

  public getRole(): Role {
    return this.role;
  }

  // Tell, don't ask: the password is never exposed.
  public checkPassword(entered: string): boolean {
    return entered === this.password;
  }
}
