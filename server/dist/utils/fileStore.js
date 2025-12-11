"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.readJsonFile = readJsonFile;
exports.writeJsonFile = writeJsonFile;
exports.listJsonFiles = listJsonFiles;
exports.deleteFile = deleteFile;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
async function readJsonFile(filePath) {
    try {
        const data = await fs_1.promises.readFile(filePath, "utf-8");
        return JSON.parse(data);
    }
    catch (err) {
        if (err.code === "ENOENT")
            return null;
        throw err;
    }
}
async function writeJsonFile(filePath, data) {
    await fs_1.promises.mkdir(path_1.default.dirname(filePath), { recursive: true });
    await fs_1.promises.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}
async function listJsonFiles(dir) {
    try {
        const entries = await fs_1.promises.readdir(dir, { withFileTypes: true });
        return entries.filter((e) => e.isFile() && e.name.endsWith(".json")).map((e) => path_1.default.join(dir, e.name));
    }
    catch (err) {
        if (err.code === "ENOENT")
            return [];
        throw err;
    }
}
async function deleteFile(filePath) {
    try {
        await fs_1.promises.unlink(filePath);
    }
    catch (err) {
        if (err.code === "ENOENT")
            return;
        throw err;
    }
}
