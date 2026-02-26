import { X } from 'lucide-react';
import type { RequestConfig } from '../types';
import { getMethodColor } from '../utils/helpers';

interface TabBarProps {
  openTabs: string[];
  requests: RequestConfig[];
  activeRequestId: string | null;
  draftRequest: RequestConfig | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
}

export default function TabBar({ openTabs, requests, activeRequestId, draftRequest, onSelectTab, onCloseTab }: TabBarProps) {
  if (openTabs.length === 0) return null;

  const getRequest = (id: string): RequestConfig | undefined => {
    if (draftRequest && draftRequest.id === id) return draftRequest;
    return requests.find(r => r.id === id);
  };

  return (
    <div className="flex items-center bg-gray-900 border-b border-gray-700 overflow-x-auto">
      {openTabs.map(tabId => {
        const req = getRequest(tabId);
        if (!req) return null;
        const isActive = tabId === activeRequestId;
        const isSaved = requests.some(r => r.id === tabId);

        return (
          <div
            key={tabId}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm cursor-pointer border-r border-gray-700 min-w-0 group ${
              isActive
                ? 'bg-gray-800 text-white border-b-2 border-b-blue-500'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
            }`}
            onClick={() => onSelectTab(tabId)}
          >
            <span className={`font-mono text-xs font-bold ${getMethodColor(req.method)} shrink-0`}>
              {req.method}
            </span>
            <span className="truncate max-w-32">
              {req.name || 'Untitled'}
            </span>
            {!isSaved && (
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" title="Unsaved" />
            )}
            <button
              onClick={e => {
                e.stopPropagation();
                onCloseTab(tabId);
              }}
              className="p-0.5 rounded hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
