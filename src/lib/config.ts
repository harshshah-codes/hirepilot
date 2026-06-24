const model = process.env.OPENAI_MODEL || "gpt-4o";
const baseURL = process.env.OPENAI_BASE_URL || "";

function supportsStructuredOutput(): boolean {
  if (baseURL && !baseURL.includes("api.openai.com")) return false;
  const knownUnsupported = [
    "nemotron",
    "deepseek",
    "llama",
    "mistral",
    "mixtral",
    "gemini",
  ];
  const m = model.toLowerCase();
  if (knownUnsupported.some((n) => m.includes(n))) return false;
  if (m.includes("gpt-4") || m.includes("gpt-3.5")) return true;
  if (m.includes("claude")) return true;
  return true;
}

export { model, supportsStructuredOutput };
