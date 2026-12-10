import type { Repository } from "../Member1/src/storage/Repository";

// In-memory implementation behind Member 1's Repository interface.
// No MySQL driver is needed here: the service only knows the interface.
export class MySQLRepository<T extends { getId(): string }> implements Repository<T> {
    private readonly items: Map<string, T>;
    private readonly emailOf: ((item: T) => string) | undefined;

    constructor(emailOf?: (item: T) => string) {
        this.items = new Map<string, T>();
        this.emailOf = emailOf;
    }

    save(entity: T): void {
        this.items.set(entity.getId(), entity);
    }

    findById(id: string): T | undefined {
        return this.items.get(id);
    }

    findAll(): T[] {
        return [...this.items.values()];
    }

    delete(id: string): void {
        this.items.delete(id);
    }

    // Extra finder used by AuthService (the diagram: "Find user by username").
    findByEmail(email: string): T | undefined {
        const extractor = this.emailOf;
        if (extractor === undefined) {
            return undefined;
        }
        return this.findAll().find((item) => extractor(item) === email);
    }
}
