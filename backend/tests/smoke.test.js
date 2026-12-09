import test from "node:test";
import assert from "node:assert/strict";
import { getPagination, getMeta } from "../src/utils/pagination.js";
test("pagination clamps page and limit", () => {
  assert.deepEqual(getPagination({ page: "0", limit: "500" }), {
    page: 1,
    limit: 100,
    skip: 0,
  });
});
test("pagination metadata", () => {
  assert.deepEqual(getMeta(2, 10, 21), {
    page: 2,
    limit: 10,
    totalRecords: 21,
    totalPages: 3,
  });
});
