import test from "node:test"
import assert from "node:assert/strict"
import {
  computeComplianceArc,
  computeRunwayChronometer,
  computeSlaChronograph,
  formatEliteTimestamp,
  formatEnumLabel,
} from "./elite-format"

test("formatEliteTimestamp converts ISO timestamps and date-only values cleanly", () => {
  assert.equal(formatEliteTimestamp("2026-12-12T09:14:00Z", "en"), "Dec 12, 2026 · 09:14")
  assert.equal(formatEliteTimestamp("2026-12-08", "en"), "Dec 8, 2026")
  assert.equal(formatEliteTimestamp("2026-12-12T09:14:00Z", "ar"), "12 ديسمبر 2026 · 09:14")
  assert.equal(formatEliteTimestamp(null, "en"), "—")
})

test("formatEnumLabel humanizes raw enums in English and Arabic", () => {
  assert.equal(formatEnumLabel("under_review", "en"), "Under Review")
  assert.equal(formatEnumLabel("closure_requested", "en"), "Closure Requested")
  assert.equal(formatEnumLabel("under_review", "ar"), "قيد المراجعة")
  assert.equal(formatEnumLabel("custom_field_state", "en"), "Custom Field State")
})

test("computeSlaChronograph calculates due-today, upcoming, and overdue SLA states", () => {
  const dueToday = computeSlaChronograph("2026-12-17", "2026-12-17")
  assert.equal(dueToday.overdue, false)
  assert.equal(dueToday.days, 0)
  assert.equal(dueToday.hours, 14)
  assert.equal(dueToday.minutes, 18)
  assert.equal(dueToday.severity, "critical")

  const overdue = computeSlaChronograph("2026-12-14", "2026-12-17")
  assert.equal(overdue.overdue, true)
  assert.equal(overdue.filledTicks, 60)
  assert.equal(overdue.severity, "critical")

  const healthy = computeSlaChronograph("2026-12-28", "2026-12-17")
  assert.equal(healthy.overdue, false)
  assert.equal(healthy.severity, "healthy")
})

test("computeComplianceArc clamps values and computes target delta", () => {
  const below = computeComplianceArc(60, 90)
  assert.equal(below.clampedPct, 60)
  assert.equal(below.delta, -30)
  assert.equal(below.arcRatio, 0.6)

  const above = computeComplianceArc(115, 90)
  assert.equal(above.clampedPct, 100)
  assert.equal(above.delta, 10)
})

test("computeRunwayChronometer computes 0-365d license runway state", () => {
  const full = computeRunwayChronometer(365, 365, false)
  assert.equal(full.pct, 100)
  assert.equal(full.tone, "healthy")

  const expiring = computeRunwayChronometer(45, 365, false)
  assert.equal(expiring.tone, "warning")

  const provisioning = computeRunwayChronometer(0, 365, true)
  assert.equal(provisioning.tone, "provisioning")
  assert.equal(provisioning.pct, 0)
})
