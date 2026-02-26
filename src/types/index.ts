export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export type BodyType = 'none' | 'json' | 'form-data' | 'x-www-form-urlencoded' | 'raw' | 'binary';

export type AuthType =
  | 'none'
  | 'basic'
  | 'bearer'
  | 'api-key'
  | 'oauth2'
  | 'digest'
  | 'aws-sig'
  | 'hawk'
  | 'ntlm'
  | 'certificate';

export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface BasicAuth {
  type: 'basic';
  username: string;
  password: string;
}

export interface BearerAuth {
  type: 'bearer';
  token: string;
  prefix: string;
}

export interface ApiKeyAuth {
  type: 'api-key';
  key: string;
  value: string;
  addTo: 'header' | 'query';
}

export interface OAuth2Auth {
  type: 'oauth2';
  grantType: 'client_credentials' | 'authorization_code' | 'password' | 'implicit';
  accessTokenUrl: string;
  clientId: string;
  clientSecret: string;
  scope: string;
  authUrl: string;
  redirectUri: string;
  username: string;
  password: string;
  token: string;
}

export interface DigestAuth {
  type: 'digest';
  username: string;
  password: string;
  realm: string;
  nonce: string;
  algorithm: 'MD5' | 'SHA-256' | 'SHA-512';
  qop: string;
  opaque: string;
}

export interface AwsSigAuth {
  type: 'aws-sig';
  accessKey: string;
  secretKey: string;
  region: string;
  service: string;
  sessionToken: string;
}

export interface HawkAuth {
  type: 'hawk';
  hawkId: string;
  hawkKey: string;
  algorithm: 'sha256' | 'sha1';
  ext: string;
  app: string;
  dlg: string;
}

export interface NtlmAuth {
  type: 'ntlm';
  username: string;
  password: string;
  domain: string;
  workstation: string;
}

export interface CertificateAuth {
  type: 'certificate';
  clientCert: string;
  clientKey: string;
  caCert: string;
  passphrase: string;
  pfxFile: string;
  usePfx: boolean;
}

export type AuthConfig =
  | { type: 'none' }
  | BasicAuth
  | BearerAuth
  | ApiKeyAuth
  | OAuth2Auth
  | DigestAuth
  | AwsSigAuth
  | HawkAuth
  | NtlmAuth
  | CertificateAuth;

export interface RequestConfig {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValuePair[];
  headers: KeyValuePair[];
  bodyType: BodyType;
  body: string;
  formData: KeyValuePair[];
  auth: AuthConfig;
  // Organization
  service: string;
  api: string;
  environment: string;
  scenario: string;
  createdAt: number;
  updatedAt: number;
}

export interface ResponseData {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  contentType: string;
  responseTime: number;
  responseSize: number;
}

export interface Environment {
  id: string;
  name: string;
  variables: KeyValuePair[];
}

export interface SavedCollection {
  requests: RequestConfig[];
  environments: Environment[];
}
