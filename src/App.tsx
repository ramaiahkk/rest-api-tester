import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import TabBar from './components/TabBar';
import RequestBuilder from './components/RequestBuilder';
import ResponseViewer from './components/ResponseViewer';
import { useAppStore } from './store/useStore';
import { executeRequest } from './utils/requestRunner';
import { GripVertical } from 'lucide-react';

function App() {
  const store = useAppStore();
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [responseHeight, setResponseHeight] = useState(45);
  const [isDraggingSidebar, setIsDraggingSidebar] = useState(false);
  const [isDraggingResponse, setIsDraggingResponse] = useState(false);
  const [showEnvModal, setShowEnvModal] = useState(false);

  const handleSend = async () => {
    if (!store.activeRequest || !store.activeRequest.url.trim()) return;
    store.setIsLoading(true);
    store.setResponse(null);
    try {
      const resp = await executeRequest(store.activeRequest);
      store.setResponse(resp);
    } catch {
      store.setResponse({
        status: 0,
        statusText: 'Error',
        headers: {},
        body: 'An unexpected error occurred while sending the request.',
        contentType: 'text/plain',
        responseTime: 0,
        responseSize: 0,
      });
    } finally {
      store.setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!store.activeRequest) return;
    store.saveRequest(store.activeRequest);
  };

  const handleSidebarDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingSidebar(true);
    const startX = e.clientX;
    const startWidth = sidebarWidth;

    const onMouseMove = (ev: MouseEvent) => {
      const newWidth = Math.max(200, Math.min(500, startWidth + ev.clientX - startX));
      setSidebarWidth(newWidth);
    };

    const onMouseUp = () => {
      setIsDraggingSidebar(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleResponseDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingResponse(true);
    const container = document.getElementById('main-content');
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const startY = e.clientY;
    const startPct = responseHeight;

    const onMouseMove = (ev: MouseEvent) => {
      const deltaY = ev.clientY - startY;
      const deltaPct = (deltaY / containerRect.height) * 100;
      const newPct = Math.max(20, Math.min(80, startPct - deltaPct));
      setResponseHeight(newPct);
    };

    const onMouseUp = () => {
      setIsDraggingResponse(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
      {/* Sidebar */}
      <div style={{ width: `${sidebarWidth}px` }} className="shrink-0 h-full overflow-hidden">
        <Sidebar
          requests={store.requests}
          environments={store.environments}
          activeRequestId={store.activeRequestId}
          activeEnvironmentId={store.activeEnvironmentId}
          onSelectRequest={store.selectRequest}
          onCreateRequest={store.createNewRequest}
          onDeleteRequest={store.deleteRequest}
          onDuplicateRequest={store.duplicateRequest}
          onExport={store.exportData}
          onImport={store.importData}
          onSelectEnvironment={store.setActiveEnvironmentId}
          onCreateEnvironment={store.createEnvironment}
          onDeleteEnvironment={store.deleteEnvironment}
          onManageEnvironments={() => setShowEnvModal(true)}
        />
      </div>

      {/* Sidebar Resize Handle */}
      <div
        className={`w-1 cursor-col-resize hover:bg-blue-500/50 transition-colors shrink-0 ${isDraggingSidebar ? 'bg-blue-500' : 'bg-gray-700'}`}
        onMouseDown={handleSidebarDrag}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0" id="main-content">
        {/* Tab Bar */}
        <TabBar
          openTabs={store.openTabs}
          requests={store.requests}
          activeRequestId={store.activeRequestId}
          draftRequest={store.draftRequest}
          onSelectTab={store.selectRequest}
          onCloseTab={store.closeTab}
        />

        {store.activeRequest ? (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Request Builder */}
            <div style={{ height: `${100 - responseHeight}%` }} className="overflow-hidden border-b border-gray-700">
              <RequestBuilder
                request={store.activeRequest}
                onUpdate={store.updateActiveRequest}
                onSend={handleSend}
                onSave={handleSave}
                isLoading={store.isLoading}
              />
            </div>

            {/* Response Resize Handle */}
            <div
              className={`h-1.5 cursor-row-resize flex items-center justify-center hover:bg-blue-500/30 transition-colors ${isDraggingResponse ? 'bg-blue-500/30' : ''}`}
              onMouseDown={handleResponseDrag}
            >
              <GripVertical size={12} className="text-gray-600 rotate-90" />
            </div>

            {/* Response Viewer */}
            <div style={{ height: `${responseHeight}%` }} className="overflow-hidden">
              <ResponseViewer
                response={store.response}
                isLoading={store.isLoading}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-6xl mb-4">&#x1F680;</div>
              <h2 className="text-xl font-semibold mb-2">REST API Tester</h2>
              <p className="text-sm mb-6 max-w-md">
                Create a new request or select an existing one from the sidebar to get started.
              </p>
              <button
                onClick={store.createNewRequest}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors"
              >
                Create New Request
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Environment Manager Modal */}
      {showEnvModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowEnvModal(false)}>
          <div className="bg-gray-800 border border-gray-700 rounded-lg w-full max-w-lg p-6 max-h-96 overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-4">Manage Environments</h2>
            {store.environments.length === 0 ? (
              <p className="text-sm text-gray-400">No environments created yet. Create one from the sidebar.</p>
            ) : (
              <div className="space-y-4">
                {store.environments.map(env => (
                  <div key={env.id} className="p-3 bg-gray-900 border border-gray-700 rounded">
                    <div className="flex items-center justify-between mb-2">
                      <input
                        type="text"
                        value={env.name}
                        onChange={e => store.updateEnvironment(env.id, { name: e.target.value })}
                        className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        onClick={() => store.deleteEnvironment(env.id)}
                        className="px-2 py-1 text-xs text-red-400 hover:bg-red-900/30 rounded"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="text-xs text-gray-400 mb-1">Variables:</div>
                    {env.variables.map((v, vi) => (
                      <div key={v.id} className="flex gap-2 mb-1">
                        <input
                          type="text"
                          value={v.key}
                          onChange={e => {
                            const vars = [...env.variables];
                            vars[vi] = { ...vars[vi], key: e.target.value };
                            store.updateEnvironment(env.id, { variables: vars });
                          }}
                          placeholder="Key"
                          className="flex-1 px-2 py-1 bg-gray-800 border border-gray-600 rounded text-xs text-gray-300 font-mono focus:outline-none focus:border-blue-500"
                        />
                        <input
                          type="text"
                          value={v.value}
                          onChange={e => {
                            const vars = [...env.variables];
                            vars[vi] = { ...vars[vi], value: e.target.value };
                            store.updateEnvironment(env.id, { variables: vars });
                          }}
                          placeholder="Value"
                          className="flex-1 px-2 py-1 bg-gray-800 border border-gray-600 rounded text-xs text-gray-300 font-mono focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setShowEnvModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drag overlay to prevent iframe/selection issues */}
      {(isDraggingSidebar || isDraggingResponse) && (
        <div className="fixed inset-0 z-40 cursor-col-resize" />
      )}
    </div>
  );
}

export default App;
