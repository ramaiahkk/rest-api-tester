import type { RequestConfig, ResponseData, KeyValuePair, AuthConfig } from '../types';

function buildUrlWithParams(baseUrl: string, params: KeyValuePair[]): string {
  const enabledParams = params.filter(p => p.enabled && p.key.trim());
  if (enabledParams.length === 0) return baseUrl;

  try {
    const url = new URL(baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`);
    enabledParams.forEach(p => {
      url.searchParams.append(p.key, p.value);
    });
    return url.toString();
  } catch {
    // If URL parsing fails, manually append
    const separator = baseUrl.includes('?') ? '&' : '?';
    const qs = enabledParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
    return `${baseUrl}${separator}${qs}`;
  }
}

function applyAuthToRequest(
  headers: Record<string, string>,
  url: string,
  auth: AuthConfig
): { headers: Record<string, string>; url: string } {
  const h = { ...headers };
  let finalUrl = url;

  switch (auth.type) {
    case 'basic': {
      const encoded = btoa(`${auth.username}:${auth.password}`);
      h['Authorization'] = `Basic ${encoded}`;
      break;
    }
    case 'bearer': {
      const prefix = auth.prefix || 'Bearer';
      h['Authorization'] = `${prefix} ${auth.token}`;
      break;
    }
    case 'api-key': {
      if (auth.addTo === 'header') {
        h[auth.key] = auth.value;
      } else {
        const separator = finalUrl.includes('?') ? '&' : '?';
        finalUrl = `${finalUrl}${separator}${encodeURIComponent(auth.key)}=${encodeURIComponent(auth.value)}`;
      }
      break;
    }
    case 'oauth2': {
      if (auth.token) {
        h['Authorization'] = `Bearer ${auth.token}`;
      }
      break;
    }
    case 'digest': {
      // Digest auth note: browser fetch can't do true digest easily,
      // but we set what we can for the user
      h['Authorization'] = `Digest username="${auth.username}", realm="${auth.realm}", nonce="${auth.nonce}", algorithm=${auth.algorithm}, qop=${auth.qop}, opaque="${auth.opaque}"`;
      break;
    }
    case 'aws-sig': {
      // AWS Signature requires complex signing; provide header placeholders
      h['X-Amz-Date'] = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
      if (auth.sessionToken) {
        h['X-Amz-Security-Token'] = auth.sessionToken;
      }
      // Note: Full AWS Sig v4 signing would need a crypto library
      h['Authorization'] = `AWS4-HMAC-SHA256 Credential=${auth.accessKey}/.../${auth.region}/${auth.service}/aws4_request, SignedHeaders=host;x-amz-date, Signature=<computed>`;
      break;
    }
    case 'hawk': {
      h['Authorization'] = `Hawk id="${auth.hawkId}", ts="${Math.floor(Date.now() / 1000)}", nonce="generated", mac="<computed>", ext="${auth.ext}"`;
      break;
    }
    case 'ntlm': {
      // NTLM requires a multi-step challenge; set header for awareness
      h['Authorization'] = `NTLM <negotiate>`;
      break;
    }
    case 'certificate': {
      // Certificate auth is handled at TLS level; we store config but note limitation
      h['X-Client-Cert-Configured'] = 'true';
      break;
    }
    case 'none':
    default:
      break;
  }

  return { headers: h, url: finalUrl };
}

export async function executeRequest(request: RequestConfig): Promise<ResponseData> {
  const startTime = performance.now();

  // Build headers
  const headerMap: Record<string, string> = {};
  request.headers
    .filter(h => h.enabled && h.key.trim())
    .forEach(h => {
      headerMap[h.key] = h.value;
    });

  // Build URL with params
  let url = buildUrlWithParams(request.url, request.params);

  // Apply auth
  const authResult = applyAuthToRequest(headerMap, url, request.auth);
  const finalHeaders = authResult.headers;
  url = authResult.url;

  // Build fetch options
  const fetchOptions: RequestInit = {
    method: request.method,
    headers: finalHeaders,
    mode: 'cors',
  };

  // Add body for non-GET/HEAD methods
  if (!['GET', 'HEAD'].includes(request.method)) {
    switch (request.bodyType) {
      case 'json':
        fetchOptions.body = request.body;
        if (!finalHeaders['Content-Type']) {
          finalHeaders['Content-Type'] = 'application/json';
        }
        break;
      case 'raw':
        fetchOptions.body = request.body;
        break;
      case 'x-www-form-urlencoded': {
        const formBody = request.formData
          .filter(f => f.enabled && f.key.trim())
          .map(f => `${encodeURIComponent(f.key)}=${encodeURIComponent(f.value)}`)
          .join('&');
        fetchOptions.body = formBody;
        if (!finalHeaders['Content-Type']) {
          finalHeaders['Content-Type'] = 'application/x-www-form-urlencoded';
        }
        break;
      }
      case 'form-data': {
        const fd = new FormData();
        request.formData
          .filter(f => f.enabled && f.key.trim())
          .forEach(f => fd.append(f.key, f.value));
        fetchOptions.body = fd;
        // Don't set Content-Type for FormData - browser sets it with boundary
        delete finalHeaders['Content-Type'];
        break;
      }
      case 'none':
      default:
        break;
    }
  }

  try {
    const res = await fetch(url, fetchOptions);
    const endTime = performance.now();
    const responseTime = endTime - startTime;

    // Read response headers
    const responseHeaders: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    // Read body
    const bodyText = await res.text();
    const contentType = res.headers.get('content-type') || 'text/plain';

    return {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
      body: bodyText,
      contentType,
      responseTime,
      responseSize: new Blob([bodyText]).size,
    };
  } catch (error) {
    const endTime = performance.now();
    const errMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      status: 0,
      statusText: 'Error',
      headers: {},
      body: `Request failed: ${errMessage}\n\nThis could be due to:\n- CORS restrictions\n- Network connectivity issues\n- Invalid URL\n- SSL/TLS certificate issues\n\nTip: For APIs with CORS restrictions, consider using a CORS proxy or testing APIs that support CORS.`,
      contentType: 'text/plain',
      responseTime: endTime - startTime,
      responseSize: 0,
    };
  }
}
