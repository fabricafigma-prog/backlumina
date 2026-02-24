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
exports.GeminiService = void 0;
var common_1 = require("@nestjs/common");
var genai_1 = require("@google/genai");
var env_service_1 = require("../env/env.service");
var GeminiService = /** @class */ (function () {
    function GeminiService(env) {
        this.env = env;
        this.client = new genai_1.GoogleGenAI({ apiKey: env.env.GEMINI_API_KEY });
    }
    GeminiService.prototype.embed = function (text) {
        return __awaiter(this, void 0, void 0, function () {
            var model, res, values;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        model = this.env.env.GEMINI_EMBED_MODEL;
                        return [4 /*yield*/, this.client.models.embedContent({
                                model: model,
                                contents: [{ role: "user", parts: [{ text: text }] }],
                            })];
                    case 1:
                        res = _c.sent();
                        values = (_b = (_a = res.embeddings) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.values;
                        if (!values || values.length === 0)
                            throw new Error("Embedding vacío.");
                        return [2 /*return*/, values];
                }
            });
        });
    };
    GeminiService.prototype.answer = function (system, user) {
        return __awaiter(this, void 0, void 0, function () {
            var model, res, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        model = this.env.env.GEMINI_MODEL;
                        return [4 /*yield*/, this.client.models.generateContent({
                                model: model,
                                contents: [
                                    { role: "user", parts: [{ text: user }] },
                                ],
                                // system instruction en el request (según SDK actual)
                                systemInstruction: { parts: [{ text: system }] },
                            })];
                    case 1:
                        res = _a.sent();
                        text = res.text;
                        if (!text)
                            return [2 /*return*/, "No fue posible generar una respuesta."];
                        return [2 /*return*/, text];
                }
            });
        });
    };
    GeminiService = __decorate([
        (0, common_1.Injectable)(),
        __metadata("design:paramtypes", [env_service_1.EnvService])
    ], GeminiService);
    return GeminiService;
}());
exports.GeminiService = GeminiService;
