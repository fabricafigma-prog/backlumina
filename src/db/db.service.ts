import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { Pool } from "pg";
import { EnvService } from "../env/env.service";

@Injectable()
export class DbService implements OnModuleDestroy {
  readonly pool: Pool;

  constructor(env: EnvService) {
  console.log("DB_URL =", env.env.DATABASE_URL);
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}