import { useState, useCallback, useEffect } from 'react';
import type { RequestConfig, Environment, ResponseData } from '../types';
import { createDefaultRequest, createId, createKeyValuePair } from '../utils/helpers';

const STORAGE_KEY = 'rest-api-tester-data';

interface AppState {
  requests: RequestConfig[];
  environments: Environment[];
  activeRequestId: string | null;
  activeEnvironmentId: string | null;
  response: ResponseData | null;
  isLoading: boolean;
  openTabs: string[];
}

function loadFromStorage(): { requests: RequestConfig[]; environments: Environment[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return {
        requests: data.requests || [],
        environments: data.environments || [],
      };
    }
  } catch {
    // ignore
  }
  return { requests: [], environments: [] };
}

function saveToStorage(requests: RequestConfig[], environments: Environment[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ requests, environments }));
}

export function useAppStore() {
  const stored = loadFromStorage();
  const [requests, setRequests] = useState<RequestConfig[]>(stored.requests);
  const [environments, setEnvironments] = useState<Environment[]>(stored.environments);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [activeEnvironmentId, setActiveEnvironmentId] = useState<string | null>(null);
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [draftRequest, setDraftRequest] = useState<RequestConfig | null>(null);

  useEffect(() => {
    saveToStorage(requests, environments);
  }, [requests, environments]);

  const activeRequest = activeRequestId
    ? (draftRequest && draftRequest.id === activeRequestId
        ? draftRequest
        : requests.find(r => r.id === activeRequestId) || null)
    : null;

  const activeEnvironment = activeEnvironmentId
    ? environments.find(e => e.id === activeEnvironmentId) || null
    : null;

  const createNewRequest = useCallback(() => {
    const req = createDefaultRequest();
    setDraftRequest(req);
    setActiveRequestId(req.id);
    setOpenTabs(prev => [...prev.filter(t => t !== req.id), req.id]);
    setResponse(null);
    return req;
  }, []);

  const updateActiveRequest = useCallback((updates: Partial<RequestConfig>) => {
    if (!activeRequestId) return;
    // Check if it's a saved request
    setRequests(prev => {
      const idx = prev.findIndex(r => r.id === activeRequestId);
      if (idx >= 0) {
        const updated = { ...prev[idx], ...updates, updatedAt: Date.now() };
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return prev;
    });
    // Also update draft if it's the active one
    setDraftRequest(prev => {
      if (prev && prev.id === activeRequestId) {
        return { ...prev, ...updates, updatedAt: Date.now() };
      }
      return prev;
    });
  }, [activeRequestId]);

  const saveRequest = useCallback((request: RequestConfig) => {
    setRequests(prev => {
      const idx = prev.findIndex(r => r.id === request.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...request, updatedAt: Date.now() };
        return next;
      }
      return [...prev, { ...request, updatedAt: Date.now() }];
    });
    // Clear draft since it's now saved
    setDraftRequest(prev => {
      if (prev && prev.id === request.id) return null;
      return prev;
    });
  }, []);

  const deleteRequest = useCallback((id: string) => {
    setRequests(prev => prev.filter(r => r.id !== id));
    setOpenTabs(prev => prev.filter(t => t !== id));
    if (activeRequestId === id) {
      setActiveRequestId(null);
      setResponse(null);
    }
    setDraftRequest(prev => {
      if (prev && prev.id === id) return null;
      return prev;
    });
  }, [activeRequestId]);

  const selectRequest = useCallback((id: string) => {
    setActiveRequestId(id);
    setOpenTabs(prev => prev.includes(id) ? prev : [...prev, id]);
    setResponse(null);
    // Clear draft if selecting a saved request
    setDraftRequest(prev => {
      if (prev && prev.id !== id) return null;
      return prev;
    });
  }, []);

  const closeTab = useCallback((id: string) => {
    setOpenTabs(prev => {
      const next = prev.filter(t => t !== id);
      if (activeRequestId === id) {
        setActiveRequestId(next.length > 0 ? next[next.length - 1] : null);
        setResponse(null);
      }
      return next;
    });
    setDraftRequest(prev => {
      if (prev && prev.id === id) return null;
      return prev;
    });
  }, [activeRequestId]);

  const duplicateRequest = useCallback((id: string) => {
    const original = requests.find(r => r.id === id);
    if (!original) return;
    const dup = { ...original, id: createId(), name: `${original.name} (copy)`, createdAt: Date.now(), updatedAt: Date.now() };
    setRequests(prev => [...prev, dup]);
    setActiveRequestId(dup.id);
    setOpenTabs(prev => [...prev, dup.id]);
  }, [requests]);

  // Environments
  const createEnvironment = useCallback((name: string) => {
    const env: Environment = {
      id: createId(),
      name,
      variables: [createKeyValuePair()],
    };
    setEnvironments(prev => [...prev, env]);
    return env;
  }, []);

  const updateEnvironment = useCallback((id: string, updates: Partial<Environment>) => {
    setEnvironments(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  }, []);

  const deleteEnvironment = useCallback((id: string) => {
    setEnvironments(prev => prev.filter(e => e.id !== id));
    if (activeEnvironmentId === id) setActiveEnvironmentId(null);
  }, [activeEnvironmentId]);

  // Import/Export
  const exportData = useCallback(() => {
    const data = JSON.stringify({ requests, environments }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rest-api-tester-export.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [requests, environments]);

  const importData = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.requests) setRequests(prev => [...prev, ...data.requests]);
      if (data.environments) setEnvironments(prev => [...prev, ...data.environments]);
      return true;
    } catch {
      return false;
    }
  }, []);

  const state: AppState = {
    requests,
    environments,
    activeRequestId,
    activeEnvironmentId,
    response,
    isLoading,
    openTabs,
  };

  return {
    ...state,
    activeRequest,
    activeEnvironment,
    draftRequest,
    setActiveRequestId,
    setActiveEnvironmentId,
    setResponse,
    setIsLoading,
    createNewRequest,
    updateActiveRequest,
    saveRequest,
    deleteRequest,
    selectRequest,
    closeTab,
    duplicateRequest,
    createEnvironment,
    updateEnvironment,
    deleteEnvironment,
    exportData,
    importData,
  };
}
