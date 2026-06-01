import { Container, ContainerProxy, getContainer, switchPort } from "@cloudflare/containers";
import type { OutboundHandlerContext } from "@cloudflare/containers";

export { ContainerProxy };

const REPRO_HOST = "sidecar-tproxy-repro.internal";

export class EgressReproContainer extends Container {
  defaultPort = 8080;
  sleepAfter = "2m";
  enableInternet = true;

  static outboundByHost = {
    [REPRO_HOST]: (_request: Request, _env: Env, context: OutboundHandlerContext) => {
      return Response.json({
        ok: true,
        handledBy: "worker-outboundByHost",
        containerId: context.containerId,
        className: context.className,
      });
    },
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const container = getContainer(env.EGRESS_REPRO, "default");

    if (url.pathname === "/") {
      return new Response(
        [
          "workerd container sidecar TPROXY repro",
          "GET /container starts the container",
          "GET /egress makes the container call the outboundByHost virtual host",
          "Run: bun run inspect:sidecar",
        ].join("\n"),
        { headers: { "content-type": "text/plain" } },
      );
    }

    if (url.pathname === "/container") {
      return container.fetch(switchPort(new Request("http://container/"), 8080));
    }

    if (url.pathname === "/egress") {
      return container.fetch(switchPort(new Request("http://container/egress"), 8080));
    }

    return new Response("Not found", { status: 404 });
  },
};
