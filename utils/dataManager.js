import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class DataManager {
  constructor(fileName) {
    this.filePath = path.join(__dirname, '../data', fileName);
    this.cache = null;
  }

  load() {
    try {
      if (!fs.existsSync(this.filePath)) {
        fs.writeJsonSync(this.filePath, {}, { spaces: 2 });
      }
      this.cache = fs.readJsonSync(this.filePath);
      return this.cache;
    } catch (error) {
      console.error(`Greška pri učitavanju ${this.filePath}:`, error);
      this.cache = {};
      return this.cache;
    }
  }

  save() {
    try {
      fs.writeJsonSync(this.filePath, this.cache, { spaces: 2 });
      return true;
    } catch (error) {
      console.error(`Greška pri čuvanju ${this.filePath}:`, error);
      return false;
    }
  }

  get(key, defaultValue = null) {
    if (!this.cache) this.load();
    return this.cache[key] !== undefined ? this.cache[key] : defaultValue;
  }

  set(key, value) {
    if (!this.cache) this.load();
    this.cache[key] = value;
    this.save();
  }

  delete(key) {
    if (!this.cache) this.load();
    if (this.cache[key] !== undefined) {
      delete this.cache[key];
      this.save();
      return true;
    }
    return false;
  }

  has(key) {
    if (!this.cache) this.load();
    return this.cache[key] !== undefined;
  }

  all() {
    if (!this.cache) this.load();
    return this.cache;
  }

  clear() {
    this.cache = {};
    this.save();
  }

  getData() {
    if (!this.cache) this.load();
    return this.cache;
  }

  saveData(data) {
    this.cache = data;
    this.save();
  }
}
