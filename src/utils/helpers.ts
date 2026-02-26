import { v4Style } from './uid';
import type { KeyValuePair, RequestConfig, AuthConfig } from '../types';

export function createId(): string {
  return v4Style();
}

export function createKeyValuePair(key = '', value = '', enabled = true): KeyValuePair {
  return { id: createId(), key, value, enabled };
}

export function createDefaultAuth(): AuthConfig {
  return { type: 'none' };
}

export function createDefaultRequest(overrides: Partial<RequestConfig> = {}): RequestConfig {
  return {
    id: createId(),
    name: 'New Request',
    method: 'GET',
    url: '',
    params: [createKeyValuePair()],
    headers: [createKeyValuePair()],
    bodyType: 'none',
    body: '',
    formData: [createKeyValuePair()],
    auth: createDefaultAuth(),
    service: '',
    api: '',
    environment: '',
    scenario: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatResponseTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return 'text-green-400';
  if (status >= 300 && status < 400) return 'text-blue-400';
  if (status >= 400 && status < 500) return 'text-yellow-400';
  if (status >= 500) return 'text-red-400';
  return 'text-gray-400';
}

export function getStatusBgColor(status: number): string {
  if (status >= 200 && status < 300) return 'bg-green-900/30 border-green-700';
  if (status >= 300 && status < 400) return 'bg-blue-900/30 border-blue-700';
  if (status >= 400 && status < 500) return 'bg-yellow-900/30 border-yellow-700';
  if (status >= 500) return 'bg-red-900/30 border-red-700';
  return 'bg-gray-900/30 border-gray-700';
}

export function getMethodColor(method: string): string {
  const colors: Record<string, string> = {
    GET: 'text-green-400',
    POST: 'text-yellow-400',
    PUT: 'text-blue-400',
    PATCH: 'text-purple-400',
    DELETE: 'text-red-400',
    HEAD: 'text-cyan-400',
    OPTIONS: 'text-gray-400',
  };
  return colors[method] || 'text-gray-400';
}

export function getMethodBgColor(method: string): string {
  const colors: Record<string, string> = {
    GET: 'bg-green-900/30',
    POST: 'bg-yellow-900/30',
    PUT: 'bg-blue-900/30',
    PATCH: 'bg-purple-900/30',
    DELETE: 'bg-red-900/30',
    HEAD: 'bg-cyan-900/30',
    OPTIONS: 'bg-gray-900/30',
  };
  return colors[method] || 'bg-gray-900/30';
}

export function tryParseJson(str: string): string {
  try {
    const parsed = JSON.parse(str);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return str;
  }
}

export function buildUrl(baseUrl: string, params: KeyValuePair[]): string {
  const enabledParams = params.filter(p => p.enabled && p.key.trim());
  if (enabledParams.length === 0) return baseUrl;

  const url = new URL(baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`);
  enabledParams.forEach(p => {
    url.searchParams.append(p.key, p.value);
  });
  return url.toString();
}
