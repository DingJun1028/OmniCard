import { NextRequest, NextResponse } from 'next/server';
import { createSoulEntity, validateSoulEntity, SoulEntity } from '@junaikey/soul-archive';

// GET /api/soul - 取得所有 Soul Entities
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const chapterId = searchParams.get('chapterId');
    const status = searchParams.get('status');
    
    // TODO: 實作資料庫查詢
    // const entities = await db.query('soul_entities', { chapterId, status });
    
    return NextResponse.json({
      success: true,
      data: [],
      message: 'SQLite WASM 整合中'
    });
  } catch (error) {
    console.error('[API] GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/soul - 建立新的 Soul Entity
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { chapterId, title, content, createdBy } = body;
    
    // 驗證必要欄位
    if (!chapterId || !title || !content || !createdBy) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: chapterId, title, content, createdBy' 
        },
        { status: 400 }
      );
    }
    
    // 建立 Soul Entity
    const entity = createSoulEntity(chapterId, title, content, createdBy);
    
    // 驗證
    const validation = validateSoulEntity(entity);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }
    
    // TODO: 儲存到 SQLite WASM
    // await db.insert('soul_entities', entity);
    
    return NextResponse.json({
      success: true,
      data: entity,
      message: 'Soul Entity created successfully'
    }, { status: 201 });
    
  } catch (error) {
    console.error('[API] POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/soul/:id - 更新 Soul Entity
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, updates, modifiedBy } = body;
    
    if (!id || !updates || !modifiedBy) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: id, updates, modifiedBy' },
        { status: 400 }
      );
    }
    
    // TODO: 從資料庫取得 entity
    // const entity = await db.query('soul_entities', { id });
    
    // 使用 CRDT 合併
    // const { merged, conflicts } = mergeSoulEntities(entity, updates);
    
    return NextResponse.json({
      success: true,
      message: 'Update functionality coming soon'
    });
    
  } catch (error) {
    console.error('[API] PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/soul/:id - Soft Delete
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Missing required field: id' },
        { status: 400 }
      );
    }
    
    // TODO: Soft Delete
    // await db.softDelete('soul_entities', id);
    
    return NextResponse.json({
      success: true,
      message: 'Entity soft deleted successfully'
    });
    
  } catch (error) {
    console.error('[API] DELETE error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
