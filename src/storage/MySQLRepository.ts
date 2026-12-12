import type { Repository } from './Repository';
import { getPool, type Row } from './mysql';

/**
 * Configuration of a MySQL-backed repository.
 *
 * The generic path (table + toRow + fromRow) is enough for simple entities.
 * Aggregates such as Quiz and quizAttempt use the loadAll / persist hooks so
 * that the object graph can be rebuilt from several normalized tables.
 */
export interface RepositoryConfig<T> {
  table?: string;
  idColumn?: string;
  toRow?: (id: string, entity: T) => Row;
  fromRow?: (row: Row) => { id: string; entity: T };
  loadAll?: () => Promise<Array<{ id: string; entity: T }>>;
  persist?: (id: string, entity: T) => Promise<void>;
  remove?: (id: string) => Promise<void>;
}

/**
 * Same public interface as the original in-memory class: save / findById /
 * findAll. With no configuration it behaves exactly like the original Map.
 * With a configuration, load() hydrates from MySQL and flush() writes the
 * pending changes back. The name and the interface come from the group's
 * class diagram and are deliberately preserved.
 */
export class MySQLRepository<T> implements Repository<T> {
  private records: Map<string, T>;
  private pending: Map<string, T>;
  private deletions: Set<string>;
  private config?: RepositoryConfig<T>;

  constructor(config?: RepositoryConfig<T>) {
    this.records = new Map<string, T>();
    this.pending = new Map<string, T>();
    this.deletions = new Set<string>();
    this.config = config;
  }

  save(id: string, entity: T): void {
    this.records.set(id, entity);
    if (this.config) this.pending.set(id, entity);
  }

  findById(id: string): T | undefined {
    return this.records.get(id);
  }

  findAll(): T[] {
    return [...this.records.values()];
  }

  /** Added: removes an entity from the cache and queues the SQL delete. */
  delete(id: string): boolean {
    const existed = this.records.delete(id);
    if (existed && this.config) {
      this.pending.delete(id);
      this.deletions.add(id);
    }
    return existed;
  }

  /** Added: hydrates the cache from MySQL, discarding pending changes. */
  async load(): Promise<void> {
    if (!this.config) return;
    const entries = this.config.loadAll ? await this.config.loadAll() : await this.loadGeneric();
    this.records = new Map(entries.map((entry) => [entry.id, entry.entity]));
    this.pending.clear();
    this.deletions.clear();
  }

  /** Added: persists queued changes. Services keep calling save() unchanged. */
  async flush(): Promise<void> {
    if (!this.config) return;
    for (const id of this.deletions) {
      if (this.config.remove) await this.config.remove(id);
      else await this.removeGeneric(id);
    }
    for (const [id, entity] of this.pending) {
      if (this.config.persist) await this.config.persist(id, entity);
      else await this.persistGeneric(id, entity);
    }
    this.deletions.clear();
    this.pending.clear();
  }

  private async loadGeneric(): Promise<Array<{ id: string; entity: T }>> {
    const config = this.config!;
    if (!config.table || !config.idColumn || !config.fromRow) {
      throw new Error('MySQLRepository: table, idColumn and fromRow are required.');
    }
    const [rows] = await getPool().query(`SELECT * FROM \`${config.table}\``);
    return (rows as Row[]).map((row) => config.fromRow!(row));
  }

  private async persistGeneric(id: string, entity: T): Promise<void> {
    const config = this.config!;
    if (!config.table || !config.idColumn || !config.toRow) {
      throw new Error('MySQLRepository: table, idColumn and toRow are required.');
    }
    const row = config.toRow(id, entity);
    const columns = Object.keys(row);
    const sql = `INSERT INTO \`${config.table}\` (${columns.map((c) => `\`${c}\``).join(',')})
      VALUES (${columns.map(() => '?').join(',')})
      ON DUPLICATE KEY UPDATE ${columns.filter((c) => c !== config.idColumn).map((c) => `\`${c}\`=VALUES(\`${c}\`)`).join(',')}`;
    await getPool().query(sql, columns.map((c) => row[c]));
  }

  private async removeGeneric(id: string): Promise<void> {
    const config = this.config!;
    if (!config.table || !config.idColumn) {
      throw new Error('MySQLRepository: table and idColumn are required.');
    }
    await getPool().query(`DELETE FROM \`${config.table}\` WHERE \`${config.idColumn}\` = ?`, [id]);
  }
}
