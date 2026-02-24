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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
var common_1 = require("@nestjs/common");
var db_service_1 = require("../db/db.service");
var gemini_service_1 = require("../gemini/gemini.service");
var ChatService = /** @class */ (function () {
    function ChatService(db, gemini) {
        this.db = db;
        this.gemini = gemini;
        // Umbral simple: ajusta con pruebas
        this.MIN_SIMILARITY = 0.25;
    }
    ChatService.prototype.chat = function (scope, message) {
        return __awaiter(this, void 0, void 0, function () {
            var q, vec, sql, rows, context, system, user, answer;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.gemini.embed(message)];
                    case 1:
                        q = _a.sent();
                        vec = "[".concat(q.join(","), "]");
                        sql = "\n      SELECT content, 1 - (embedding <=> $1::vector) AS similarity\n      FROM doc_chunks\n      WHERE topic = $2 AND subtopic = $3\n      ORDER BY embedding <=> $1::vector\n      LIMIT 8\n    ";
                        return [4 /*yield*/, this.db.pool.query(sql, [vec, scope.topic, scope.subtopic])];
                    case 2:
                        rows = (_a.sent()).rows;
                        if (rows.length === 0 || Number(rows[0].similarity) < this.MIN_SIMILARITY) {
                            return [2 /*return*/, { answer: "No encuentro esa información en los documentos cargados para este tema/subtema." }];
                        }
                        context = rows
                            .map(function (r, i) { return "CHUNK ".concat(i + 1, ":\n").concat(r.content); })
                            .join("\n\n");
                        system = [
                            "Eres un asistente que responde SOLO con la información del CONTEXTO.",
                            "Si la respuesta no está explícitamente en el CONTEXTO, responde: 'No encuentro esa información en los documentos cargados para este tema/subtema.'",
                            "No inventes. No uses conocimiento externo.",
                        ].join("\n");
                        user = [
                            "TEMA: ".concat(scope.topic),
                            "SUBTEMA: ".concat(scope.subtopic),
                            "",
                            "CONTEXTO:",
                            context,
                            "",
                            "PREGUNTA:",
                            message,
                        ].join("\n");
                        return [4 /*yield*/, this.gemini.answer(system, user)];
                    case 3:
                        answer = _a.sent();
                        return [2 /*return*/, { answer: answer }];
                }
            });
        });
    };
    ChatService = __decorate([
        (0, common_1.Injectable)(),
        __metadata("design:paramtypes", [db_service_1.DbService,
            gemini_service_1.GeminiService])
    ], ChatService);
    return ChatService;
}());
exports.ChatService = ChatService;
