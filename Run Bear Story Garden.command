#!/bin/zsh
set -eu
setopt NO_BG_NICE
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
trap 'result=$?; if (( result != 0 )); then echo "Startup failed. See the error above. Press Return to close."; read -r answer; fi' EXIT

echo "Building Bear Story Garden…"
npm run build

# Replace only this project's existing server, if it owns port 3000.
for app_pid in $(lsof -t -iTCP:3000 -sTCP:LISTEN 2>/dev/null || true); do
  app_directory=$(lsof -a -p "$app_pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  if [[ "$app_directory" != "$PWD" ]]; then
    echo "Port 3000 belongs to another application. Close it before starting this app."
    exit 1
  fi
  if ! kill "$app_pid"; then
    echo "Cannot stop the old server (PID $app_pid). Run this launcher directly in your Mac Terminal."
    exit 1
  fi
done

for attempt in {1..40}; do
  if ! lsof -t -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then break; fi
  sleep 0.25
done
if lsof -t -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "The old server has not released port 3000. Startup stopped."
  exit 1
fi

echo "Keep this Terminal window open while using the app."
echo "Computer: http://localhost:3000/#story-qrs"
node --input-type=module -e 'import {networkInterfaces} from "node:os"; for (const entry of Object.values(networkInterfaces()).flat()) if(entry.family === "IPv4" && !entry.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(entry.address)) console.log(`Phone on the same Wi-Fi: http://${entry.address}:3000/#story-qrs`);'
npm run start &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' INT TERM
for attempt in {1..30}; do
  if ! kill -0 "$server_pid" 2>/dev/null; then
    wait "$server_pid"
    exit 1
  fi
  if curl --fail --silent --max-time 2 http://127.0.0.1:3000/ -o /tmp/bear-story-garden-startup.html; then
    if /usr/bin/grep -q 'id="story-qrs"' /tmp/bear-story-garden-startup.html; then
      echo "READY: website responded successfully and the Story QR codes section is present."
      wait "$server_pid"
      exit $?
    fi
  fi
  sleep 1
done
echo "The website did not become ready within 30 startup checks."
kill "$server_pid" 2>/dev/null || true
exit 1
