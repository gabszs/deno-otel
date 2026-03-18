const dataStore: Record<string, string> = {};

async function queryDatabase(operation: string, data?: unknown): Promise<unknown> {
  const delay = Math.random() * 100;
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (operation === "list") return Object.values(dataStore);
  if (operation === "get") return dataStore[data as string];
  if (operation === "insert") {
    const id = crypto.randomUUID();
    dataStore[id] = data as string;
    return { id, data };
  }
  return null;
}

async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const start = Date.now();

  try {
    let response: Response;

    if (url.pathname === "/products" && req.method === "GET") {
      const products = await queryDatabase("list");
      response = new Response(JSON.stringify(products), {
        headers: { "Content-Type": "application/json" },
      });

    } else if (url.pathname === "/products" && req.method === "POST") {
      const data = await req.json();
      const result = await queryDatabase("insert", data);
      response = new Response(JSON.stringify(result), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });

    } else if (url.pathname.startsWith("/products/") && req.method === "GET") {
      const id = url.pathname.split("/")[2];
      const product = await queryDatabase("get", id);
      response = product
        ? new Response(JSON.stringify(product), { headers: { "Content-Type": "application/json" } })
        : new Response("Product not found", { status: 404 });

    } else if (url.pathname === "/") {
      response = new Response("Product API - Try /products endpoint");

    } else {
      response = new Response("Not Found", { status: 404 });
    }

    console.log(`${req.method} ${url.pathname} → ${response.status} (${Date.now() - start}ms)`);
    return response;

  } catch (error) {
    console.error(`${req.method} ${url.pathname} → 500 (${Date.now() - start}ms)`, error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

console.log("Server running on http://localhost:8000");
Deno.serve(handler, { port: 8000 });