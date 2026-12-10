import { User } from "./User";

export class Teacher extends User {
  public constructor(id: string, name: string, email: string, password: string) {
    super(id, name, email, password, "teacher");
  }
}
