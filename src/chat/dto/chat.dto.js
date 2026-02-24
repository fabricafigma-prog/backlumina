"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatSchema = exports.ScopeSchema = void 0;
// src/chat/dto/chat.dto.ts
var zod_1 = require("zod");
exports.ScopeSchema = zod_1.z.object({
    topic: zod_1.z.string().min(1),
    subtopic: zod_1.z.string().min(1),
});
exports.ChatSchema = zod_1.z.object({
    scope: exports.ScopeSchema,
    message: zod_1.z.string().min(1),
});
