import { openDB } from 'idb';
import type { IDBPDatabase } from 'idb';
import type { Project } from '../types';

const DB_NAME = 'dot-picture-db';
const STORE_NAME = 'projects';
const DB_VERSION = 1;

interface MyDB {
  [STORE_NAME]: {
    key: string;
    value: {
      id: string;
      name: string;
      project: Project;
      updatedAt: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<MyDB>> | null = null;

const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<MyDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
};

export const db = {
  async saveProject(id: string, name: string, project: Project) {
    const database = await getDB();
    await database.put(STORE_NAME, {
      id,
      name,
      project,
      updatedAt: Date.now(),
    });
  },

  async getProject(id: string) {
    const database = await getDB();
    return database.get(STORE_NAME, id);
  },

  async getAllProjects() {
    const database = await getDB();
    return database.getAll(STORE_NAME);
  },

  async deleteProject(id: string) {
    const database = await getDB();
    await database.delete(STORE_NAME, id);
  }
};
