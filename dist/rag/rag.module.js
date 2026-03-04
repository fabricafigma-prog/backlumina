"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RagModule = void 0;
const common_1 = require("@nestjs/common");
const gemini_module_1 = require("../gemini/gemini.module");
const rag_controller_1 = require("./rag.controller");
const rag_documents_controller_1 = require("./controllers/rag-documents.controller");
const rag_chat_controller_1 = require("./controllers/rag-chat.controller");
const vectorstore_service_1 = require("./services/vectorstore.service");
let RagModule = class RagModule {
};
exports.RagModule = RagModule;
exports.RagModule = RagModule = __decorate([
    (0, common_1.Module)({
        imports: [gemini_module_1.GeminiModule],
        controllers: [rag_controller_1.RagController, rag_documents_controller_1.RagDocumentsController, rag_chat_controller_1.RagChatController],
        providers: [vectorstore_service_1.VectorStoreService],
        exports: [vectorstore_service_1.VectorStoreService],
    })
], RagModule);
