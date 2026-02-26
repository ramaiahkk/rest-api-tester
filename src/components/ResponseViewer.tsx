import { useState } from 'react';
import type { ResponseData } from '../types';
import { getStatusColor, getStatusBgColor, formatBytes, formatResponseTime, tryParseJson } from '../utils/helpers';

interface ResponseViewerProps {
  response: ResponseData | null;
  isLoading: boolean;
}

type ResponseTab = 'body' | 'headers';

export default function ResponseViewer({ response, isLoading }: ResponseViewerProps) {
  const [activeTab, setActiveTab] = useState<ResponseTab>('body');
  const [wordWrap, setWordWrap] = useState(true);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <div className="text-sm text-gray-400">Sending request...</div>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-3">&#x2190;</div>
          <div className="text-sm">Enter a URL and click Send to get a response</div>
          <div className="text-xs mt-1 text-gray-600">Or press Enter in the URL field</div>
        </div>
      </div>
    );
  }

  const headerCount = Object.keys(response.headers).length;
  const formattedBody = response.contentType.includes('json') ? tryParseJson(response.body) : response.body;

  return (
    <div className="flex flex-col h-full">
      {/* Status Bar */}
      <div className={`flex items-center gap-3 px-3 py-2 border-b border-gray-700 ${getStatusBgColor(response.status)}`}>
        <div className="flex items-center gap-2">
          <span className={`font-bold text-sm ${getStatusColor(response.status)}`}>
            {response.status === 0 ? 'Error' : response.status}
          </span>
          <span className="text-sm text-gray-300">{response.statusText}</span>
        </div>
        <div className="flex items-center gap-3 ml-auto text-xs text-gray-400">
          <span>
            <span className="text-gray-500">Time: </span>
            <span className="text-green-400 font-mono">{formatResponseTime(response.responseTime)}</span>
          </span>
          <span>
            <span className="text-gray-500">Size: </span>
            <span className="text-blue-400 font-mono">{formatBytes(response.responseSize)}</span>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-gray-700">
        <button
          onClick={() => setActiveTab('body')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'body'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          Body
        </button>
        <button
          onClick={() => setActiveTab('headers')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'headers'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          Headers
          <span className="ml-1.5 px-1.5 py-0.5 bg-gray-700 text-gray-300 text-xs rounded-full">
            {headerCount}
          </span>
        </button>
        <div className="ml-auto px-3">
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={wordWrap}
              onChange={e => setWordWrap(e.target.checked)}
              className="w-3 h-3 rounded border-gray-600 bg-gray-800 text-blue-500 accent-blue-500"
            />
            Wrap
          </label>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'body' && (
          <pre
            className={`p-3 text-sm font-mono text-gray-200 ${wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}
          >
            {formattedBody || '(empty response)'}
          </pre>
        )}

        {activeTab === 'headers' && (
          <div className="p-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-2 px-2 text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                  <th className="text-left py-2 px-2 text-xs font-medium text-gray-400 uppercase tracking-wider">Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(response.headers).map(([key, value]) => (
                  <tr key={key} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="py-1.5 px-2 font-mono text-blue-400 align-top">{key}</td>
                    <td className="py-1.5 px-2 font-mono text-gray-300 break-all">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Response time in headers view too */}
            <div className="mt-4 p-3 bg-gray-800/50 border border-gray-700 rounded">
              <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-2">Response Metrics</div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-xs text-gray-500">Status</div>
                  <div className={`text-sm font-mono font-bold ${getStatusColor(response.status)}`}>
                    {response.status} {response.statusText}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Response Time</div>
                  <div className="text-sm font-mono font-bold text-green-400">
                    {formatResponseTime(response.responseTime)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Response Size</div>
                  <div className="text-sm font-mono font-bold text-blue-400">
                    {formatBytes(response.responseSize)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
