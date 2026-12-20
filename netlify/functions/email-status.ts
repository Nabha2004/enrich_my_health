import { getEmailConfig, jsonResponse, NetlifyResponse } from './_shared';

export async function handler(): Promise<NetlifyResponse> {
  const { configured, ownerEmail } = getEmailConfig();
  return jsonResponse(200, { configured, ownerEmail });
}
