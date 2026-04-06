import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool, QueryResult } from 'pg';

@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool | null = null;
  private enabled = false;
  private connected = false;

  async onModuleInit() {
    const useDb = process.env.USE_DB === 'true';
    this.enabled = useDb;

    if (!useDb) {
      console.warn('[DbService] USE_DB=false, PostgreSQL deshabilitado temporalmente');
      return;
    }

    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      console.warn('[DbService] DATABASE_URL no definido; DB deshabilitada');
      return;
    }

    try {
      this.pool = new Pool({
        connectionString,
        ssl:
          process.env.DB_SSL === 'true'
            ? { rejectUnauthorized: false }
            : false,
      });

      await this.pool.query('SELECT 1');
      this.connected = true;
      console.log('[DbService] Conexión PostgreSQL OK');
    } catch (error) {
      this.connected = false;
      this.pool = null;
      console.warn('[DbService] No fue posible conectar a PostgreSQL. Se continúa sin DB.');
      console.error(error);
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async query<T = any>(
    text: string,
    params: any[] = [],
  ): Promise<QueryResult<T>> {
    if (!this.pool || !this.connected) {
      throw new Error('Database is not available');
    }

    return this.pool.query(text, params);
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}