import type { AuthConfig, AuthType } from '../types';

interface AuthEditorProps {
  auth: AuthConfig;
  onChange: (auth: AuthConfig) => void;
}

const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: 'none', label: 'No Auth' },
  { value: 'basic', label: 'Basic Auth' },
  { value: 'bearer', label: 'Bearer Token' },
  { value: 'api-key', label: 'API Key' },
  { value: 'oauth2', label: 'OAuth 2.0' },
  { value: 'digest', label: 'Digest Auth' },
  { value: 'aws-sig', label: 'AWS Signature' },
  { value: 'hawk', label: 'Hawk' },
  { value: 'ntlm', label: 'NTLM' },
  { value: 'certificate', label: 'Certificate' },
];

function getDefaultAuth(type: AuthType): AuthConfig {
  switch (type) {
    case 'none': return { type: 'none' };
    case 'basic': return { type: 'basic', username: '', password: '' };
    case 'bearer': return { type: 'bearer', token: '', prefix: 'Bearer' };
    case 'api-key': return { type: 'api-key', key: '', value: '', addTo: 'header' };
    case 'oauth2': return { type: 'oauth2', grantType: 'client_credentials', accessTokenUrl: '', clientId: '', clientSecret: '', scope: '', authUrl: '', redirectUri: '', username: '', password: '', token: '' };
    case 'digest': return { type: 'digest', username: '', password: '', realm: '', nonce: '', algorithm: 'MD5', qop: '', opaque: '' };
    case 'aws-sig': return { type: 'aws-sig', accessKey: '', secretKey: '', region: '', service: '', sessionToken: '' };
    case 'hawk': return { type: 'hawk', hawkId: '', hawkKey: '', algorithm: 'sha256', ext: '', app: '', dlg: '' };
    case 'ntlm': return { type: 'ntlm', username: '', password: '', domain: '', workstation: '' };
    case 'certificate': return { type: 'certificate', clientCert: '', clientKey: '', caCert: '', passphrase: '', pfxFile: '', usePfx: false };
  }
}

function InputField({ label, value, onChange, type = 'text', placeholder = '' }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      {type === 'textarea' ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono resize-y"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
        />
      )}
    </div>
  );
}

function SelectField({ label, value, onChange, options }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 focus:outline-none focus:border-blue-500"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function BasicAuthFields({ auth, onChange }: { auth: AuthConfig & { type: 'basic' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Username" value={auth.username} onChange={v => onChange({ ...auth, username: v })} placeholder="Enter username" />
      <InputField label="Password" value={auth.password} onChange={v => onChange({ ...auth, password: v })} type="password" placeholder="Enter password" />
    </div>
  );
}

function BearerAuthFields({ auth, onChange }: { auth: AuthConfig & { type: 'bearer' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Token" value={auth.token} onChange={v => onChange({ ...auth, token: v })} placeholder="Enter token" />
      <InputField label="Prefix" value={auth.prefix} onChange={v => onChange({ ...auth, prefix: v })} placeholder="Bearer" />
    </div>
  );
}

function ApiKeyFields({ auth, onChange }: { auth: AuthConfig & { type: 'api-key' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Key" value={auth.key} onChange={v => onChange({ ...auth, key: v })} placeholder="X-API-Key" />
      <InputField label="Value" value={auth.value} onChange={v => onChange({ ...auth, value: v })} placeholder="Enter API key value" />
      <SelectField
        label="Add to"
        value={auth.addTo}
        onChange={v => onChange({ ...auth, addTo: v as 'header' | 'query' })}
        options={[
          { value: 'header', label: 'Header' },
          { value: 'query', label: 'Query Params' },
        ]}
      />
    </div>
  );
}

function OAuth2Fields({ auth, onChange }: { auth: AuthConfig & { type: 'oauth2' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <SelectField
        label="Grant Type"
        value={auth.grantType}
        onChange={v => onChange({ ...auth, grantType: v as 'client_credentials' | 'authorization_code' | 'password' | 'implicit' })}
        options={[
          { value: 'client_credentials', label: 'Client Credentials' },
          { value: 'authorization_code', label: 'Authorization Code' },
          { value: 'password', label: 'Resource Owner Password' },
          { value: 'implicit', label: 'Implicit' },
        ]}
      />
      <InputField label="Access Token URL" value={auth.accessTokenUrl} onChange={v => onChange({ ...auth, accessTokenUrl: v })} placeholder="https://example.com/oauth/token" />
      <InputField label="Client ID" value={auth.clientId} onChange={v => onChange({ ...auth, clientId: v })} placeholder="Enter client ID" />
      <InputField label="Client Secret" value={auth.clientSecret} onChange={v => onChange({ ...auth, clientSecret: v })} type="password" placeholder="Enter client secret" />
      <InputField label="Scope" value={auth.scope} onChange={v => onChange({ ...auth, scope: v })} placeholder="read write" />
      {(auth.grantType === 'authorization_code' || auth.grantType === 'implicit') && (
        <>
          <InputField label="Auth URL" value={auth.authUrl} onChange={v => onChange({ ...auth, authUrl: v })} placeholder="https://example.com/oauth/authorize" />
          <InputField label="Redirect URI" value={auth.redirectUri} onChange={v => onChange({ ...auth, redirectUri: v })} placeholder="https://example.com/callback" />
        </>
      )}
      {auth.grantType === 'password' && (
        <>
          <InputField label="Username" value={auth.username} onChange={v => onChange({ ...auth, username: v })} placeholder="Enter username" />
          <InputField label="Password" value={auth.password} onChange={v => onChange({ ...auth, password: v })} type="password" placeholder="Enter password" />
        </>
      )}
      <InputField label="Access Token" value={auth.token} onChange={v => onChange({ ...auth, token: v })} placeholder="Paste or generate token" />
    </div>
  );
}

function DigestFields({ auth, onChange }: { auth: AuthConfig & { type: 'digest' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Username" value={auth.username} onChange={v => onChange({ ...auth, username: v })} placeholder="Enter username" />
      <InputField label="Password" value={auth.password} onChange={v => onChange({ ...auth, password: v })} type="password" placeholder="Enter password" />
      <InputField label="Realm" value={auth.realm} onChange={v => onChange({ ...auth, realm: v })} placeholder="Enter realm" />
      <InputField label="Nonce" value={auth.nonce} onChange={v => onChange({ ...auth, nonce: v })} placeholder="Enter nonce" />
      <SelectField
        label="Algorithm"
        value={auth.algorithm}
        onChange={v => onChange({ ...auth, algorithm: v as 'MD5' | 'SHA-256' | 'SHA-512' })}
        options={[
          { value: 'MD5', label: 'MD5' },
          { value: 'SHA-256', label: 'SHA-256' },
          { value: 'SHA-512', label: 'SHA-512' },
        ]}
      />
      <InputField label="QOP" value={auth.qop} onChange={v => onChange({ ...auth, qop: v })} placeholder="auth" />
      <InputField label="Opaque" value={auth.opaque} onChange={v => onChange({ ...auth, opaque: v })} placeholder="Enter opaque" />
    </div>
  );
}

function AwsSigFields({ auth, onChange }: { auth: AuthConfig & { type: 'aws-sig' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Access Key" value={auth.accessKey} onChange={v => onChange({ ...auth, accessKey: v })} placeholder="AKIA..." />
      <InputField label="Secret Key" value={auth.secretKey} onChange={v => onChange({ ...auth, secretKey: v })} type="password" placeholder="Enter secret key" />
      <InputField label="Region" value={auth.region} onChange={v => onChange({ ...auth, region: v })} placeholder="us-east-1" />
      <InputField label="Service" value={auth.service} onChange={v => onChange({ ...auth, service: v })} placeholder="execute-api" />
      <InputField label="Session Token" value={auth.sessionToken} onChange={v => onChange({ ...auth, sessionToken: v })} placeholder="Optional session token" />
    </div>
  );
}

function HawkFields({ auth, onChange }: { auth: AuthConfig & { type: 'hawk' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Hawk Auth ID" value={auth.hawkId} onChange={v => onChange({ ...auth, hawkId: v })} placeholder="Enter Hawk ID" />
      <InputField label="Hawk Auth Key" value={auth.hawkKey} onChange={v => onChange({ ...auth, hawkKey: v })} type="password" placeholder="Enter Hawk key" />
      <SelectField
        label="Algorithm"
        value={auth.algorithm}
        onChange={v => onChange({ ...auth, algorithm: v as 'sha256' | 'sha1' })}
        options={[
          { value: 'sha256', label: 'SHA-256' },
          { value: 'sha1', label: 'SHA-1' },
        ]}
      />
      <InputField label="Ext" value={auth.ext} onChange={v => onChange({ ...auth, ext: v })} placeholder="Extra data" />
      <InputField label="App" value={auth.app} onChange={v => onChange({ ...auth, app: v })} placeholder="App identifier" />
      <InputField label="Dlg" value={auth.dlg} onChange={v => onChange({ ...auth, dlg: v })} placeholder="Delegated-by" />
    </div>
  );
}

function NtlmFields({ auth, onChange }: { auth: AuthConfig & { type: 'ntlm' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <InputField label="Username" value={auth.username} onChange={v => onChange({ ...auth, username: v })} placeholder="Enter username" />
      <InputField label="Password" value={auth.password} onChange={v => onChange({ ...auth, password: v })} type="password" placeholder="Enter password" />
      <InputField label="Domain" value={auth.domain} onChange={v => onChange({ ...auth, domain: v })} placeholder="Enter domain" />
      <InputField label="Workstation" value={auth.workstation} onChange={v => onChange({ ...auth, workstation: v })} placeholder="Enter workstation" />
    </div>
  );
}

function CertificateFields({ auth, onChange }: { auth: AuthConfig & { type: 'certificate' }; onChange: (a: AuthConfig) => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={auth.usePfx}
            onChange={e => onChange({ ...auth, usePfx: e.target.checked })}
            className="w-3.5 h-3.5 rounded border-gray-600 bg-gray-800 text-blue-500 accent-blue-500"
          />
          Use PFX/PKCS12 File
        </label>
      </div>

      {auth.usePfx ? (
        <>
          <InputField label="PFX File (Base64 or path)" value={auth.pfxFile} onChange={v => onChange({ ...auth, pfxFile: v })} type="textarea" placeholder="Paste PFX file content (Base64 encoded) or file path" />
          <InputField label="Passphrase" value={auth.passphrase} onChange={v => onChange({ ...auth, passphrase: v })} type="password" placeholder="Enter PFX passphrase" />
        </>
      ) : (
        <>
          <InputField label="Client Certificate (PEM)" value={auth.clientCert} onChange={v => onChange({ ...auth, clientCert: v })} type="textarea" placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----" />
          <InputField label="Client Key (PEM)" value={auth.clientKey} onChange={v => onChange({ ...auth, clientKey: v })} type="textarea" placeholder="-----BEGIN PRIVATE KEY-----&#10;...&#10;-----END PRIVATE KEY-----" />
          <InputField label="CA Certificate (PEM)" value={auth.caCert} onChange={v => onChange({ ...auth, caCert: v })} type="textarea" placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----" />
          <InputField label="Passphrase" value={auth.passphrase} onChange={v => onChange({ ...auth, passphrase: v })} type="password" placeholder="Enter key passphrase (if encrypted)" />
        </>
      )}

      <div className="p-3 bg-yellow-900/20 border border-yellow-800/40 rounded text-xs text-yellow-300/80">
        <strong>Note:</strong> Certificate-based authentication operates at the TLS level. In a browser environment, certificates are managed by the browser/OS. This configuration stores your cert details for reference and for use with proxy-based solutions or backend integrations.
      </div>
    </div>
  );
}

export default function AuthEditor({ auth, onChange }: AuthEditorProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-gray-400 mb-1">Auth Type</label>
        <select
          value={auth.type}
          onChange={e => onChange(getDefaultAuth(e.target.value as AuthType))}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-gray-200 focus:outline-none focus:border-blue-500"
        >
          {AUTH_TYPES.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {auth.type === 'none' && (
        <div className="text-sm text-gray-500 py-4 text-center">
          No authentication configured for this request.
        </div>
      )}
      {auth.type === 'basic' && <BasicAuthFields auth={auth} onChange={onChange} />}
      {auth.type === 'bearer' && <BearerAuthFields auth={auth} onChange={onChange} />}
      {auth.type === 'api-key' && <ApiKeyFields auth={auth} onChange={onChange} />}
      {auth.type === 'oauth2' && <OAuth2Fields auth={auth} onChange={onChange} />}
      {auth.type === 'digest' && <DigestFields auth={auth} onChange={onChange} />}
      {auth.type === 'aws-sig' && <AwsSigFields auth={auth} onChange={onChange} />}
      {auth.type === 'hawk' && <HawkFields auth={auth} onChange={onChange} />}
      {auth.type === 'ntlm' && <NtlmFields auth={auth} onChange={onChange} />}
      {auth.type === 'certificate' && <CertificateFields auth={auth} onChange={onChange} />}
    </div>
  );
}
