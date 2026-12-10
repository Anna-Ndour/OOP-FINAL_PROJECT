import type { Identifiable } from "../domain/Identifiable";

export interface Repository<T extends Identifiable> {
  save(entity: T): void;
  findById(id: string): T | undefined;
  findAll(): T[];
  delete(id: string): void;
}
