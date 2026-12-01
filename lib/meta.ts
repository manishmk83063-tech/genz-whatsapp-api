const version = process.env.META_GRAPH_API_VERSION || 'v23.0';

export async function sendTemplateMessage(input: {
  phoneNumberId: string; accessToken: string; to: string; templateName: string; languageCode?: string;
}) {
  const response = await fetch(`https://graph.facebook.com/${version}/${input.phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${input.accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: input.to, type: 'template', template: { name: input.templateName, language: { code: input.languageCode || 'en_US' } } }),
    cache: 'no-store'
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || `Meta API request failed (${response.status})`);
  return data;
}
