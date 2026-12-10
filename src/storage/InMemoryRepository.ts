import type { Identifiable } from "../domain/Identifiable";
import type { Repository } from "./Repository";
export class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private readonly items = new Map<string, T>();
  public save(entity: T): void { this.items.set(entity.getId(), entity); }
  public findById(id: string): T | undefined { return this.items.get(id); }
  public findAll(): T[] { return [...this.items.values()]; }
  public delete(id: string): void { this.items.delete(id); }
}
