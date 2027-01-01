export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method === "POST") {
      try {
        const formData = await request.formData();
        const file = formData.get("file");

        if (!file) {
          return Response.json({ error: "No file provided" }, { status: 400 });
        }

        const ext = (file.name?.split(".").pop() || "jpg").replace(/[^a-z0-9]/gi, "");
        const key = `${Date.now()}-${crypto.randomUUID()}.${ext}`;

        await env.Storage.put(key, await file.arrayBuffer(), {
          httpMetadata: { contentType: file.type || "image/jpeg" },
        });

        const publicDomain = "pub-c2ba244a53694f8f9ab0c7e34420c380.r2.dev";
        return Response.json(
          { url: `https://${publicDomain}/${key}` },
          { headers: { "Access-Control-Allow-Origin": "*" } }
        );
      } catch (err) {
        return Response.json(
          { error: err.message },
          { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
        );
      }
    }

    return new Response("Ozara R2 Uploader Ready", { status: 200 });
  },
};

