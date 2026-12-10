export interface Repository<T extends { getId(): string }> {
  save(item: T): void;
  findById(id: string): T | undefined;
  findAll(): T[];
}
