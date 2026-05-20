import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { Sparkles, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FalImageGeneratorProps {
  projectId: string;
  onSuccess?: () => void;
}

export function FalImageGenerator({ projectId, onSuccess }: FalImageGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<"flux-pro" | "flux-realism" | "stable-diffusion-xl">("flux-pro");
  const [width, setWidth] = useState(1024);
  const [height, setHeight] = useState(1024);
  const [numImages, setNumImages] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateMutation = trpc.fal.generateImage.useMutation();
  const utils = trpc.useUtils();
  const { data: creditBalance } = trpc.credits.getBalance.useQuery();

  // Calculate credit cost based on model and number of images
  const getCreditCost = () => {
    const costPerImage = model === "flux-pro" || model === "flux-realism" ? 20 : 15;
    return costPerImage * numImages;
  };

  const totalCost = getCreditCost();
  const hasEnoughCredits = creditBalance && creditBalance.balance >= totalCost;

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    if (!hasEnoughCredits) {
      toast.error(`Insufficient credits. You need ${totalCost} credits but only have ${creditBalance?.balance || 0}`);
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateMutation.mutateAsync({
        projectId,
        prompt,
        model,
        width,
        height,
        numImages,
      });

      toast.success(`Generated ${result.assetsCount} image(s) - ${totalCost} credits deducted`);
      setPrompt("");
      
      // Invalidate asset queries to refresh the list
      await utils.assets.list.invalidate();
      await utils.credits.getBalance.invalidate();
      onSuccess?.();
    } catch (error) {
      console.error("Generation error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to generate image";
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="prompt" className="text-sm font-medium">
          Prompt
        </Label>
        <Input
          id="prompt"
          placeholder="Describe the image you want to generate..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isGenerating}
          className="mt-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="model" className="text-sm font-medium">
            Model
          </Label>
          <Select value={model} onValueChange={(v) => setModel(v as any)} disabled={isGenerating}>
            <SelectTrigger id="model" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="flux-pro">FLUX Pro (20 credits)</SelectItem>
              <SelectItem value="flux-realism">FLUX Realism (20 credits)</SelectItem>
              <SelectItem value="stable-diffusion-xl">Stable Diffusion XL (15 credits)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="numImages" className="text-sm font-medium">
            Number of Images
          </Label>
          <Select value={numImages.toString()} onValueChange={(v) => setNumImages(parseInt(v))} disabled={isGenerating}>
            <SelectTrigger id="numImages" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
              <SelectItem value="4">4</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="width" className="text-sm font-medium">
            Width
          </Label>
          <Select value={width.toString()} onValueChange={(v) => setWidth(parseInt(v))} disabled={isGenerating}>
            <SelectTrigger id="width" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="512">512</SelectItem>
              <SelectItem value="768">768</SelectItem>
              <SelectItem value="1024">1024</SelectItem>
              <SelectItem value="1536">1536</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="height" className="text-sm font-medium">
            Height
          </Label>
          <Select value={height.toString()} onValueChange={(v) => setHeight(parseInt(v))} disabled={isGenerating}>
            <SelectTrigger id="height" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="512">512</SelectItem>
              <SelectItem value="768">768</SelectItem>
              <SelectItem value="1024">1024</SelectItem>
              <SelectItem value="1536">1536</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Credit Cost Display */}
      <div className="rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 p-4 dark:from-blue-950 dark:to-indigo-950">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Total Cost: <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{totalCost} credits</span>
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Available: {creditBalance?.balance || 0} credits
            </p>
          </div>
        </div>
      </div>

      {/* Insufficient Credits Warning */}
      {!hasEnoughCredits && creditBalance && (
        <Alert className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950">
          <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          <AlertDescription className="text-orange-800 dark:text-orange-200">
            You need {totalCost - creditBalance.balance} more credits to generate this image.
          </AlertDescription>
        </Alert>
      )}

      <Button
        onClick={handleGenerate}
        disabled={isGenerating || !prompt.trim() || !hasEnoughCredits}
        className="w-full"
      >
        {isGenerating ? (
          <>
            <Spinner className="mr-2 h-4 w-4" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate Image
          </>
        )}
      </Button>
    </div>
  );
}
