/**
 * 🔮 Soul Entity List Component
 * 
 * 顯示 Soul Entities 清單，支援搜尋、篩選、分頁
 */

'use client';

import React, { useState, useEffect } from 'react';

interface SoulEntity {
  id: string;
  chapterId: string;
  title: string;
  status: 'draft' | 'review' | 'approved' | 'published' | 'archived';
  updatedAt: number;
}

interface SoulEntityListProps {
  initialData?: SoulEntity[];
  onEntityClick?: (entity: SoulEntity) => void;
}

const STATUS_LABELS: Record<SoulEntity['status'], string> = {
  draft: '📝 草稿',
  review: '🔍 審查中',
  approved: '✅ 已批准',
  published: '🌟 已發佈',
  archived: '🗄️ 已歸檔'
};

const STATUS_COLORS: Record<SoulEntity['status'], string> = {
  draft: 'bg-gray-100 text-gray-800',
  review: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  published: 'bg-blue-100 text-blue-800',
  archived: 'bg-purple-100 text-purple-800'
};

export default function SoulEntityList({ 
  initialData = [], 
  onEntityClick 
}: SoulEntityListProps) {
  const [entities, setEntities] = useState<SoulEntity[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // 載入資料
  useEffect(() => {
    loadEntities();
  }, []);

  async function loadEntities() {
    setLoading(true);
    try {
      const response = await fetch('/api/soul');
      const result = await response.json();
      if (result.success) {
        setEntities(result.data);
      }
    } catch (error) {
      console.error('Failed to load entities:', error);
    } finally {
      setLoading(false);
    }
  }

  // 篩選實體
  const filteredEntities = entities.filter(entity => {
    const matchesSearch = entity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entity.chapterId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || entity.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleEntityClick = (entity: SoulEntity) => {
    setSelectedId(entity.id);
    onEntityClick?.(entity);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      {/* 搜尋與篩選 */}
      <div className="mb-6 flex gap-4">
        <input
          type="text"
          placeholder="🔍 搜尋章節或標題..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">全部狀態</option>
          <option value="draft">草稿</option>
          <option value="review">審查中</option>
          <option value="approved">已批准</option>
          <option value="published">已發佈</option>
          <option value="archived">已歸檔</option>
        </select>
      </div>

      {/* 清單 */}
      {loading ? (
        <div className="text-center py-8 text-gray-500">載入中...</div>
      ) : filteredEntities.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          {searchTerm || statusFilter !== 'all' ? '無符合條件的項目' : '尚無 Soul Entities'}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntities.map(entity => (
            <div
              key={entity.id}
              onClick={() => handleEntityClick(entity)}
              className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                selectedId === entity.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono text-gray-500">{entity.chapterId}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[entity.status]}`}>
                      {STATUS_LABELS[entity.status]}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{entity.title}</h3>
                </div>
                <div className="text-sm text-gray-500">
                  {formatDate(entity.updatedAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 統計 */}
      <div className="mt-6 pt-4 border-t text-sm text-gray-500">
        顯示 {filteredEntities.length} / {entities.length} 個項目
      </div>
    </div>
  );
}
