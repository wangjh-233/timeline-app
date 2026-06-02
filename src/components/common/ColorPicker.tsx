import { useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { PRESET_COLORS } from '@/types';
import { ChevronDown } from 'lucide-react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  itemId?: string;
}

export default function ColorPicker({ value, onChange, itemId }: ColorPickerProps) {
  const setCpDialog = useTimelineStore((s) => s.setColorPickerDialog);

  const openCustomDialog = useCallback(() => {
    const id = itemId || '';
    setCpDialog({ visible: true, itemId: id });
  }, [itemId, setCpDialog]);

  return (
    <div className="flex gap-1.5">
      {PRESET_COLORS.map((preset) => (
        <button
          key={preset}
          className={`w-7 h-7 rounded-md border transition-all ${value === preset || value.startsWith(preset) ? 'border-white scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
          style={{ background: preset }}
          onClick={() => onChange(preset)}
        />
      ))}
      <button
        className="w-7 h-7 rounded-md border border-white/[0.1] hover:scale-110 transition-all flex items-center justify-center overflow-hidden"
        style={{ background: value }}
        onClick={openCustomDialog}
        title="自定义颜色"
      >
        <ChevronDown size={12} className="text-white drop-shadow-md" />
      </button>
    </div>
  );
}
