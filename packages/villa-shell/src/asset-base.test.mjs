import assert from "node:assert/strict";
import { rewriteVillaAssetUrl } from "./asset-base.ts";
import { describe, it } from "node:test";

describe("rewriteVillaAssetUrl", () => {
  it("rewrites ./ and bare asset paths under villa base", () => {
    const base = "/villa-3bay/";
    assert.equal(rewriteVillaAssetUrl("./scheme/current.json", base), "/villa-3bay/scheme/current.json");
    assert.equal(rewriteVillaAssetUrl("data/尺寸/index.json", base), "/villa-3bay/data/尺寸/index.json");
    assert.equal(rewriteVillaAssetUrl("https://example.com/x", base), "https://example.com/x");
    assert.equal(rewriteVillaAssetUrl("/__scheme_save", base), "/__scheme_save");
  });
});
