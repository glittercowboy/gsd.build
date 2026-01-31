import { describe, it, expect } from 'vitest';

describe('Native Modules', () => {
  describe('better-sqlite3', () => {
    it('loads and creates in-memory database', () => {
      const Database = require('better-sqlite3');
      const db = new Database(':memory:');
      expect(db).toBeDefined();
      db.close();
    });

    it('executes SQL queries', () => {
      const Database = require('better-sqlite3');
      const db = new Database(':memory:');

      db.exec('CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)');
      db.prepare('INSERT INTO test (name) VALUES (?)').run('hello');
      const row = db.prepare('SELECT * FROM test WHERE id = 1').get();

      expect(row).toEqual({ id: 1, name: 'hello' });
      db.close();
    });

    it('reports SQLite version', () => {
      const Database = require('better-sqlite3');
      const db = new Database(':memory:');
      const result = db.prepare('SELECT sqlite_version() as version').get();

      expect(result.version).toMatch(/^\d+\.\d+\.\d+$/);
      db.close();
    });
  });

  describe('LanceDB', () => {
    it('module loads', async () => {
      const lancedb = require('@lancedb/lancedb');
      expect(lancedb).toBeDefined();
    });
  });

  describe('Kuzu', () => {
    it('module loads', () => {
      const kuzu = require('kuzu');
      expect(kuzu).toBeDefined();
    });
  });
});
