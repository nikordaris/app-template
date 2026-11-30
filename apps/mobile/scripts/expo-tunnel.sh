#!/usr/bin/env bash
# Start Expo with --tunnel in the background, log to .expo-tunnel.log, print QR/URL once.
# Foreground mode tees live output to the terminal and the same log file.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

LOG_FILE="${EXPO_TUNNEL_LOG:-.expo-tunnel.log}"
PID_FILE="${EXPO_TUNNEL_PID:-.expo-tunnel.pid}"
TAIL_LINES="${EXPO_TUNNEL_TAIL_LINES:-45}"
WAIT_SECONDS="${EXPO_TUNNEL_WAIT_SECONDS:-120}"

# Bash 3.2-safe (macOS /bin/bash): no mapfile.
expo_start_args() {
  EXPO_START_ARGS=(start --tunnel)
  if [[ "${EXPO_TUNNEL_CLEAR:-}" == "1" ]]; then
    EXPO_START_ARGS+=(--clear)
  fi
}

is_running() {
  [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null
}

stop_expo() {
  if is_running; then
    local pid
    pid="$(cat "$PID_FILE")"
    echo "Stopping Expo (PID $pid)…"
    kill "$pid" 2>/dev/null || true
    sleep 1
    kill -9 "$pid" 2>/dev/null || true
  fi
  rm -f "$PID_FILE"
  pkill -f "@expo/cli.* start.*--tunnel" 2>/dev/null || true
  pkill -f "expo start.*--tunnel" 2>/dev/null || true
}

wait_for_ready() {
  local i=0
  while (( i < WAIT_SECONDS )); do
    if grep -qE 'exp://|Metro waiting on|Tunnel (ready|connected)|Scan the QR' "$LOG_FILE" 2>/dev/null; then
      return 0
    fi
    if [[ -f "$PID_FILE" ]] && ! kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
      echo "Expo exited before the tunnel was ready. Last log lines:"
      tail -n 30 "$LOG_FILE" || true
      return 1
    fi
    sleep 1
    (( i += 1 )) || true
  done
  echo "Timed out after ${WAIT_SECONDS}s waiting for tunnel. Recent log:"
  tail -n 30 "$LOG_FILE" || true
  return 1
}

show_connect_block() {
  echo ""
  echo "========== Expo Go (tunnel) — scan QR or open exp:// URL =========="
  tail -n "$TAIL_LINES" "$LOG_FILE"
  echo "=================================================================="
  echo "Log: $ROOT/$LOG_FILE"
  if [[ -f "$PID_FILE" ]]; then
    echo "PID: $(cat "$PID_FILE")  •  follow: bash scripts/expo-tunnel.sh log  •  stop: bash scripts/expo-tunnel.sh stop"
  fi
  echo ""
}

cmd_start_bg() {
  stop_expo
  : >"$LOG_FILE"
  echo "Starting Expo tunnel in background (log: $LOG_FILE)…"
  expo_start_args
  nohup yarn expo "${EXPO_START_ARGS[@]}" >>"$LOG_FILE" 2>&1 &
  echo $! >"$PID_FILE"
  wait_for_ready
  show_connect_block
}

cmd_start_foreground() {
  stop_expo
  echo "Starting Expo tunnel (foreground, also logging to $LOG_FILE)…"
  echo "Press Ctrl+C to stop."
  expo_start_args
  yarn expo "${EXPO_START_ARGS[@]}" 2>&1 | tee -a "$LOG_FILE"
}

cmd_stop() {
  stop_expo
  echo "Expo tunnel stopped."
}

cmd_status() {
  if is_running; then
    echo "Expo tunnel running (PID $(cat "$PID_FILE"))."
    if [[ -s "$LOG_FILE" ]]; then
      echo "Last connect info:"
      tail -n "$TAIL_LINES" "$LOG_FILE"
    fi
  else
    echo "Expo tunnel is not running."
    [[ -f "$PID_FILE" ]] && rm -f "$PID_FILE"
    exit 1
  fi
}

cmd_log() {
  if [[ ! -f "$LOG_FILE" ]]; then
    echo "No log yet ($LOG_FILE). Start with: bash scripts/expo-tunnel.sh start"
    exit 1
  fi
  tail -f "$LOG_FILE"
}

cmd_qr() {
  if [[ ! -s "$LOG_FILE" ]]; then
    echo "No log ($LOG_FILE). Start with: bash scripts/expo-tunnel.sh start"
    exit 1
  fi
  show_connect_block
}

usage() {
  cat <<EOF
Usage: $(basename "$0") <command>

  start           Background tunnel + print QR block once (default)
  start-foreground  Foreground tunnel; tee to terminal and log
  stop            Stop background tunnel
  status          Show PID and last connect block
  log             tail -f the log file
  qr              Reprint last connect block from log

Env:
  EXPO_TUNNEL_CLEAR=1     Pass --clear to expo start
  EXPO_TUNNEL_LOG=path    Log file (default: .expo-tunnel.log)
  EXPO_TUNNEL_WAIT_SECONDS=120
EOF
}

main() {
  local cmd="${1:-start}"
  case "$cmd" in
    start | start:bg) cmd_start_bg ;;
    start-foreground | fg) cmd_start_foreground ;;
    stop) cmd_stop ;;
    status) cmd_status ;;
    log) cmd_log ;;
    qr) cmd_qr ;;
    -h | --help | help) usage ;;
    *)
      echo "Unknown command: $cmd" >&2
      usage >&2
      exit 1
      ;;
  esac
}

main "$@"
