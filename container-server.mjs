import http from "node:http";

const port = Number(process.env.PORT ?? 8080);

const server = http.createServer(async (req, res) => {
  if (req.url === "/ping") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("pong");
    return;
  }

  if (req.url === "/egress") {
    try {
      const response = await fetch("http://sidecar-tproxy-repro.internal/echo");
      const body = await response.text();
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ status: response.status, body }));
    } catch (error) {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    }
    return;
  }

  res.writeHead(200, { "content-type": "text/plain" });
  res.end("container is running");
});

server.listen(port, "0.0.0.0", () => {
  console.log(`container server listening on ${port}`);
});
