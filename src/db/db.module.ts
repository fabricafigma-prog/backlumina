import { Module } from "@nestjs/common";
import { DbService } from "./db.service";
import { EnvModule } from "../env/env.module";

@Module({
  imports: [EnvModule],
  providers: [DbService],
  exports: [DbService],
})
export class DbModule {}