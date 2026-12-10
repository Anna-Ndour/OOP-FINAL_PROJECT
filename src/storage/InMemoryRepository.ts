import type { Identifiable } from "../domain/Identifiable";
import type { Repository } from "./Repository";

export class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private readonly entities: Map<string, T>;

  public constructor() {
    this.entities = new Map<string, T>();
  }

  public save(entity: T): void {
    this.entities.set(entity.getId(), entity);
  }

  public findById(id: string): T | undefined {
    return this.entities.get(id);
  }

  public findAll(): T[] {
    return [...this.entities.values()];
  }

  public delete(id: string): void {
    this.entities.delete(id);
  }
}
