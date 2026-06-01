#!/usr/bin/env bash
set -euo pipefail

container_name="$(docker ps --format '{{.ID}} {{.Names}}' \
  | awk '/workerd-workerd-container-sidecar-tproxy-repro-EgressReproContainer-.*-proxy$/ { print $1; exit }')"

if [[ -z "${container_name}" ]]; then
  echo "No workerd proxy-everything sidecar found."
  echo "Start local dev with 'bun run dev', then request http://127.0.0.1:5173/egress first."
  exit 1
fi

echo "Sidecar: ${container_name}"
echo
docker exec "${container_name}" sh -lc 'iptables -t mangle -S PREROUTING'
echo
echo "Expected fixed rule order:"
echo "-A PREROUTING -s <docker-bridge-cidr> -d <docker-bridge-cidr> -j RETURN"
echo "-A PREROUTING -p tcp -m socket -j DIVERT"
echo "-A PREROUTING -p tcp -j DOCKER_PROXY_ANYTHING_TPROXY"
