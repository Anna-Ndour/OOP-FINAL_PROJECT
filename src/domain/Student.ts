import { User } from "./User";

export class Student extends User {
  public constructor(id: string, name: string, email: string, password: string) {
    super(id, name, email, password, "student");
  }
}
