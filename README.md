# workerd container sidecar TPROXY repro

Minimal repro for a Cloudflare Containers local-development networking issue where the `proxy-everything` sidecar installs TPROXY rules before excluding Docker bridge-to-bridge traffic.

This repository intentionally avoids Sandbox SDK, terminal/PTY APIs, databases, auth, and application framework code. It only uses `@cloudflare/containers` with `outboundByHost`.

## Reproduce

```sh
bun install
bun run dev
```

In another terminal:

```sh
curl -sS http://127.0.0.1:5173/egress
bun run inspect:sidecar
```

The `/egress` request starts the container and makes the container call:

```text
http://sidecar-tproxy-repro.internal/echo
```

That host is intentionally virtual and is handled by `EgressReproContainer.outboundByHost`.

## Bug Signal

On affected local workerd builds, the sidecar `mangle PREROUTING` chain does not exclude Docker bridge internal traffic before the TPROXY/DIVERT rules. The relevant output looks like:

```text
-P PREROUTING ACCEPT
-A PREROUTING -p tcp -m socket -j DIVERT
-A PREROUTING -p tcp -j DOCKER_PROXY_ANYTHING_TPROXY
-A PREROUTING -p udp -m udp --dport 53 -j DOCKER_PROXY_DNS_TPROXY
```

The local runtime should instead insert a bridge CIDR bypass first:

```text
-P PREROUTING ACCEPT
-A PREROUTING -s 172.17.0.0/16 -d 172.17.0.0/16 -j RETURN
-A PREROUTING -p tcp -m socket -j DIVERT
-A PREROUTING -p tcp -j DOCKER_PROXY_ANYTHING_TPROXY
-A PREROUTING -p udp -m udp --dport 53 -j DOCKER_PROXY_DNS_TPROXY
```

The exact bridge CIDR may differ by Docker configuration.

## Why this is minimal

- One Worker entrypoint.
- One container-backed Durable Object class.
- One `outboundByHost` virtual host.
- One Node HTTP server in the container.
- One inspection script for the sidecar iptables rule order.

The issue is independent from Sandbox terminal handling and should be tracked separately from readiness-timeout reports that involve terminal/PTY APIs.
