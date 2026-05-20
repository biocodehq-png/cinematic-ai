import { useState } from "react";
import { Button } from "@/components/ui/button";

const models = [
  { name: "Nano Banana", category: "Image", badge: "IMG" },
  { name: "Nano Banana Pro", category: "Image", badge: "IMG" },
  { name: "Nano Banana 2", category: "Image", badge: "IMG" },
  { name: "GPT Image", category: "Image", badge: "IMG" },
  { name: "GPT Image 1.5", category: "Image", badge: "IMG" },
  { name: "Kling 2.6", category: "Video", badge: "VID" },
  { name: "Kling 3.0", category: "Video", badge: "VID" },
  { name: "Kling Motion", category: "Video", badge: "VID" },
  { name: "Seedance", category: "Video", badge: "VID" },
  { name: "Sora", category: "Video", badge: "VID" },
  { name: "Runway", category: "Video", badge: "VID" },
  { name: "Flux", category: "Image", badge: "IMG" },
  { name: "Veo", category: "Video", badge: "VID" },
  { name: "Claude", category: "Chat", badge: "AI" },
  { name: "Gemini", category: "Chat", badge: "AI" },
  { name: "Grok", category: "Chat", badge: "AI" },
  { name: "ChatGPT", category: "Chat", badge: "AI" },
];

const categories = ["All", "Image", "Video", "Chat", "Audio", "AI Studio"];

const categoryColors: Record<string, string> = {
  Image: "bg-purple-500/10 border-purple-500/30 text-purple-300",
  Video: "bg-blue-500/10 border-blue-500/30 text-blue-300",
  Chat: "bg-pink-500/10 border-pink-500/30 text-pink-300",
  Audio: "bg-green-500/10 border-green-500/30 text-green-300",
  "AI Studio": "bg-yellow-500/10 border-yellow-500/30 text-yellow-300",
};

export default function PoweredBySection() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredModels =
    activeCategory === "All"
      ? models
      : models.filter((model) => model.category === activeCategory);

  return (
    <section id="models" className="py-20 md:py-32 bg-card border-t border-border">
      <div className="container max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            The world's best
            <br />
            <span className="gradient-text">AI models.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Access 17+ frontier AI models for image, video, chat, voice, and music — all through a single unified API.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setActiveCategory(category)}
              variant={activeCategory === category ? "default" : "outline"}
              className={activeCategory === category ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Models Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredModels.map((model, index) => (
            <div
              key={index}
              className="group relative p-4 rounded-lg border border-border bg-background/50 hover:bg-background hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-sm flex-1">{model.name}</h3>
                <span
                  className={`ml-2 px-2 py-1 text-xs font-bold rounded border ${
                    categoryColors[model.category] || "bg-gray-500/10 border-gray-500/30 text-gray-300"
                  }`}
                >
                  {model.badge}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{model.category}</p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-blue-400">17+</div>
            <div className="text-sm text-muted-foreground mt-2">Frontier Models</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-purple-400">5</div>
            <div className="text-sm text-muted-foreground mt-2">Modality Types</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-pink-400">∞</div>
            <div className="text-sm text-muted-foreground mt-2">Combinations</div>
          </div>
        </div>
      </div>
    </section>
  );
}
