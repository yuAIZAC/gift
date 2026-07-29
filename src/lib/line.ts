import "server-only";

const BROADCAST_URL = "https://api.line.me/v2/bot/message/broadcast";

interface LineTextMessage {
  type: "text";
  text: string;
}

export async function broadcastLineMessage(
  messages: LineTextMessage[]
): Promise<void> {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token) {
    throw new Error("LINE_CHANNEL_ACCESS_TOKEN is not set");
  }

  const res = await fetch(BROADCAST_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ messages }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LINE broadcast failed (${res.status}): ${text}`);
  }
}
