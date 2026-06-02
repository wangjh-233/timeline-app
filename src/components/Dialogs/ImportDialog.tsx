import { useState, useCallback, useRef } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { validateExportData } from '@/utils/validation';
import { readJSONFile } from '@/utils/export';
import { ExportData } from '@/types';
import { X, Upload, FileJson, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ImportDialog() {
  const importDialog = useTimelineStore((s) => s.importDialog);
  const setImportDialog = useTimelineStore((s) => s.setImportDialog);
  const setItems = useTimelineStore((s) => s.setItems);
  const setSettings = useTimelineStore((s) => s.setSettings);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      setStatus('loading');
      setMessage('');
      try {
        const raw = await readJSONFile(file);
        const result = validateExportData(raw);
        if (!result.valid || !result.data) {
          setStatus('error');
          setMessage(result.error || '验证失败');
          return;
        }
        const data = result.data;
        setItems(data.items);
        if (data.timelineState) {
          setSettings(data.timelineState as { scaleMode: '1h' | '4h' | '1d'; scaleWidth: number });
        }
        setStatus('success');
        setMessage(`成功导入 ${data.items.length} 个事项`);
        setTimeout(() => {
          setImportDialog(false);
          setStatus('idle');
        }, 1500);
      } catch (err) {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : '导入失败');
      }
    },
    [setItems, setSettings, setImportDialog]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragOver(false), []);

  if (!importDialog.visible) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="tl-dialog-overlay absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => {
          if (status !== 'loading') setImportDialog(false);
        }}
      />
      <div className="tl-dialog-card relative w-[420px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/90">导入数据</h3>
          <button
            className="text-gray-500 hover:text-gray-300 transition-colors"
            onClick={() => setImportDialog(false)}
            disabled={status === 'loading'}
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          <div
            className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
              dragOver
                ? 'border-violet-400/50 bg-violet-500/[0.04]'
                : 'border-white/[0.08] hover:border-white/[0.15]'
            } ${status === 'loading' ? 'pointer-events-none opacity-60' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileSelect}
            />
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              dragOver ? 'bg-violet-500/[0.12]' : 'bg-white/[0.04]'
            }`}>
              <Upload size={22} className={dragOver ? 'text-violet-400' : 'text-gray-500'} />
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">
                {dragOver ? '释放文件以导入' : '点击选择或拖拽 JSON 文件到此处'}
              </p>
              <p className="text-[11px] text-gray-600 mt-1">仅支持 .json 格式</p>
            </div>
          </div>

          {status === 'loading' && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-400">
              <div className="w-4 h-4 border-2 border-gray-500 border-t-violet-400 rounded-full animate-spin" />
              正在解析文件...
            </div>
          )}

          {status === 'success' && (
            <div className="mt-4 flex items-center gap-2 px-3 py-2.5 bg-emerald-500/[0.08] border border-emerald-500/[0.15] rounded-lg">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-emerald-400">{message}</span>
            </div>
          )}

          {status === 'error' && (
            <div className="mt-4 flex items-center gap-2 px-3 py-2.5 bg-red-500/[0.08] border border-red-500/[0.15] rounded-lg">
              <AlertCircle size={16} className="text-red-400 shrink-0" />
              <span className="text-xs text-red-400">{message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
