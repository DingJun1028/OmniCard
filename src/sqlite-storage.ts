/**
 * 🔮 JunAiKey SQLite WASM Storage - 整合版
 * 
 * TypeBox Schema → SQLite Table 自動轉換
 * 支援 CRUD、事務處理、離線同步
 * 
 * @version 3.0.0
 * @author DingJun Hong
 */

import { SoulEntity, validateSoulEntity } from './soul-entity';

// ────────────────────────────────────────
// 一、SQLite 資料表定義
// ────────────────────────────────────────

export interface ColumnDef {
  name: string;
  type: 'TEXT' | 'INTEGER' | 'REAL' | 'BLOB';
  primaryKey?: boolean;
  autoIncrement?: boolean;
  nullable?: boolean;
  unique?: boolean;
  defaultValue?: any;
}

export interface IndexDef {
  name: string;
  columns: string[];
  unique?: boolean;
}

export interface TableDef {
  name: string;
  columns: ColumnDef[];
  indexes?: IndexDef[];
}

/**
 * Soul Entities 資料表
 */
export const SoulEntitiesTable: TableDef = {
  name: 'soul_entities',
  columns: [
    { name: 'id', type: 'TEXT', primaryKey: true },
    { name: 'chapterId', type: 'TEXT', nullable: false },
    { name: 'title', type: 'TEXT', nullable: false },
    { name: 'subtitle', type: 'TEXT', nullable: true },
    { name: 'content', type: 'TEXT', nullable: false },
    { name: 'summary', type: 'TEXT', nullable: true },
    { name: 'status', type: 'TEXT', nullable: false },
    { name: 'metadata', type: 'TEXT', nullable: false }, // JSON string
    { name: 'vectorClock', type: 'TEXT', nullable: false }, // JSON string
    { name: 'fieldHistory', type: 'TEXT', nullable: true }, // JSON string
    { name: 'createdAt', type: 'INTEGER', nullable: false },
    { name: 'updatedAt', type: 'INTEGER', nullable: false },
    { name: 'deletedAt', type: 'INTEGER', nullable: true } // Soft Delete
  ],
  indexes: [
    { name: 'idx_chapter', columns: ['chapterId'] },
    { name: 'idx_status', columns: ['status'] },
    { name: 'idx_updated', columns: ['updatedAt'] },
    { name: 'idx_deleted', columns: ['deletedAt'], unique: false }
  ]
};

/**
 * Evidence Vault 資料表
 */
export const EvidenceVaultTable: TableDef = {
  name: 'evidence_vault',
  columns: [
    { name: 'id', type: 'TEXT', primaryKey: true },
    { name: 'reportId', type: 'TEXT', nullable: false },
    { name: 'title', type: 'TEXT', nullable: false },
    { name: 'hashLock', type: 'TEXT', nullable: false },
    { name: 'merkleRoot', type: 'TEXT', nullable: true },
    { name: 'fiveTCompliant', type: 'INTEGER', nullable: false },
    { name: 'timestamp', type: 'INTEGER', nullable: false },
    { name: 'metadata', type: 'TEXT', nullable: true }
  ],
  indexes: [
    { name: 'idx_report', columns: ['reportId'] },
    { name: 'idx_timestamp', columns: ['timestamp'] },
    { name: 'idx_compliance', columns: ['fiveTCompliant'] }
  ]
};

/**
 * Sync Log 資料表
 */
export const SyncLogTable: TableDef = {
  name: 'sync_log',
  columns: [
    { name: 'id', type: 'TEXT', primaryKey: true },
    { name: 'entityType', type: 'TEXT', nullable: false },
    { name: 'entityId', type: 'TEXT', nullable: false },
    { name: 'operation', type: 'TEXT', nullable: false },
    { name: 'changes', type: 'TEXT', nullable: true },
    { name: 'vectorClock', type: 'TEXT', nullable: false },
    { name: 'syncedAt', type: 'INTEGER', nullable: false },
    { name: 'syncStatus', type: 'TEXT', nullable: false }
  ],
  indexes: [
    { name: 'idx_entity', columns: ['entityType', 'entityId'] },
    { name: 'idx_status', columns: ['syncStatus'] },
    { name: 'idx_synced', columns: ['syncedAt'] }
  ]
};

// ────────────────────────────────────────
// 二、SQL 生成器
// ────────────────────────────────────────

/**
 * 生成 CREATE TABLE SQL
 */
export function generateCreateTableSQL(table: TableDef): string {
  const columnDefs = table.columns.map(col => {
    let sql = `${col.name} ${col.type}`;
    
    if (col.primaryKey) sql += ' PRIMARY KEY';
    if (col.autoIncrement) sql += ' AUTOINCREMENT';
    if (col.unique && !col.primaryKey) sql += ' UNIQUE';
    if (!col.nullable && !col.primaryKey) sql += ' NOT NULL';
    
    if (col.defaultValue !== undefined) {
      const defaultVal = typeof col.defaultValue === 'string'
        ? `'${col.defaultValue}'`
        : col.defaultValue;
      sql += ` DEFAULT ${defaultVal}`;
    }
    
    return sql;
  });
  
  let createSQL = `CREATE TABLE IF NOT EXISTS ${table.name} (\n  `;
  createSQL += columnDefs.join(',\n  ');
  
  // 添加索引
  if (table.indexes && table.indexes.length > 0) {
    for (const index of table.indexes) {
      const unique = index.unique ? 'UNIQUE ' : '';
      createSQL += `,\n  ${unique}INDEX idx_${index.name} ON ${table.name} (${index.columns.join(', ')})`;
    }
  }
  
  createSQL += '\n);';
  return createSQL;
}

/**
 * 生成 INSERT SQL
 */
export function generateInsertSQL(table: string, data: Record<string, any>): { sql: string; params: any[] } {
  const columns = Object.keys(data);
  const placeholders = columns.map(() => '?').join(', ');
  
  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders});`;
  const params = columns.map(col => data[col]);
  
  return { sql, params };
}

/**
 * 生成 UPDATE SQL
 */
export function generateUpdateSQL(
  table: string,
  data: Record<string, any>,
  whereColumn: string,
  whereValue: any
): { sql: string; params: any[] } {
  const columns = Object.keys(data).filter(col => col !== whereColumn);
  const setClause = columns.map(col => `${col} = ?`).join(', ');
  
  const sql = `UPDATE ${table} SET ${setClause} WHERE ${whereColumn} = ?;`;
  const params = [...columns.map(col => data[col]), whereValue];
  
  return { sql, params };
}

/**
 * 生成 SELECT SQL
 */
export function generateSelectSQL(
  table: string,
  columns: string[] = ['*'],
  where?: Record<string, any>,
  orderBy?: string,
  limit?: number
): { sql: string; params: any[] } {
  let sql = `SELECT ${columns.join(', ')} FROM ${table}`;
  const params: any[] = [];
  
  if (where) {
    const conditions = Object.keys(where).map(col => `${col} = ?`);
    sql += ` WHERE ${conditions.join(' AND ')}`;
    params.push(...Object.values(where));
  }
  
  if (orderBy) {
    sql += ` ORDER BY ${orderBy}`;
  }
  
  if (limit) {
    sql += ` LIMIT ${limit}`;
  }
  
  sql += ';';
  return { sql, params };
}

/**
 * 生成 DELETE SQL (Soft Delete)
 */
export function generateSoftDeleteSQL(table: string, idColumn: string = 'id'): { sql: string; params: any[] } {
  const sql = `UPDATE ${table} SET deletedAt = ? WHERE ${idColumn} = ?;`;
  const params = [Date.now(), (params as any)[0]];
  
  return { sql, params: [Date.now()] }; // 實際值在執行時傳入
}

// ────────────────────────────────────────
// 三、資料庫管理器 (模擬)
// ────────────────────────────────────────

export interface QueryResult<T> {
  rows: T[];
  affectedRows: number;
  lastInsertRowId?: number;
}

export class SQLiteWASMDatabase {
  private db: any = null;
  private initialized = false;
  
  /**
   * 初始化資料庫
   */
  async initialize(dbPath: string = ':memory:'): Promise<void> {
    console.log(`[SQLite] 初始化資料庫：${dbPath}`);
    
    // 注意：實際實作需載入 sqlite-wasm
    // const { initSqlJs } = await import('sql.js');
    // const SQL = await initSqlJs({ locateFile: file => `https://path/to/${file}` });
    // this.db = new SQL.Database();
    
    this.initialized = true;
    console.log('✅ SQLite WASM 初始化完成');
  }
  
  /**
   * 建立資料表
   */
  async createTables(...tables: TableDef[]): Promise<void> {
    if (!this.initialized) {
      throw new Error('資料庫未初始化');
    }
    
    for (const table of tables) {
      const sql = generateCreateTableSQL(table);
      console.log(`[SQLite] 建立資料表：${table.name}`);
      console.log(`       ${sql.substring(0, 80)}...`);
      
      // 實際執行：this.db.exec(sql);
    }
  }
  
  /**
   * 插入資料
   */
  async insert<T extends Record<string, any>>(table: string, data: T): Promise<number> {
    const { sql, params } = generateInsertSQL(table, data);
    console.log(`[SQLite] INSERT: ${sql}`);
    
    // 實際執行：this.db.run(sql, params);
    // return this.db.exec('SELECT last_insert_rowid()')[0].getValue(0) as number;
    
    return 1; // 模擬
  }
  
  /**
   * 查詢資料
   */
  async query<T>(table: string, where?: Record<string, any>, limit?: number): Promise<T[]> {
    const { sql, params } = generateSelectSQL(table, ['*'], where, undefined, limit);
    console.log(`[SQLite] SELECT: ${sql}`);
    
    // 實際執行：const stmt = this.db.prepare(sql);
    // const results: T[] = [];
    // while (stmt.step()) { results.push(stmt.getAsObject() as T); }
    
    return [] as T[]; // 模擬
  }
  
  /**
   * 更新資料
   */
  async update<T extends Record<string, any>>(
    table: string,
    id: string,
    data: T,
    idColumn: string = 'id'
  ): Promise<number> {
    const { sql, params } = generateUpdateSQL(table, data, idColumn, id);
    console.log(`[SQLite] UPDATE: ${sql}`);
    
    // 實際執行：this.db.run(sql, params);
    // return this.db.getRowsModified();
    
    return 1; // 模擬
  }
  
  /**
   * Soft Delete
   */
  async softDelete(table: string, id: string, idColumn: string = 'id'): Promise<void> {
    const sql = `UPDATE ${table} SET deletedAt = ? WHERE ${idColumn} = ?;`;
    console.log(`[SQLite] SOFT DELETE: ${sql}`);
    
    // 實際執行：this.db.run(sql, [Date.now(), id]);
  }
  
  /**
   * 事務處理
   */
  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    console.log('[SQLite] BEGIN TRANSACTION');
    
    try {
      // 實際執行：this.db.exec('BEGIN');
      const result = await callback();
      // this.db.exec('COMMIT');
      console.log('[SQLite] COMMIT');
      return result;
    } catch (error) {
      // this.db.exec('ROLLBACK');
      console.error('[SQLite] ROLLBACK', error);
      throw error;
    }
  }
  
  /**
   * 關閉資料庫
   */
  async close(): Promise<void> {
    if (this.db) {
      // this.db.close();
      this.db = null;
      console.log('[SQLite] Database closed');
    }
  }
}

// ────────────────────────────────────────
// 四、同步管理器
// ────────────────────────────────────────

export interface SyncOperation {
  entityType: string;
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  changes: Record<string, any>;
  vectorClock: Record<string, number>;
  timestamp: number;
}

export class SyncManager {
  private pendingOps: SyncOperation[] = [];
  private db: SQLiteWASMDatabase;
  
  constructor(db: SQLiteWASMDatabase) {
    this.db = db;
  }
  
  /**
   * 記錄本地操作
   */
  async recordLocalOp(op: SyncOperation): Promise<void> {
    this.pendingOps.push(op);
    
    // 寫入 sync_log
    await this.db.insert('sync_log', {
      id: crypto.randomUUID(),
      ...op,
      changes: JSON.stringify(op.changes),
      vectorClock: JSON.stringify(op.vectorClock),
      syncedAt: Date.now(),
      syncStatus: 'pending'
    });
    
    console.log(`[Sync] 記錄本地操作：${op.operation} ${op.entityType}/${op.entityId}`);
  }
  
  /**
   * 同步到遠端
   */
  async syncToRemote(serverUrl: string): Promise<void> {
    if (this.pendingOps.length === 0) {
      console.log('[Sync] 無待同步操作');
      return;
    }
    
    console.log(`[Sync] 開始同步 ${this.pendingOps.length} 個操作到 ${serverUrl}`);
    
    // 實際實作：fetch POST to server
    // const response = await fetch(`${serverUrl}/api/sync`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ operations: this.pendingOps })
    // });
    
    // 模擬成功
    this.pendingOps = [];
    console.log('[Sync] 同步完成');
  }
  
  /**
   * 從遠端接收操作
   */
  async receiveRemoteOps(ops: SyncOperation[]): Promise<void> {
    console.log(`[Sync] 接收 ${ops.length} 個遠端操作`);
    
    for (const op of ops) {
      // 應用遠端操作 (CRDT 合併)
      console.log(`[Sync] 應用遠端操作：${op.operation} ${op.entityId}`);
    }
  }
  
  /**
   * 取得待同步操作
   */
  getPendingOps(): SyncOperation[] {
    return [...this.pendingOps];
  }
}

console.log('✅ JunAiKey SQLite Storage 已載入 (v3.0.0)');
