"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listRoommates = listRoommates;
exports.getRoommate = getRoommate;
exports.createRoommate = createRoommate;
exports.updateRoommate = updateRoommate;
exports.removeRoommate = removeRoommate;
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
const fileStore_1 = require("../utils/fileStore");
const DATA_ROOT = process.env.DATA_DIR_PATH ?? path_1.default.resolve(process.cwd(), "data");
const ROOMMATES_DIR = path_1.default.join(DATA_ROOT, "roommates");
async function listRoommates() {
    const files = await (0, fileStore_1.listJsonFiles)(ROOMMATES_DIR);
    const roommates = [];
    for (const file of files) {
        const data = await (0, fileStore_1.readJsonFile)(file);
        if (data)
            roommates.push(data);
    }
    return roommates;
}
async function getRoommate(id) {
    const file = path_1.default.join(ROOMMATES_DIR, `${id}.json`);
    return (0, fileStore_1.readJsonFile)(file);
}
async function createRoommate(input) {
    const roommate = {
        id: (0, uuid_1.v4)(),
        name: input.name,
        color: input.color
    };
    const file = path_1.default.join(ROOMMATES_DIR, `${roommate.id}.json`);
    await (0, fileStore_1.writeJsonFile)(file, roommate);
    return roommate;
}
async function updateRoommate(id, updates) {
    const existing = await getRoommate(id);
    if (!existing)
        return null;
    const updated = { ...existing, ...updates };
    const file = path_1.default.join(ROOMMATES_DIR, `${id}.json`);
    await (0, fileStore_1.writeJsonFile)(file, updated);
    return updated;
}
async function removeRoommate(id) {
    const file = path_1.default.join(ROOMMATES_DIR, `${id}.json`);
    const existing = await (0, fileStore_1.readJsonFile)(file);
    if (!existing)
        return false;
    await (0, fileStore_1.deleteFile)(file);
    return true;
}
