async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);

  console.log(`[${new Date().toISOString()}] ${req.method} ${url.pathname}`);

  await new Promise((resolve) => setTimeout(resolve, Math.random() * 200));

  try {
    if (url.pathname === "/products" && req.method === "GET") {
      console.log("Listing products");

      return new Response(JSON.stringify(Object.values(dataStore)), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/products" && req.method === "POST") {
      const data = await req.json();
      console.log("Creating product:", data);

      const id = crypto.randomUUID();
      dataStore[id] = data;

      return new Response(JSON.stringify({ id, ...data }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname.startsWith("/products/") && req.method === "GET") {
      const id = url.pathname.split("/")[2];
      console.log("Fetching product:", id);

      const product = dataStore[id];

      if (!product) {
        console.warn("Product not found:", id);
        return new Response("Product not found", { status: 404 });
      }

      return new Response(JSON.stringify(product), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/") {
      return new Response("Product API - Try /products endpoint");
    }

    return new Response("Not Found", { status: 404 });
  } catch (error) {
    console.error("Error handling request:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}