/**
 * 🔮 JunAiKey SQLite WASM Hook
 * 
 * 提供 React 元件 SQLite WASM 資料庫操作能力
 */

'use client';

import { useState, useEffect, useCallback } from 'react';

interface UseSQLiteWASMResult {
  db: any | null;
  isConnected: boolean;
  isLoading: boolean;
  error: Error | null;
  query: <T>(sql: string, params?: any[]) => Promise<T[]>;
  execute: (sql: string, params?: any[]) => Promise<number>;
  disconnect: () => Promise<void>;
}

export function useSQLiteWASM(dbPath: string = ':memory:'): UseSQLiteWASMResult {
  const [db, setDb] = useState<any | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // 初始化資料庫
  useEffect(() => {
    async function initDB() {
      try {
        setIsLoading(true);
        
        // 動態載入 sql.js
        const initSqlJs = (await import('sql.js')).default;
        const SQL = await initSqlJs({
          locateFile: (file: string) => `https://sql.js.org/dist/${file}`
        });
        
        const database = new SQL.Database();
        setDb(database);
        setIsConnected(true);
        
        console.log('[SQLite] 資料庫初始化完成:', dbPath);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
        console.error('[SQLite] 初始化失敗:', err);
      } finally {
        setIsLoading(false);
      }
    }
    
    initDB();
  }, [dbPath]);

  // 查詢資料
  const query = useCallback(async <T,>(sql: string, params?: any[]): Promise<T[]> => {
    if (!db) throw new Error('Database not connected');
    
    try {
      const stmt = db.prepare(sql);
      if (params) {
        stmt.bind(params);
      }
      
      const results: T[] = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject() as unknown as T);
      }
      stmt.free();
      
      return results;
    } catch (err) {
      console.error('[SQLite] Query error:', err);
      throw err;
    }
  }, [db]);

  // 執行 SQL (INSERT/UPDATE/DELETE)
  const execute = useCallback(async (sql: string, params?: any[]): Promise<number> => {
    if (!db) throw new Error('Database not connected');
    
    try {
      db.run(sql, params || []);
      return db.getRowsModified();
    } catch (err) {
      console.error('[SQLite] Execute error:', err);
      throw err;
    }
  }, [db]);

  // 關閉資料庫
  const disconnect = useCallback(async () => {
    if (db) {
      db.close();
      setDb(null);
      setIsConnected(false);
      console.log('[SQLite] 資料庫已關閉');
    }
  }, [db]);

  return {
    db,
    isConnected,
    isLoading,
    error,
    query,
    execute,
    disconnect
  };
}

export default useSQLiteWASM;
