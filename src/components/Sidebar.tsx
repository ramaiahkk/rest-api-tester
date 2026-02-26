import { useState } from 'react';
import {
  Plus,
  Search,
  ChevronRight,
  ChevronDown,
  Folder,
  FileJson,
  Trash2,
  Copy,
  Download,
  Upload,
  Settings,
} from 'lucide-react';
import type { RequestConfig, Environment } from '../types';
import { getMethodColor } from '../utils/helpers';

interface SidebarProps {
  requests: RequestConfig[];
  environments: Environment[];
  activeRequestId: string | null;
  activeEnvironmentId: string | null;
  onSelectRequest: (id: string) => void;
  onCreateRequest: () => void;
  onDeleteRequest: (id: string) => void;
  onDuplicateRequest: (id: string) => void;
  onExport: () => void;
  onImport: (json: string) => void;
  onSelectEnvironment: (id: string | null) => void;
  onCreateEnvironment: (name: string) => void;
  onDeleteEnvironment: (id: string) => void;
  onManageEnvironments: () => void;
}

interface TreeNode {
  label: string;
  children: Map<string, TreeNode>;
  requests: RequestConfig[];
}

function buildTree(requests: RequestConfig[]): TreeNode {
  const root: TreeNode = { label: 'root', children: new Map(), requests: [] };

  for (const req of requests) {
    const service = req.service || 'Unsorted';
    const api = req.api || 'Default API';
    const env = req.environment || 'Default Env';
    const scenario = req.scenario || 'Default Scenario';

    if (!root.children.has(service)) {
      root.children.set(service, { label: service, children: new Map(), requests: [] });
    }
    const svcNode = root.children.get(service)!;

    if (!svcNode.children.has(api)) {
      svcNode.children.set(api, { label: api, children: new Map(), requests: [] });
    }
    const apiNode = svcNode.children.get(api)!;

    if (!apiNode.children.has(env)) {
      apiNode.children.set(env, { label: env, children: new Map(), requests: [] });
    }
    const envNode = apiNode.children.get(env)!;

    if (!envNode.children.has(scenario)) {
      envNode.children.set(scenario, { label: scenario, children: new Map(), requests: [] });
    }
    const scenarioNode = envNode.children.get(scenario)!;
    scenarioNode.requests.push(req);
  }

  return root;
}

function TreeView({
  node,
  depth,
  activeRequestId,
  onSelectRequest,
  onDeleteRequest,
  onDuplicateRequest,
  searchTerm,
}: {
  node: TreeNode;
  depth: number;
  activeRequestId: string | null;
  onSelectRequest: (id: string) => void;
  onDeleteRequest: (id: string) => void;
  onDuplicateRequest: (id: string) => void;
  searchTerm: string;
}) {
  const [expanded, setExpanded] = useState(true);
  const [hoveredReq, setHoveredReq] = useState<string | null>(null);

  const hasContent = node.requests.length > 0 || node.children.size > 0;
  if (!hasContent) return null;

  // Filter requests if searching
  const filteredRequests = searchTerm
    ? node.requests.filter(
        r =>
          r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.url.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : node.requests;

  return (
    <div>
      {depth > 0 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 w-full px-2 py-1 text-sm text-gray-300 hover:bg-gray-700/50 rounded transition-colors"
          style={{ paddingLeft: `${depth * 12}px` }}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          <Folder size={14} className="text-yellow-500" />
          <span className="truncate">{node.label}</span>
          <span className="ml-auto text-xs text-gray-500">{node.requests.length}</span>
        </button>
      )}

      {(expanded || depth === 0) && (
        <>
          {Array.from(node.children.entries()).map(([key, child]) => (
            <TreeView
              key={key}
              node={child}
              depth={depth + 1}
              activeRequestId={activeRequestId}
              onSelectRequest={onSelectRequest}
              onDeleteRequest={onDeleteRequest}
              onDuplicateRequest={onDuplicateRequest}
              searchTerm={searchTerm}
            />
          ))}

          {filteredRequests.map(req => (
            <div
              key={req.id}
              className={`flex items-center gap-1 px-2 py-1 text-sm cursor-pointer rounded transition-colors group ${
                activeRequestId === req.id ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700/50'
              }`}
              style={{ paddingLeft: `${(depth + 1) * 12}px` }}
              onClick={() => onSelectRequest(req.id)}
              onMouseEnter={() => setHoveredReq(req.id)}
              onMouseLeave={() => setHoveredReq(null)}
            >
              <FileJson size={14} className="text-gray-500 shrink-0" />
              <span className={`font-mono text-xs font-bold ${getMethodColor(req.method)} shrink-0`}>
                {req.method}
              </span>
              <span className="truncate">{req.name}</span>
              {hoveredReq === req.id && (
                <div className="ml-auto flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onDuplicateRequest(req.id);
                    }}
                    className="p-0.5 hover:bg-gray-600 rounded"
                    title="Duplicate"
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onDeleteRequest(req.id);
                    }}
                    className="p-0.5 hover:bg-red-600 rounded"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default function Sidebar({
  requests,
  environments,
  activeRequestId,
  activeEnvironmentId,
  onSelectRequest,
  onCreateRequest,
  onDeleteRequest,
  onDuplicateRequest,
  onExport,
  onImport,
  onSelectEnvironment,
  onCreateEnvironment,
  onDeleteEnvironment,
  onManageEnvironments,
}: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showEnvPanel, setShowEnvPanel] = useState(false);
  const [newEnvName, setNewEnvName] = useState('');

  const tree = buildTree(requests);

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          onImport(reader.result as string);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-r border-gray-700">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-sm font-bold text-white tracking-wide">API Tester</h1>
          <div className="flex items-center gap-1">
            <button
              onClick={onExport}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="Export Collection"
            >
              <Download size={14} />
            </button>
            <button
              onClick={handleImport}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="Import Collection"
            >
              <Upload size={14} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search requests..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-7 pr-2 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* New Request Button */}
      <div className="px-3 py-2">
        <button
          onClick={onCreateRequest}
          className="flex items-center gap-2 w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors"
        >
          <Plus size={14} />
          New Request
        </button>
      </div>

      {/* Request Tree */}
      <div className="flex-1 overflow-y-auto px-1 py-1">
        {requests.length === 0 ? (
          <div className="text-center text-gray-500 text-xs py-8 px-4">
            No saved requests yet. Create a new request and save it to see it here.
          </div>
        ) : (
          <TreeView
            node={tree}
            depth={0}
            activeRequestId={activeRequestId}
            onSelectRequest={onSelectRequest}
            onDeleteRequest={onDeleteRequest}
            onDuplicateRequest={onDuplicateRequest}
            searchTerm={searchTerm}
          />
        )}
      </div>

      {/* Environment Selector */}
      <div className="border-t border-gray-700 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Environment</span>
          <button
            onClick={() => setShowEnvPanel(!showEnvPanel)}
            className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
            title="Manage Environments"
          >
            <Settings size={14} />
          </button>
        </div>

        <select
          value={activeEnvironmentId || ''}
          onChange={e => onSelectEnvironment(e.target.value || null)}
          className="w-full px-2 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm text-gray-300 focus:outline-none focus:border-blue-500"
        >
          <option value="">No Environment</option>
          {environments.map(env => (
            <option key={env.id} value={env.id}>
              {env.name}
            </option>
          ))}
        </select>

        {showEnvPanel && (
          <div className="mt-2 p-2 bg-gray-800 border border-gray-700 rounded">
            <div className="flex gap-1 mb-2">
              <input
                type="text"
                placeholder="New environment name"
                value={newEnvName}
                onChange={e => setNewEnvName(e.target.value)}
                className="flex-1 px-2 py-1 bg-gray-900 border border-gray-600 rounded text-xs text-gray-300 focus:outline-none focus:border-blue-500"
                onKeyDown={e => {
                  if (e.key === 'Enter' && newEnvName.trim()) {
                    onCreateEnvironment(newEnvName.trim());
                    setNewEnvName('');
                  }
                }}
              />
              <button
                onClick={() => {
                  if (newEnvName.trim()) {
                    onCreateEnvironment(newEnvName.trim());
                    setNewEnvName('');
                  }
                }}
                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded"
              >
                Add
              </button>
            </div>
            {environments.map(env => (
              <div key={env.id} className="flex items-center justify-between py-1">
                <button
                  onClick={() => onManageEnvironments()}
                  className="text-xs text-gray-300 hover:text-white"
                >
                  {env.name}
                </button>
                <button
                  onClick={() => onDeleteEnvironment(env.id)}
                  className="p-0.5 text-gray-500 hover:text-red-400"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
