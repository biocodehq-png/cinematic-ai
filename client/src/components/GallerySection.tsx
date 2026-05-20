import { Play } from "lucide-react";

const galleryItems = [
  {
    id: 1,
    title: "Epic Mountain Journey",
    type: "Video",
    model: "Kling 3.0",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663677160727/LKgzLtiRn4w3fiyo8k7BSZ/gallery-1-fTdAdnWx8mULyPbCXMS74Z.webp",
  },
  {
    id: 2,
    title: "The Obsidian Director",
    type: "Image",
    model: "Nano Banana Pro",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663677160727/LKgzLtiRn4w3fiyo8k7BSZ/gallery-2-WXZCdH2NAjgXrKWNrJVZQ3.webp",
  },
  {
    id: 3,
    title: "Neon Noir Cityscape",
    type: "Video",
    model: "Seedance",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663677160727/LKgzLtiRn4w3fiyo8k7BSZ/gallery-3-daHbJYRa4PuQyThDZmNLhq.webp",
  },
  {
    id: 4,
    title: "Void Frequency",
    type: "Image",
    model: "GPT Image 1.5",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663677160727/LKgzLtiRn4w3fiyo8k7BSZ/hero-bg-V3pjkBaeEWoNXkbgzJmXBV.webp",
  },
  {
    id: 5,
    title: "The Director's Eye",
    type: "Video",
    model: "Runway",
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663677160727/LKgzLtiRn4w3fiyo8k7BSZ/ai-studio-bg-34Ugi7in3yQjGigP6cPmfN.webp",
  },
];

export default function GallerySection() {
  return (
    <section id="gallery" className="py-20 md:py-32 bg-background border-t border-border">
      <div className="container max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Created with
            <br />
            <span className="gradient-text">CineAI.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real outputs from real creators using the platform.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-xl overflow-hidden border border-border hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer"
            >
              {/* Image */}
              <div className="relative aspect-video overflow-hidden bg-card">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors duration-300" />

                {/* Play Button (for videos) */}
                {item.type === "Video" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                      <Play className="w-8 h-8 text-white fill-white" />
                    </div>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-4 bg-card">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-sm">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{item.model}</p>
                  </div>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                    {item.type}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
