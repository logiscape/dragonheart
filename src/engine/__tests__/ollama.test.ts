import { describe, it, expect } from "vitest";
import { OllamaClient } from "../ollama";
import type { OllamaTransport } from "../ports";
import type { OllamaChatRequest } from "../types";

function recordingClient() {
  const sent: OllamaChatRequest[] = [];
  const transport = {
    chatStream: async (req: OllamaChatRequest, onChunk: (c: { done: boolean }) => void) => {
      sent.push(req);
      onChunk({ done: true });
    },
  } as unknown as OllamaTransport;
  return { client: new OllamaClient(transport), sent };
}

describe("OllamaClient.chat think default", () => {
  it("sends think:false when the request omits it (Ollama defaults thinking on)", async () => {
    const { client, sent } = recordingClient();
    await client.chat({ model: "m", messages: [], stream: false });
    expect(sent[0]!.think).toBe(false);
  });

  it("preserves an explicit think flag", async () => {
    const { client, sent } = recordingClient();
    await client.chat({ model: "m", messages: [], think: true });
    await client.chat({ model: "m", messages: [], think: false });
    expect(sent.map((r) => r.think)).toEqual([true, false]);
  });
});
