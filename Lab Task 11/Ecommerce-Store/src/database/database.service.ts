import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Pool, PoolClient, QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error('Set DATABASE_URL in .env before starting the store.');
    }
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
    });
    this.pool.on('error', (error) => new Logger(DatabaseService.name).error(error.message));
  }

  query<Row extends QueryResultRow>(sql: string, values: unknown[] = []) {
    return this.pool.query<Row>(sql, values);
  }

  async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async onModuleInit() {
    await this.transaction(async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(10265001)');
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version integer PRIMARY KEY
        )
      `);
      const applied = await client.query('SELECT 1 FROM schema_migrations WHERE version = 1');
      if (applied.rowCount) return;

      await client.query(await readFile(join(__dirname, '001-initial.sql'), 'utf8'));
      await client.query('INSERT INTO schema_migrations (version) VALUES (1)');
    });
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
