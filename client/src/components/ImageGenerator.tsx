import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Sparkles, Download } from "lucide-react";
import { toast } from "sonner";

interface ImageGeneratorProps {
  projectId?: string;
  onImageGenerated?: (imageUrl: string) => void;
}

export function ImageGenerator({
  projectId,
  onImageGenerated,
}: ImageGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("photorealistic");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16" | "4:3">("1:1");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const utils = trpc.useUtils();
  const generateMutation = trpc.generation.generateImage.useMutation({
    onSuccess: () => {
      // Invalidate assets list so generated image appears in asset library
      if (projectId) {
        utils.assets.listByProject.invalidate({ projectId });
      }
    },
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateMutation.mutateAsync({
        prompt,
        projectId,
        style,
        aspectRatio,
      });

      setGeneratedImage(result.imageUrl || null);
      if (result.imageUrl) {
        onImageGenerated?.(result.imageUrl);
      }
      toast.success("Image generated successfully!");
    } catch (error) {
      toast.error("Failed to generate image");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;

    try {
      const response = await fetch(generatedImage || "");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `generated-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error("Failed to download image");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Prompt</label>
          <Textarea
            placeholder="Describe the image you want to generate... (e.g., 'A serene mountain landscape at sunset with golden light reflecting off a calm lake')"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-24 resize-none"
            disabled={isLoading}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Be specific and detailed for better results
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Style</label>
            <Select value={style} onValueChange={setStyle} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="photorealistic">Photorealistic</SelectItem>
                <SelectItem value="oil-painting">Oil Painting</SelectItem>
                <SelectItem value="watercolor">Watercolor</SelectItem>
                <SelectItem value="digital-art">Digital Art</SelectItem>
                <SelectItem value="anime">Anime</SelectItem>
                <SelectItem value="3d-render">3D Render</SelectItem>
                <SelectItem value="cinematic">Cinematic</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Aspect Ratio
            </label>
            <Select
              value={aspectRatio}
              onValueChange={(value) =>
                setAspectRatio(value as "1:1" | "16:9" | "9:16" | "4:3")
              }
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1:1">Square (1:1)</SelectItem>
                <SelectItem value="16:9">Landscape (16:9)</SelectItem>
                <SelectItem value="9:16">Portrait (9:16)</SelectItem>
                <SelectItem value="4:3">Standard (4:3)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={isLoading || !prompt.trim()}
          className="w-full gap-2"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Image
            </>
          )}
        </Button>
      </div>

      {generatedImage && (
        <Card className="overflow-hidden">
          <div className="relative bg-muted aspect-square flex items-center justify-center">
            <img
              src={generatedImage}
              alt="Generated"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium line-clamp-2">{prompt}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs capitalize">
                    {style}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {aspectRatio}
                  </Badge>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="gap-2 flex-shrink-0"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </Button>
            </div>
          </div>
        </Card>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
            <p className="text-sm text-muted-foreground">
              Generating your image...
            </p>
            <p className="text-xs text-muted-foreground">
              This may take a few moments
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
