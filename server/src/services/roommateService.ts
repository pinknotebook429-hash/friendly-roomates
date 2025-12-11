import path from "path";
import { v4 as uuid } from "uuid";
import { Roommate } from "../shared/types";
import { deleteFile, listJsonFiles, readJsonFile, writeJsonFile } from "../utils/fileStore";

const DATA_ROOT = process.env.DATA_DIR_PATH ?? path.resolve(process.cwd(), "data");
const ROOMMATES_DIR = path.join(DATA_ROOT, "roommates");

export async function listRoommates(): Promise<Roommate[]> {
  const files = await listJsonFiles(ROOMMATES_DIR);
  const roommates: Roommate[] = [];
  for (const file of files) {
    const data = await readJsonFile<Roommate>(file);
    if (data) roommates.push(data);
  }
  return roommates;
}

export async function getRoommate(id: string): Promise<Roommate | null> {
  const file = path.join(ROOMMATES_DIR, `${id}.json`);
  return readJsonFile<Roommate>(file);
}

export interface RoommateInput {
  name: string;
  color?: string;
}

export async function createRoommate(input: RoommateInput): Promise<Roommate> {
  const roommate: Roommate = {
    id: uuid(),
    name: input.name,
    color: input.color
  };
  const file = path.join(ROOMMATES_DIR, `${roommate.id}.json`);
  await writeJsonFile(file, roommate);
  return roommate;
}

export async function updateRoommate(id: string, updates: Partial<RoommateInput>): Promise<Roommate | null> {
  const existing = await getRoommate(id);
  if (!existing) return null;
  const updated: Roommate = { ...existing, ...updates };
  const file = path.join(ROOMMATES_DIR, `${id}.json`);
  await writeJsonFile(file, updated);
  return updated;
}

export async function removeRoommate(id: string): Promise<boolean> {
  const file = path.join(ROOMMATES_DIR, `${id}.json`);
  const existing = await readJsonFile<Roommate>(file);
  if (!existing) return false;
  await deleteFile(file);
  return true;
}

