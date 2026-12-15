import type { User } from "../domain/User";
import { Student } from "../domain/Student";
import { Teacher } from "../domain/Teacher";

export class authService {
  private users: Map<string, User>;
  constructor() { 
    this.users = new Map<string, User>(); 
  }
  authenticate(email: string): User | undefined { 
    return this.users.get(email); }
  registerStudent(id: string, name: string, email: string, matricule: string): Student {
    if (this.users.has(email)) throw new Error("This email is already registered.");
    const student = new Student(id, name, email, matricule);
    this.users.set(email, student);
    return student;
  }
  registerTeacher(id: string, name: string, email: string, department: string): Teacher {
    if (this.users.has(email)) throw new Error("This email is already registered.");
    const teacher = new Teacher(id, name, email, department);
    this.users.set(email, teacher);
    return teacher;
  }
}
