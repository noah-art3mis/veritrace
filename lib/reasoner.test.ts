import { describe, it, expect } from "vitest";
import { resolveGatewayKey } from "./reasoner";
import { DEFAULT_MODEL, MODELS, parseConfig } from "./run-config";

// One gateway, one key (ADR 0012). The bug this guards: a run silently billing the wrong
// account, or a missing key surfacing as an opaque 401 instead of a clear config error.
describe("resolveGatewayKey", () => {
  const demo = ["openai/gpt-6-luna", "mistralai/mistral-5-nano", "deepseek/deepseek-v4-flash-0731"];
  it.each(demo)("funds %s without a personal key", (model) => {
    expect(resolveGatewayKey(parseConfig({ model }), { OPENROUTER_API_KEY: "demo" })).toBe("demo");
  });

  it.each(Object.keys(MODELS).filter((id) => !demo.includes(id)))(
    "requires a personal key for %s",
    (model) => {
      const env = { OPENROUTER_API_KEY: "demo" };
      expect(() => resolveGatewayKey({ model }, env)).toThrow(/OpenRouter key/i);
      expect(resolveGatewayKey({ model, gatewayKey: "personal" }, env)).toBe("personal");
    },
  );

  it("uses the server env key when no user key is supplied", () => {
    expect(parseConfig({}).model).toBe("openai/gpt-6-luna");
    expect(resolveGatewayKey({ model: DEFAULT_MODEL }, { OPENROUTER_API_KEY: "sk-or-env" })).toBe(
      "sk-or-env",
    );
  });

  it("prefers a user-supplied key over the server env (BYO-key runs)", () => {
    expect(
      resolveGatewayKey(
        { model: DEFAULT_MODEL, gatewayKey: "sk-or-user" },
        { OPENROUTER_API_KEY: "sk-or-env" },
      ),
    ).toBe("sk-or-user");
  });

  it("throws a key-named error when no key resolves", () => {
    expect(() => resolveGatewayKey({ model: DEFAULT_MODEL }, {})).toThrow(/OPENROUTER_API_KEY/);
  });
});

describe("resolveGatewayKey spend gate for custom models", () => {
  it("accepts a gateway alias only on a personal key", () => {
    const config = parseConfig({ model: "~openai/gpt-sol-latest" });
    const env = { OPENROUTER_API_KEY: "demo" };
    expect(() => resolveGatewayKey(config, env)).toThrow(/OpenRouter key/);
    expect(resolveGatewayKey({ ...config, gatewayKey: "personal" }, env)).toBe("personal");
  });

  it("refuses to bill a custom (uncurated) model to the server key", () => {
    expect(() =>
      resolveGatewayKey({ model: "openai/gpt-5.5-pro" }, { OPENROUTER_API_KEY: "sk-or-env" }),
    ).toThrow(/OpenRouter key/i);
  });

  it("runs a custom model when the caller brings their own key", () => {
    expect(
      resolveGatewayKey(
        { model: "openai/gpt-5.5-pro", gatewayKey: "sk-or-user" },
        { OPENROUTER_API_KEY: "sk-or-env" },
      ),
    ).toBe("sk-or-user");
  });
});
