import { User } from "./User";

export class Teacher extends User {
  private department: string;
  constructor(id: string, name: string, email: string, department: string) {
    super(id, name, email);
    this.department = department;
  }
  getDepartment(): string { return this.department; }
  getRole(): string { return "Teacher"; }
}
