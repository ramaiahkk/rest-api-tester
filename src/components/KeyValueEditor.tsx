import { Plus, Trash2 } from 'lucide-react';
import type { KeyValuePair } from '../types';
import { createKeyValuePair } from '../utils/helpers';

interface KeyValueEditorProps {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export default function KeyValueEditor({
  pairs,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: KeyValueEditorProps) {
  const updatePair = (id: string, field: keyof KeyValuePair, value: string | boolean) => {
    onChange(pairs.map(p => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const removePair = (id: string) => {
    const next = pairs.filter(p => p.id !== id);
    onChange(next.length === 0 ? [createKeyValuePair()] : next);
  };

  const addPair = () => {
    onChange([...pairs, createKeyValuePair()]);
  };

  return (
    <div className="space-y-1">
      {pairs.map((pair) => (
        <div key={pair.id} className="flex items-center gap-1.5 group">
          <input
            type="checkbox"
            checked={pair.enabled}
            onChange={e => updatePair(pair.id, 'enabled', e.target.checked)}
            className="w-3.5 h-3.5 rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-0 focus:ring-offset-0 shrink-0 accent-blue-500"
          />
          <input
            type="text"
            value={pair.key}
            onChange={e => updatePair(pair.id, 'key', e.target.value)}
            placeholder={keyPlaceholder}
            className="flex-1 px-2 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
          />
          <input
            type="text"
            value={pair.value}
            onChange={e => updatePair(pair.id, 'value', e.target.value)}
            placeholder={valuePlaceholder}
            className="flex-1 px-2 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
          />
          <button
            onClick={() => removePair(pair.id)}
            className="p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        onClick={addPair}
        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-blue-400 transition-colors"
      >
        <Plus size={12} />
        Add
      </button>
    </div>
  );
}
