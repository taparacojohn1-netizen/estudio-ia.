import express from "express";
import { fal } from "@fal-ai/client";

// Tu clave va en una variable de entorno, NUNCA en la página.
fal.config({ credentials: process.env.FAL_KEY });

// AJUSTA: copia los ids de modelo desde fal.ai (busca "image to video" e "image edit")
const MODEL_VIDEO = "fal-ai/kling-video/v2.1/standard/image-to-video";
const MODEL_EDIT = "fal-ai/flux-pro/kontext";

const PROMPTS = {
  editar: "", pelo: "Change only the hairstyle to: ", expresion: "Change only the facial expression to: ",
  calidad: "Enhance sharpness and quality, keep the person identical", fondo: "Remove the background, plain white",
  luz: "Improve the portrait lighting naturally", piel: "Even out the skin tone naturally",
  filtros: "Apply a stylish photo filter: ", objeto: "Remove the unwanted object: ",
  animar: "Subtle natural movement, blinking and a gentle smile", bailar: "The person dances happily"
};

const app = express();
app.use(express.json({ limit: "15mb" }));
app.use(express.static("public"));

app.post("/api/generate", async (req, res) => {
  try {
    const { tool, photo, style, details } = req.body;
    if (!photo || !(tool in PROMPTS) && tool !== "cara") return res.status(400).json({ error: "datos invalidos" });
    if (tool === "cara") return res.status(501).json({ error: "Falta elegir un modelo de cambio de cara" });
    const prompt = [PROMPTS[tool], style, details].filter(Boolean).join(" ");
    const isVideo = tool === "animar" || tool === "bailar";
    const result = await fal.subscribe(isVideo ? MODEL_VIDEO : MODEL_EDIT, { input: { image_url: photo, prompt } });
    const url = isVideo ? result.data.video.url : result.data.images[0].url;
    res.json({ url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "fallo al generar" });
  }
});

app.listen(process.env.PORT || 3000, () => console.log("Listo en http://localhost:3000"));
