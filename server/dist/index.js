"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const multer_1 = __importDefault(require("multer"));
const resume_1 = __importDefault(require("./routes/resume"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 5000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use('/api/resume', resume_1.default);
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});
app.use((err, req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }
    if (err instanceof multer_1.default.MulterError) {
        res.status(400).json({ error: err.message });
        return;
    }
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    const status = message === 'Unauthenticated' ? 401 : 500;
    res.status(status).json({ error: status === 401 ? 'Unauthenticated. Please sign in.' : message });
});
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
