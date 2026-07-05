"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const cronService_1 = require("./services/cronService");
const PORT = process.env.PORT || 5000;
app_1.default.listen(PORT, () => {
    console.log(`[Server] Running on port ${PORT}`);
    // Start the background cron scheduler
    cronService_1.CronService.init();
});
