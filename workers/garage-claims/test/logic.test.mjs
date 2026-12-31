import assert from "node:assert/strict";
import { decideClaim, monthKey, normalizePhone, parseClaim } from "../src/logic.js";

assert.equal(normalizePhone("(719) 877-3191"), "7198773191");
assert.equal(normalizePhone("1-719-877-3191"), "7198773191");
assert.equal(normalizePhone("877-3191"), null);

assert.equal(monthKey(new Date("2026-01-01T06:30:00Z")), "2027-01");
assert.equal(monthKey(new Date("2026-01-01T08:00:00Z")), "2027-01");
assert.equal(monthKey(new Date("2026-12-31T23:00:00Z")), "2027-01");
assert.equal(monthKey(new Date("2027-01-01T06:59:00Z")), "2027-01");
assert.equal(monthKey(new Date("2027-01-01T07:00:00Z")), "2027-01");
assert.equal(monthKey(new Date("2027-02-01T07:00:00Z")), "2027-02");

assert.equal(parseClaim({ name: "Ada", phone: "7198773191", vehicle: "Civic", code: "TF-7K2M-9Q4P" }).phone, "7198773191");
assert.equal(parseClaim({ name: "Ada", phone: "7198773191", vehicle: "Civic", code: "TF-TEST-CODE" }).error != null, true);
assert.equal(parseClaim({ name: "", phone: "7198773191", vehicle: "Civic", code: "TF-7K2M-9Q4P" }).error != null, true);

assert.deepEqual(decideClaim({ everApproved: true, approvedThisMonth: 0, waitlistThisMonth: 0 }), { status: "duplicate" });
assert.deepEqual(decideClaim({ everApproved: false, approvedThisMonth: 1, waitlistThisMonth: 0 }), { status: "approved", number: 2 });
assert.deepEqual(decideClaim({ everApproved: false, approvedThisMonth: 3, waitlistThisMonth: 2 }), { status: "waitlist", position: 3 });

console.log("garage-claims logic tests passed");
