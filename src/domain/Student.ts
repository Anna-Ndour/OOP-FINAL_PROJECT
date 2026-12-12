import { User } from "./User";

export class Student extends User {
  private matricule: string;
  constructor(id: string, name: string, email: string, matricule: string) {
    super(id, name, email);
    this.matricule = matricule;
  }
  getMatricule(): string { return this.matricule; }
  getRole(): string { return "Student"; }
}
