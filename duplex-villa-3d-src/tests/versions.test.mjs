import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { defaultDimensions, newDraft } from "../src/layout.ts";
import { makeVersion, parseLayoutImport, parseVersion } from "../src/versions.ts";
import { duplexVersionsMiddleware } from "../versions-plugin.ts";

async function setup(t) {
  const root = mkdtempSync(join(tmpdir(), "duplex-version-test-"));
  for (const kind of ["尺寸", "户型"]) {
    const dir = join(root, kind);
    mkdirSync(dir);
    const filename = join(dir, "default.json");
    copyFileSync(new URL(`../data/${kind}/default.json`, import.meta.url), filename);
    const { id, title, savedAt } = JSON.parse(readFileSync(filename, "utf8"));
    writeFileSync(join(dir, "index.json"), JSON.stringify([{ id, title, savedAt }]));
  }
  const base = "/duplex-villa-3d";
  const standalone = "/duplex-villa-3d-src";
  const repo = duplexVersionsMiddleware(base, root);
  const dev = duplexVersionsMiddleware(standalone, root);
  const server = createServer((req, res) => repo(req, res, () => dev(req, res, () => {
    res.writeHead(404);
    res.end();
  })));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => {
    server.close();
    rmSync(root, { recursive: true, force: true });
  });
  const origin = "http://127.0.0.1:" + server.address().port;
  const mutate = (route, method, input) => fetch(origin + route + "/api/versions", {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
  });
  const save = (route, kind, title, value) => mutate(route, "POST", { kind, title, value });
  return { root, base, standalone, origin, mutate, save };
}

test("两种开发入口共用独立目录，版本可并行保存并分别回读", async t => {
  const { root, base, standalone, origin, save } = await setup(t);
  const edited = newDraft();
  edited.floors[0].partitions.push({ a: { x: -10000, z: 3500 }, b: { x: -9000, z: 3500 } });
  const site = { ...defaultDimensions.site, houseBearingOffset: 0, westGap: 2500, houseRearGap: 1250,
    houseWidth: 15000, rearGap: 1600, rearWallThickness: 240 };
  const responses = await Promise.all([
    save(base, "尺寸", "尺寸 A", { ...defaultDimensions, depth: 12000, site }),
    save(standalone, "尺寸", "尺寸 B", { ...defaultDimensions, depth: 12500 }),
    save(base, "户型", "户型 A", newDraft()),
    save(standalone, "户型", "户型 B", edited),
  ]);
  for (const response of responses) assert.equal(response.status, 201, await response.clone().text());
  const records = await Promise.all(responses.map(r => r.json()));
  assert.deepEqual(records[0].value.site, site);
  const released = await fetch(origin + base + "/data/尺寸/default.json").then(r => r.json());
  assert.deepEqual(parseVersion(released, "尺寸").value, defaultDimensions);
  const { houseBearingOffset, ...legacySite } = released.value.site;
  const oldVersion = { ...released, value: { ...released.value, site: { ...legacySite, houseSouthOffset: houseBearingOffset - 15 } } };
  assert.deepEqual(parseVersion(oldVersion, "尺寸"), parseVersion(released, "尺寸"));
  for (const value of records) {
    const filename = `/data/${value.kind}/${value.id}.json`;
    assert.deepEqual(await fetch(origin + base + filename).then(r => r.json()), value);
    assert.deepEqual(await fetch(origin + standalone + filename).then(r => r.json()), value);
    assert.deepEqual(JSON.parse(readFileSync(join(root, value.kind, value.id + ".json"), "utf8")), value);
    assert.equal((await fetch(origin + "/villa-3d" + filename)).status, 404);
  }
  for (const kind of ["尺寸", "户型"]) {
    const index = await fetch(origin + base + `/data/${kind}/index.json`);
    assert.equal(index.headers.get("X-Duplex-Version-Write"), "1");
    const listed = await index.json();
    assert.deepEqual(JSON.parse(readFileSync(join(root, kind, "index.json"), "utf8")), listed);
    assert.deepEqual(listed.filter(item => item.id !== "default").map(item => item.id).sort(),
      records.filter(value => value.kind === kind).map(value => value.id).sort());
  }
  const rejected = await save(base, "户型", "旧稿", { project: "duplex-villa", schema: 1, partitions: {} });
  assert.equal(rejected.status, 400);
  assert.match((await rejected.json()).error, /旧占位稿/);
});

test("保存覆盖当前户型，重命名保留已存图纸，删除由两种开发入口同步回读", async t => {
  const { root, base, standalone, origin, mutate, save } = await setup(t);
  const kind = "户型";
  const value = newDraft();
  value.floors[2].partitions.push({ a: { x: -10000, z: 3500 }, b: { x: -9000, z: 3500 } });
  const created = await save(base, kind, "布局 A", newDraft());
  assert.equal(created.status, 201, await created.clone().text());
  const { id } = await created.json();
  const updated = await mutate(standalone, "PUT", { kind, id, value, title: "PUT 忽略此标题" });
  assert.equal(updated.status, 200, await updated.clone().text());
  const saved = await updated.json();
  assert.equal(saved.id, id);
  assert.equal(saved.title, "布局 A");
  assert.deepEqual(saved.value, value);

  const renamed = await mutate(base, "PATCH", { kind, id, title: " 布局 B ", value: newDraft() });
  assert.equal(renamed.status, 200, await renamed.clone().text());
  const expected = { ...saved, title: "布局 B" };
  assert.deepEqual(await renamed.json(), expected);
  const path = `/data/${kind}/${id}.json`;
  assert.deepEqual(await fetch(origin + standalone + path).then(r => r.json()), expected);
  const rejected = await mutate(standalone, "PUT", { kind, id, value: { ...value, floors: [] } });
  assert.equal(rejected.status, 400);
  assert.deepEqual(await fetch(origin + standalone + path).then(r => r.json()), expected);

  assert.equal((await mutate(standalone, "DELETE", { kind, id })).status, 200);
  assert.equal((await mutate(base, "DELETE", { kind, id })).status, 404);
  assert.equal((await mutate(base, "PUT", { kind, id, value })).status, 404);
  for (const route of [base, standalone]) assert.equal((await fetch(origin + route + path)).status, 404);
  const index = JSON.parse(readFileSync(join(root, kind, "index.json"), "utf8"));
  assert.deepEqual(index.map(version => version.id), ["default"]);

  const formalPath = join(root, kind, "default.json");
  const formal = readFileSync(formalPath, "utf8");
  for (const method of ["PUT", "PATCH", "DELETE"]) {
    assert.equal((await mutate(base, method, { kind, id: "default", title: "替换正式版本", value })).status, 403);
    assert.equal((await mutate(base, method, { kind, id: "index", title: "替换索引", value })).status, 400);
  }
  assert.equal(readFileSync(formalPath, "utf8"), formal);
});

test("索引写入失败时，覆盖、重命名和删除均恢复原版本文件", async t => {
  const { root, base, mutate, save } = await setup(t);
  const kind = "户型";
  const value = newDraft();
  const created = await save(base, kind, "原版本", value);
  assert.equal(created.status, 201, await created.clone().text());
  const { id } = await created.json();
  const dir = join(root, kind);
  const filename = join(dir, id + ".json");
  const index = join(dir, "index.json");
  const previous = readFileSync(filename, "utf8");
  renameSync(index, index + ".bak");
  mkdirSync(index);
  for (const method of ["PUT", "PATCH", "DELETE"]) {
    assert.equal((await mutate(base, method, { kind, id, title: "修改后", value })).status, 400);
    assert.equal(readFileSync(filename, "utf8"), previous);
  }
  rmSync(index, { recursive: true });
  renameSync(index + ".bak", index);
  assert.equal((await mutate(base, "PATCH", { kind, id, title: "恢复写入" })).status, 200);
});

test("户型 JSON 可导入版本文件及三层草稿，拒绝尺寸和旧占位稿", () => {
  const value = newDraft();
  const time = "2026-12-09T05:00:00.000Z";
  const version = makeVersion("户型", value, "imported", "已导出户型", time);
  assert.deepEqual(parseLayoutImport(version, "draft", time), version);
  assert.deepEqual(parseLayoutImport(value, "draft", time).value, value);
  assert.throws(() => parseLayoutImport(makeVersion("尺寸", defaultDimensions, "size", "尺寸", time), "draft", time), /户型/);
  assert.throws(() => parseLayoutImport({ project: "duplex-villa", schema: 1, partitions: {} }, "draft", time), /旧占位稿/);
});
