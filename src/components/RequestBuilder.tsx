import { useState } from 'react';
import { Send, Save, Loader2 } from 'lucide-react';
import type { RequestConfig, HttpMethod, BodyType, AuthConfig, KeyValuePair } from '../types';
import KeyValueEditor from './KeyValueEditor';
import AuthEditor from './AuthEditor';
import { getMethodColor, getMethodBgColor } from '../utils/helpers';

interface RequestBuilderProps {
  request: RequestConfig;
  onUpdate: (updates: Partial<RequestConfig>) => void;
  onSend: () => void;
  onSave: () => void;
  isLoading: boolean;
}

const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const BODY_TYPES: { value: BodyType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'json', label: 'JSON' },
  { value: 'form-data', label: 'Form Data' },
  { value: 'x-www-form-urlencoded', label: 'x-www-form-urlencoded' },
  { value: 'raw', label: 'Raw' },
];

type TabId = 'params' | 'headers' | 'body' | 'auth';

export default function RequestBuilder({ request, onUpdate, onSend, onSave, isLoading }: RequestBuilderProps) {
  const [activeTab, setActiveTab] = useState<TabId>('params');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const tabs: { id: TabId; label: string; badge?: number }[] = [
    { id: 'params', label: 'Params', badge: request.params.filter(p => p.enabled && p.key).length },
    { id: 'headers', label: 'Headers', badge: request.headers.filter(h => h.enabled && h.key).length },
    { id: 'body', label: 'Body' },
    { id: 'auth', label: 'Auth', badge: request.auth.type !== 'none' ? 1 : 0 },
  ];

  const handleSaveClick = () => {
    if (!request.service || !request.name) {
      setShowSaveDialog(true);
    } else {
      onSave();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* URL Bar */}
      <div className="flex items-center gap-2 p-3 border-b border-gray-700">
        <select
          value={request.method}
          onChange={e => onUpdate({ method: e.target.value as HttpMethod })}
          className={`px-3 py-2 ${getMethodBgColor(request.method)} border border-gray-700 rounded text-sm font-bold ${getMethodColor(request.method)} focus:outline-none focus:border-blue-500 cursor-pointer`}
        >
          {HTTP_METHODS.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <input
          type="text"
          value={request.url}
          onChange={e => onUpdate({ url: e.target.value })}
          placeholder="Enter request URL (e.g., https://api.example.com/endpoint)"
          className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
          onKeyDown={e => {
            if (e.key === 'Enter' && !isLoading) {
              onSend();
            }
          }}
        />

        <button
          onClick={onSend}
          disabled={isLoading || !request.url.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded transition-colors"
        >
          {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          Send
        </button>

        <button
          onClick={handleSaveClick}
          className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 text-sm font-medium rounded transition-colors"
        >
          <Save size={16} />
          Save
        </button>
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div className="p-3 bg-gray-800/80 border-b border-gray-700">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Request Name *</label>
              <input
                type="text"
                value={request.name}
                onChange={e => onUpdate({ name: e.target.value })}
                placeholder="My Request"
                className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Service *</label>
              <input
                type="text"
                value={request.service}
                onChange={e => onUpdate({ service: e.target.value })}
                placeholder="e.g., User Service"
                className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">API</label>
              <input
                type="text"
                value={request.api}
                onChange={e => onUpdate({ api: e.target.value })}
                placeholder="e.g., Authentication"
                className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Environment</label>
              <input
                type="text"
                value={request.environment}
                onChange={e => onUpdate({ environment: e.target.value })}
                placeholder="e.g., Production"
                className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Scenario</label>
              <input
                type="text"
                value={request.scenario}
                onChange={e => onUpdate({ scenario: e.target.value })}
                placeholder="e.g., Happy Path"
                className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowSaveDialog(false)}
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onSave();
                setShowSaveDialog(false);
              }}
              disabled={!request.name.trim()}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm rounded transition-colors"
            >
              Save Request
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab.label}
            {tab.badge ? (
              <span className="ml-1.5 px-1.5 py-0.5 bg-gray-700 text-gray-300 text-xs rounded-full">
                {tab.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'params' && (
          <div>
            <div className="text-xs text-gray-400 mb-2">Query Parameters</div>
            <KeyValueEditor
              pairs={request.params}
              onChange={(params: KeyValuePair[]) => onUpdate({ params })}
              keyPlaceholder="Parameter name"
              valuePlaceholder="Parameter value"
            />
          </div>
        )}

        {activeTab === 'headers' && (
          <div>
            <div className="text-xs text-gray-400 mb-2">Request Headers</div>
            <KeyValueEditor
              pairs={request.headers}
              onChange={(headers: KeyValuePair[]) => onUpdate({ headers })}
              keyPlaceholder="Header name"
              valuePlaceholder="Header value"
            />
          </div>
        )}

        {activeTab === 'body' && (
          <div className="space-y-3">
            <div className="flex gap-2 flex-wrap">
              {BODY_TYPES.map(bt => (
                <button
                  key={bt.value}
                  onClick={() => onUpdate({ bodyType: bt.value })}
                  className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                    request.bodyType === bt.value
                      ? 'border-blue-500 text-blue-400 bg-blue-900/20'
                      : 'border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {bt.label}
                </button>
              ))}
            </div>

            {request.bodyType === 'none' && (
              <div className="text-sm text-gray-500 py-4 text-center">
                No body for this request.
              </div>
            )}

            {(request.bodyType === 'json' || request.bodyType === 'raw') && (
              <textarea
                value={request.body}
                onChange={e => onUpdate({ body: e.target.value })}
                placeholder={request.bodyType === 'json' ? '{\n  "key": "value"\n}' : 'Enter raw body content'}
                rows={12}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono resize-y"
              />
            )}

            {(request.bodyType === 'form-data' || request.bodyType === 'x-www-form-urlencoded') && (
              <KeyValueEditor
                pairs={request.formData}
                onChange={(formData: KeyValuePair[]) => onUpdate({ formData })}
                keyPlaceholder="Field name"
                valuePlaceholder="Field value"
              />
            )}
          </div>
        )}

        {activeTab === 'auth' && (
          <AuthEditor
            auth={request.auth}
            onChange={(auth: AuthConfig) => onUpdate({ auth })}
          />
        )}
      </div>
    </div>
  );
}
