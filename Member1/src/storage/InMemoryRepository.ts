import { Repository } from "./Repository";

export class InMemoryRepository<T extends { getId(): string }>
  implements Repository<T>
{
  private readonly items: Map<string, T>;

  constructor() {
    this.items = new Map<string, T>();
  }

  save(item: T): void {
    this.items.set(item.getId(), item);
  }

  findById(id: string): T | undefined {
    return this.items.get(id);
  }

  findAll(): T[] {
    return Array.from(this.items.values());
  }
}
