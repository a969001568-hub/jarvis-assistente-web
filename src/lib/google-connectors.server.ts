import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
export const CONNECTOR_SCOPES: Record<string, string[]> = {
 google_calendar: ['https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/calendar.readonly'],
 google_mail: ['https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/gmail.readonly'],
 google_drive: ['https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/drive.readonly'],
 google_docs: ['https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/documents.readonly'],
};
export function gmailInboxQuery(importantOnly: boolean) { return importantOnly ? 'in:inbox is:important' : 'in:inbox'; }
export function gmailHeaders(headers: {name:string;value:string}[]) {
 const header=(name:string)=>headers.find((h)=>h.name.toLowerCase()===name.toLowerCase())?.value ?? '';
 return {title:header('Subject'),detail:header('From'),text:header('Date')};
}
function cryptoKey(raw: string) { const key = Buffer.from(raw,'base64'); if (key.length !== 32) throw new Error('Configuração de segurança inválida.'); return key; }
export function encryptKey(plaintext: string, secret: string) { const iv=randomBytes(12); const cipher=createCipheriv('aes-256-gcm',cryptoKey(secret),iv); const data=Buffer.concat([cipher.update(plaintext,'utf8'),cipher.final()]); return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64'); }
export function decryptKey(value: string, secret: string) { const data=Buffer.from(value,'base64'); const decipher=createDecipheriv('aes-256-gcm',cryptoKey(secret),data.subarray(0,12)); decipher.setAuthTag(data.subarray(12,28)); return Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString('utf8'); }
export async function storedKey(userId: string, connectorId: string, secret: string) { const {supabaseAdmin}=await import('@/integrations/supabase/client.server'); const {data,error}=await supabaseAdmin.from('app_user_connections').select('connection_key_ciphertext').eq('user_id',userId).eq('connector_id',connectorId).maybeSingle(); if(error) throw new Error('Não foi possível recuperar sua conexão.'); return data ? decryptKey(data.connection_key_ciphertext,secret) : null; }
export async function saveKey(userId: string, connectorId: string, value: string, secret: string) { const {supabaseAdmin}=await import('@/integrations/supabase/client.server'); const {error}=await supabaseAdmin.from('app_user_connections').upsert({user_id:userId,connector_id:connectorId,connection_key_ciphertext:encryptKey(value,secret),updated_at:new Date().toISOString()},{onConflict:'user_id,connector_id'}); if(error) throw new Error('Não foi possível salvar sua autorização.'); }
export async function googleCall(apiKey: string, connectionKey: string, connectorId: string, path: string) {
 const response=await fetch(`https://connector-gateway.lovable.dev/${connectorId}${path}`,{headers:{Authorization:`Bearer ${apiKey}`,'X-Connection-Api-Key':connectionKey,'X-Lovable-Required-Scopes':CONNECTOR_SCOPES[connectorId]?.join(' ') ?? ''}});
 if (!response.ok) { const body=await response.text(); let parsed; try { parsed=JSON.parse(body); } catch { parsed=null; } const message=parsed?.error?.message ?? parsed?.message ?? 'Falha ao acessar sua conta Google.'; if(response.status===401 && String(parsed?.type ?? '').startsWith('credential_')) throw new Error('Reconecte sua conta Google para renovar a autorização.'); throw new Error(`${message} (${response.status})`); }
 return response.json();
}
export async function gmailMetadataBatch(apiKey: string, connectionKey: string, ids: string[]) {
 const boundary = `jarvis_${crypto.randomUUID().replace(/-/g, '')}`;
 const body = ids.map((id, index) => `--${boundary}\r\nContent-Type: application/http\r\nContent-ID: <${index}>\r\n\r\nGET /gmail/v1/users/me/messages/${encodeURIComponent(id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date HTTP/1.1\r\n\r\n`).join('') + `--${boundary}--\r\n`;
 const response = await fetch('https://connector-gateway.lovable.dev/google_mail/batch/gmail/v1', {method:'POST', headers:{Authorization:`Bearer ${apiKey}`, 'X-Connection-Api-Key':connectionKey, 'X-Lovable-Required-Scopes':CONNECTOR_SCOPES['google_mail']?.join(' ') ?? '', 'Content-Type':`multipart/mixed; boundary=${boundary}`}, body});
 if(!response.ok) {const detail=await response.text();console.error('Gmail batch failed',response.status,detail);throw new Error(`Não foi possível ler as mensagens (${response.status}).`);}
 const contentType=response.headers.get('content-type') ?? ''; const resultBoundary=contentType.match(/boundary="?([^";\s]+)/i)?.[1];
 if(!/^multipart\/mixed/i.test(contentType)||!resultBoundary)throw new Error('O Gmail retornou uma resposta inválida.');
 const parts=(await response.text()).split(`--${resultBoundary}`).slice(1,-1);
 return parts.map((part)=>{const match=part.match(/HTTP\/1\.[01] (\d{3})[^\r\n]*\r?\n/);const status=Number(match?.[1]);const httpStart=match?.index;
  if(!httpStart||!match)throw new Error('Resposta parcial do Gmail inválida.');
  const http=part.slice(httpStart+match[0].length); const separator=http.search(/\r?\n\r?\n/);if(separator<0)throw new Error('Mensagem do Gmail inválida.');
  const payload=http.slice(separator).trim();if(status<200||status>=300){console.error('Gmail message failed',status,payload);throw new Error(`Uma mensagem não pôde ser lida (${status}).`);}return JSON.parse(payload);
 });
}
