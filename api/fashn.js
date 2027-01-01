import { applyCors, parseBody } from "./_cors.js";
import { guardPaidRequest } from "./_auth.js";

async function pollStatus(apiKey, id) {
  for (let i = 0; i < 40; i += 1) {
    const statusRes = await fetch(`https://api.fashn.ai/v1/status/${id}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const status = await statusRes.json();
    if (status.status === "completed" && status.output?.[0]) return status;
    if (status.status === "failed") {
      const err = new Error(status.error || "Try-on generation failed");
      err.status = 502;
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  const timeout = new Error("Timed out waiting for the try-on result");
  timeout.status = 504;
  throw timeout;
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!(await guardPaidRequest(req, res, "tryon"))) return;

  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Virtual try-on is not configured on the server." });
  }

  let body;
  try {
    body = parseBody(req);
  } catch {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  const modelImage = body?.inputs?.model_image || body?.model_image;
  const garmentImage = body?.inputs?.garment_image || body?.garment_image;
  if (!modelImage || !garmentImage) {
    return res.status(400).json({ error: "A photo of you and a garment photo are required." });
  }

  try {
    const submitRes = await fetch("https://api.fashn.ai/v1/run", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model_name: body.model_name || "tryon-v1.6",
        inputs: {
          model_image: modelImage,
          garment_image: garmentImage,
          category: body?.inputs?.category || "auto",
        },
      }),
    });
    const submitData = await submitRes.json();
    if (!submitRes.ok || !submitData.id) {
      return res.status(submitRes.status || 502).json({
        error: submitData.error?.message || submitData.error || submitData.message || "Try-on submission failed",
      });
    }

    const status = await pollStatus(apiKey, submitData.id);
    return res.status(200).json(status);
  } catch (err) {
    return res.status(err.status || 502).json({
      error: err.message || "Virtual try-on failed. Please try again.",
    });
  }
}
