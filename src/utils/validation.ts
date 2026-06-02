import { ExportData } from '@/types';

export function validateExportData(data: unknown): { valid: boolean; error?: string; data?: ExportData } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: '无效的数据格式：数据必须是一个对象' };
  }

  const obj = data as Record<string, unknown>;

  if (!obj.version || typeof obj.version !== 'string') {
    return { valid: false, error: '缺少 version 字段' };
  }

  if (!obj.exportedAt || typeof obj.exportedAt !== 'string') {
    return { valid: false, error: '缺少 exportedAt 字段' };
  }

  if (!obj.items || !Array.isArray(obj.items)) {
    return { valid: false, error: '缺少 items 数组' };
  }

  for (let i = 0; i < obj.items.length; i++) {
    const item = obj.items[i] as Record<string, unknown>;
    if (!item.id || typeof item.id !== 'string') {
      return { valid: false, error: `第 ${i + 1} 个事项缺少 id` };
    }
    if (!item.name || typeof item.name !== 'string') {
      return { valid: false, error: `第 ${i + 1} 个事项缺少 name` };
    }
    if (!item.startTime || typeof item.startTime !== 'string') {
      return { valid: false, error: `第 ${i + 1} 个事项缺少 startTime` };
    }
    if (!item.endTime || typeof item.endTime !== 'string') {
      return { valid: false, error: `第 ${i + 1} 个事项缺少 endTime` };
    }
    if (!item.color || typeof item.color !== 'string') {
      return { valid: false, error: `第 ${i + 1} 个事项缺少 color` };
    }
    if (typeof item.trackIndex !== 'number') {
      return { valid: false, error: `第 ${i + 1} 个事项缺少 trackIndex` };
    }
    if (isNaN(new Date(item.startTime as string).getTime())) {
      return { valid: false, error: `第 ${i + 1} 个事项的 startTime 无效` };
    }
    if (isNaN(new Date(item.endTime as string).getTime())) {
      return { valid: false, error: `第 ${i + 1} 个事项的 endTime 无效` };
    }
  }

  return { valid: true, data: data as ExportData };
}
