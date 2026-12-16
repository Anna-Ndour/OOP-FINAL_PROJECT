export interface Repository<T> {
  save(id: string, entity: T): void;
  findById(id: string): T | undefined;
  findAll(): T[];
}
