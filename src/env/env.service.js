"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvService = void 0;
var common_1 = require("@nestjs/common");
var zod_1 = require("zod");
var EnvSchema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().default(3000),
    DATABASE_URL: zod_1.z.string().min(1),
    GEMINI_API_KEY: zod_1.z.string().min(1),
    GEMINI_MODEL: zod_1.z.string().default("gemini-2.5-flash"),
    GEMINI_EMBED_MODEL: zod_1.z.string().default("text-embedding-004"),
});
var EnvService = /** @class */ (function () {
    function EnvService() {
        this.env = EnvSchema.parse(process.env);
    }
    EnvService = __decorate([
        (0, common_1.Injectable)(),
        __metadata("design:paramtypes", [])
    ], EnvService);
    return EnvService;
}());
exports.EnvService = EnvService;
