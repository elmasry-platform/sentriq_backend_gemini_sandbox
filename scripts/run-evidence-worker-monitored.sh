#!/usr/bin/env bash
# Monitored execution wrapper for the SENTRIQ Evidence Worker (BE-01).
# Runs a single batch in apply mode (--apply with WORKER_APPLY=yes) and maps
# documented exit codes (0 = ok, 1 = error/failure, 2 = operational alert, 3 = lock held)
# to structured monitoring events without exposing secrets, database URLs, or file contents.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
WORKER_BIN="${REPO_ROOT}/dist-worker/worker/src/main.js"

if [[ ! -f "${WORKER_BIN}" ]]; then
  printf '{"event":"monitor_alert","severity":"critical","exitCode":1,"reason":"worker_binary_missing"}\n'
  exit 1
fi

export WORKER_APPLY="yes"

node "${WORKER_BIN}" --apply
EXIT_CODE=$?

case "${EXIT_CODE}" in
  0)
    exit 0
    ;;
  1)
    printf '{"event":"monitor_alert","severity":"critical","exitCode":1,"reason":"worker_execution_or_scanner_failure"}\n'
    exit 1
    ;;
  2)
    printf '{"event":"monitor_alert","severity":"warning","exitCode":2,"reason":"worker_backlog_or_quarantine_alert"}\n'
    exit 2
    ;;
  3)
    printf '{"event":"monitor_info","severity":"info","exitCode":3,"reason":"worker_lock_held_by_active_run"}\n'
    exit 3
    ;;
  *)
    printf '{"event":"monitor_alert","severity":"critical","exitCode":%d,"reason":"unexpected_exit_code"}\n' "${EXIT_CODE}"
    exit "${EXIT_CODE}"
    ;;
esac
