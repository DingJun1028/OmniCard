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
  defaultValue?: unknown;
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
 *
 * 注意：SQLite 的索引名是全域命名空間，不能與 soul_entities 的
 * idx_status 同名（舊定義重複，且舊版 CREATE TABLE 把 INDEX 嵌在
 * 表定義裡是無效語法，從未成功建過），故改名 idx_sync_status。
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
    { name: 'idx_sync_status', columns: ['syncStatus'] },
    { name: 'idx_synced', columns: ['syncedAt'] }
  ]
};

/**
 * Omni Cards 資料表（docs/CARD-FACE-SPEC-v2.md「SQLite 注意事項」實作）
 *
 * 欄位照牌面層 OmniCardFace（src/cards/omni-card-face.ts）：
 * soulId 為主鍵、cardId 唯一；keywords / abilities / tags 以 JSON 字串存放；
 * 資料層的 system / provenance 亦以 JSON 字串存放（可空，牌面卡可不帶）。
 * 索引：cardId、type、element、rarity、costCpu（規格指定）。
 * createdAt / updatedAt / deletedAt 與 soul_entities 一致（soft delete）。
 */
export const OmniCardsTable: TableDef = {
  name: 'omni_cards',
  columns: [
    { name: 'soulId', type: 'TEXT', primaryKey: true },
    { name: 'cardId', type: 'TEXT', nullable: false, unique: true },
    { name: 'chapterId', type: 'TEXT', nullable: false },
    { name: 'name', type: 'TEXT', nullable: false },
    { name: 'subtitle', type: 'TEXT', nullable: true },
    { name: 'type', type: 'TEXT', nullable: false },
    { name: 'rarity', type: 'TEXT', nullable: false },
    { name: 'element', type: 'TEXT', nullable: false },
    { name: 'color', type: 'TEXT', nullable: false },
    { name: 'faction', type: 'TEXT', nullable: false },
    { name: 'costCpu', type: 'INTEGER', nullable: false },
    { name: 'costDataThreads', type: 'INTEGER', nullable: false, defaultValue: 0 },
    { name: 'costAlt', type: 'TEXT', nullable: true },
    { name: 'atk', type: 'INTEGER', nullable: true },
    { name: 'hp', type: 'INTEGER', nullable: true },
    { name: 'loyalty', type: 'INTEGER', nullable: true },
    { name: 'keywords', type: 'TEXT', nullable: false }, // JSON string
    { name: 'abilities', type: 'TEXT', nullable: true }, // JSON string
    { name: 'trigger', type: 'TEXT', nullable: true },
    { name: 'effectId', type: 'TEXT', nullable: true },
    { name: 'rulesText', type: 'TEXT', nullable: false },
    { name: 'flavorText', type: 'TEXT', nullable: true },
    { name: 'tags', type: 'TEXT', nullable: false }, // JSON string
    { name: 'status', type: 'TEXT', nullable: false },
    { name: 'version', type: 'TEXT', nullable: false },
    { name: 'system', type: 'TEXT', nullable: true }, // JSON string（資料層）
    { name: 'provenance', type: 'TEXT', nullable: true }, // JSON string（資料層）
    { name: 'createdAt', type: 'INTEGER', nullable: false },
    { name: 'updatedAt', type: 'INTEGER', nullable: false },
    { name: 'deletedAt', type: 'INTEGER', nullable: true } // Soft Delete
  ],
  indexes: [
    { name: 'idx_omni_cards_card_id', columns: ['cardId'] },
    { name: 'idx_omni_cards_type', columns: ['type'] },
    { name: 'idx_omni_cards_element', columns: ['element'] },
    { name: 'idx_omni_cards_rarity', columns: ['rarity'] },
    { name: 'idx_omni_cards_cost_cpu', columns: ['costCpu'] }
  ]
};

/** 全部資料表（建表順序） */
export const ALL_TABLES: TableDef[] = [
  SoulEntitiesTable,
  EvidenceVaultTable,
  SyncLogTable,
  OmniCardsTable
];

/** omni_cards 中以 JSON 字串存放的欄位 */
export const OMNI_CARD_JSON_FIELDS = [
  'keywords',
  'abilities',
  'tags',
  'system',
  'provenance'
] as const;

/**
 * 卡牌物件 → omni_cards 列：JSON 欄位序列化，未定義欄位補 null，
 * createdAt / updatedAt 未給時以現在時間補上。
 */
export function omniCardToRow(
  card: Record<string, unknown>,
  now: number = Date.now()
): Record<string, string | number | null> {
  const row: Record<string, string | number | null> = {};
  for (const column of OmniCardsTable.columns) {
    const value = card[column.name];
    if (value === undefined || value === null) {
      if (column.name === 'createdAt' || column.name === 'updatedAt') {
        row[column.name] = now;
      } else if (column.name === 'costDataThreads') {
        row[column.name] = 0;
      } else if (column.name === 'keywords' || column.name === 'tags') {
        row[column.name] = '[]';
      } else {
        row[column.name] = null;
      }
    } else if ((OMNI_CARD_JSON_FIELDS as readonly string[]).includes(column.name)) {
      row[column.name] = typeof value === 'string' ? value : JSON.stringify(value);
    } else if (typeof value === 'string' || typeof value === 'number') {
      row[column.name] = value;
    } else {
      row[column.name] = JSON.stringify(value);
    }
  }
  return row;
}

/** omni_cards 列 → 卡牌物件：JSON 欄位解析回物件 / 陣列，null 欄位省略 */
export function rowToOmniCard(
  row: Record<string, string | number | null>
): Record<string, unknown> {
  const card: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === null) {
      continue;
    }
    if ((OMNI_CARD_JSON_FIELDS as readonly string[]).includes(key) && typeof value === 'string') {
      card[key] = JSON.parse(value) as unknown;
    } else {
      card[key] = value;
    }
  }
  return card;
}

// ────────────────────────────────────────
// 二、SQL 生成器
// ────────────────────────────────────────

/**
 * 生成 CREATE TABLE + CREATE INDEX SQL
 *
 * SQLite 不支援 MySQL 式把 INDEX 嵌在 CREATE TABLE 裡的寫法，
 * 索引必須是獨立的 CREATE INDEX 陳述式（舊版生成的是無效 SQL）。
 */
export function generateCreateTableSQL(table: TableDef): string {
  const columnDefs = table.columns.map(col => {
    let sql = `${col.name} ${col.type}`;

    if (col.primaryKey) {
      sql += ' PRIMARY KEY';
    }
    if (col.autoIncrement) {
      sql += ' AUTOINCREMENT';
    }
    if (col.unique && !col.primaryKey) {
      sql += ' UNIQUE';
    }
    if (!col.nullable && !col.primaryKey) {
      sql += ' NOT NULL';
    }

    if (col.defaultValue !== undefined) {
      const defaultVal =
        typeof col.defaultValue === 'string' ? `'${col.defaultValue}'` : col.defaultValue;
      sql += ` DEFAULT ${defaultVal}`;
    }

    return sql;
  });

  let createSQL = `CREATE TABLE IF NOT EXISTS ${table.name} (\n  `;
  createSQL += columnDefs.join(',\n  ');
  createSQL += '\n);';

  if (table.indexes && table.indexes.length > 0) {
    for (const index of table.indexes) {
      const unique = index.unique ? 'UNIQUE ' : '';
      createSQL += `\nCREATE ${unique}INDEX IF NOT EXISTS ${index.name} ON ${table.name} (${index.columns.join(', ')});`;
    }
  }

  return createSQL;
}

/**
 * 生成 INSERT SQL
 */
export function generateInsertSQL(
  table: string,
  data: Record<string, unknown>
): { sql: string; params: unknown[] } {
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
  data: Record<string, unknown>,
  whereColumn: string,
  whereValue: unknown
): { sql: string; params: unknown[] } {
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
  where?: Record<string, unknown>,
  orderBy?: string,
  limit?: number
): { sql: string; params: unknown[] } {
  let sql = `SELECT ${columns.join(', ')} FROM ${table}`;
  const params: unknown[] = [];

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
export function generateSoftDeleteSQL(
  table: string,
  idColumn = 'id'
): { sql: string; params: unknown[] } {
  const sql = `UPDATE ${table} SET deletedAt = ? WHERE ${idColumn} = ?;`;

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
  private db: unknown = null;
  private initialized = false;

  /**
   * 初始化資料庫
   */
  async initialize(_dbPath = ':memory:'): Promise<void> {
    // 注意：實際實作需載入 sqlite-wasm
    // const { initSqlJs } = await import('sql.js');
    // const SQL = await initSqlJs({ locateFile: file => `https://path/to/${file}` });
    // this.db = new SQL.Database();

    this.initialized = true;
  }

  /**
   * 建立資料表
   */
  async createTables(...tables: TableDef[]): Promise<void> {
    if (!this.initialized) {
      throw new Error('資料庫未初始化');
    }

    for (const table of tables) {
      generateCreateTableSQL(table);
      // 實際執行：this.db.exec(sql);
    }
  }

  /**
   * 插入資料
   */
  async insert<T extends Record<string, unknown>>(table: string, data: T): Promise<number> {
    generateInsertSQL(table, data);
    // 實際執行：this.db.run(sql, params);
    // return this.db.exec('SELECT last_insert_rowid()')[0].getValue(0) as number;

    return 1; // 模擬
  }

  /**
   * 查詢資料
   */
  async query<T>(table: string, where?: Record<string, unknown>, limit?: number): Promise<T[]> {
    generateSelectSQL(table, ['*'], where, undefined, limit);
    // 實際執行：const stmt = this.db.prepare(sql);
    // const results: T[] = [];
    // while (stmt.step()) { results.push(stmt.getAsObject() as T); }

    return [] as T[]; // 模擬
  }

  /**
   * 更新資料
   */
  async update<T extends Record<string, unknown>>(
    table: string,
    id: string,
    data: T,
    idColumn = 'id'
  ): Promise<number> {
    generateUpdateSQL(table, data, idColumn, id);
    // 實際執行：this.db.run(sql, params);
    // return this.db.getRowsModified();

    return 1; // 模擬
  }

  /**
   * Soft Delete
   */
  async softDelete(table: string, _id: string, idColumn = 'id'): Promise<void> {
    generateSoftDeleteSQL(table, idColumn);
    // 實際執行：this.db.run(sql, [Date.now(), id]);
  }

  /**
   * 事務處理
   */
  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    try {
      // 實際執行：this.db.exec('BEGIN');
      const result = await callback();
      // this.db.exec('COMMIT');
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
  changes: Record<string, unknown>;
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
  }

  /**
   * 同步到遠端
   */
  async syncToRemote(_serverUrl: string): Promise<void> {
    if (this.pendingOps.length === 0) {
      return;
    }

    // 實際實作：fetch POST to server
    // const response = await fetch(`${serverUrl}/api/sync`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ operations: this.pendingOps })
    // });

    // 模擬成功
    this.pendingOps = [];
  }

  /**
   * 從遠端接收操作
   */
  async receiveRemoteOps(_ops: SyncOperation[]): Promise<void> {
    // 實際實作：逐筆應用遠端操作 (CRDT 合併)
  }

  /**
   * 取得待同步操作
   */
  getPendingOps(): SyncOperation[] {
    return [...this.pendingOps];
  }
}
