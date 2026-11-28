export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json();
        const message = (body.message || "").toString().slice(0, 2000);

        if (!message.trim()) {
          return new Response(
            JSON.stringify({ error: "Empty message" }),
            { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        const reply = await generateReply(message, env);

        return new Response(
          JSON.stringify({ reply, timestamp: Date.now() }),
          { headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ error: "Internal error", detail: err.message }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    }

    if (url.pathname === "/api/health") {
      return new Response(
        JSON.stringify({ status: "online", service: "SLATE", version: "1.0.0" }),
        { headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return env.ASSETS.fetch(request);
  },
};

async function generateReply(message, env) {
  const lower = message.toLowerCase().trim();

  if (env.AI) {
    try {
      const response = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [
          { role: "system", content: "You are SLATE, an advanced AI assistant. Respond concisely and helpfully in the same language as the user." },
          { role: "user", content: message },
        ],
      });
      if (response && response.response) return response.response;
    } catch (e) {
      console.log("AI binding failed, fallback:", e.message);
    }
  }

  const knowledge = {
    halo: "Halo juga! Ada yang bisa SLATE bantu?",
    hai: "Hai! SLATE siap membantu lo.",
    hello: "Hello! SLATE online and ready.",
    hi: "Hi there! SLATE here.",
    "siapa kamu": "Gw SLATE, AI yang dijalanin di Cloudflare Workers. Ringan, cepat, dan selalu online.",
    "who are you": "I am SLATE, an AI running on Cloudflare Workers. Fast, lightweight, always online.",
    "apa kabar": "Selalu optimal. Sistem gw nggak pernah capek.",
    "how are you": "Operating at peak efficiency. Always.",
    "fitur": "SLATE punya chat interface, real-time response, CORS-enabled API, dan jalan di edge network global.",
    features: "SLATE features: chat interface, real-time response, CORS-enabled API, and global edge deployment.",
    bantuan: "Ketik apa aja, SLATE bakal respon. Untuk API, POST ke /api/chat dengan body {message: '...'}",
    help: "Type anything, SLATE will respond. For API, POST to /api/chat with body {message: '...'}",
  };

  for (const key of Object.keys(knowledge)) {
    if (lower.includes(key)) return knowledge[key];
  }

  if (lower.includes("?")) {
    return "Pertanyaan menarik. SLATE mencatat: " + message.slice(0, 100) + ". Coba hubungkan ke Workers AI binding untuk jawaban penuh.";
  }

  return "SLATE menerima: \"" + message.slice(0, 120) + "\". Untuk jawaban AI penuh, aktifkan Workers AI binding di wrangler.toml.";
}
