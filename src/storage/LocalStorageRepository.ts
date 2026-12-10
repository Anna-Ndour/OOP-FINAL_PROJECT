import type { Identifiable } from "../domain/Identifiable";
import type { Repository } from "./Repository";

// Second implementation of Repository<T> (P4 & persistence bonus).
export class LocalStorageRepository<T extends Identifiable> implements Repository<T> {
  private readonly storageKey: string;
  private readonly serialize: (entity: T) => unknown;
  private readonly deserialize: (raw: unknown) => T;
  private readonly entities: Map<string, T>;

  public constructor(
    storageKey: string,
    serialize: (entity: T) => unknown,
    deserialize: (raw: unknown) => T
  ) {
    this.storageKey = storageKey;
    this.serialize = serialize;
    this.deserialize = deserialize;
    this.entities = new Map<string, T>();
    this.load();
  }

  public save(entity: T): void {
    this.entities.set(entity.getId(), entity);
    this.persist();
  }

  public findById(id: string): T | undefined {
    return this.entities.get(id);
  }

  public findAll(): T[] {
    return [...this.entities.values()];
  }

  public delete(id: string): void {
    this.entities.delete(id);
    this.persist();
  }

  private load(): void {
    if (typeof localStorage === "undefined") return;
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return;
      const items = JSON.parse(raw) as unknown[];
      if (!Array.isArray(items)) return;
      for (const item of items) {
        const entity = this.deserialize(item);
        this.entities.set(entity.getId(), entity);
      }
    } catch {
      this.entities.clear();
    }
  }

  private persist(): void {
    if (typeof localStorage === "undefined") return;
    try {
      const data = [...this.entities.values()].map((entity) => this.serialize(entity));
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors so domain actions still succeed.
    }
  }
}
