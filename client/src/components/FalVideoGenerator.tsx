import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { Sparkles, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FalVideoGeneratorProps {
  projectId: string;
  onSuccess?: () => void;
}

export function FalVideoGenerator({ projectId, onSuccess }: FalVideoGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<"mochi-1" | "ltx-video">("ltx-video");
  const [duration, setDuration] = useState(4);
  const [width, setWidth] = useState(1280);
  const [height, setHeight] = useState(720);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateMutation = trpc.fal.generateVideo.useMutation();
  const utils = trpc.useUtils();
  const { data: creditBalance } = trpc.credits.getBalance.useQuery();

  // Get credit cost based on model
  const creditCost = model === "ltx-video" ? 150 : 120;
  const hasEnoughCredits = creditBalance && creditBalance.balance >= creditCost;

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    if (!hasEnoughCredits) {
      toast.error(`Insufficient credits. You need ${creditCost} credits but only have ${creditBalance?.balance || 0}`);
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateMutation.mutateAsync({
        projectId,
        prompt,
        model,
        duration,
        width,
        height,
      });

      toast.success(`Video generation started - ${creditCost} credits deducted`);
      setPrompt("");
      
      // Invalidate asset queries to refresh the list
      await utils.assets.list.invalidate();
      await utils.credits.getBalance.invalidate();
      onSuccess?.();
    } catch (error) {
      console.error("Generation error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to generate video";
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
          placeholder="Describe the video you want to generate..."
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
              <SelectItem value="ltx-video">LTX Video (150 credits)</SelectItem>
              <SelectItem value="mochi-1">Mochi 1 (120 credits)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="duration" className="text-sm font-medium">
            Duration: {duration}s
          </Label>
          <Slider
            id="duration"
            min={1}
            max={16}
            step={1}
            value={[duration]}
            onValueChange={(v) => setDuration(v[0])}
            disabled={isGenerating}
            className="mt-2"
          />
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
              <SelectItem value="768">768</SelectItem>
              <SelectItem value="1024">1024</SelectItem>
              <SelectItem value="1280">1280</SelectItem>
              <SelectItem value="1920">1920</SelectItem>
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
              <SelectItem value="432">432</SelectItem>
              <SelectItem value="576">576</SelectItem>
              <SelectItem value="720">720</SelectItem>
              <SelectItem value="1080">1080</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Credit Cost Display */}
      <div className="rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4 dark:from-purple-950 dark:to-pink-950">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Total Cost: <span className="text-lg font-bold text-purple-600 dark:text-purple-400">{creditCost} credits</span>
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
            You need {creditCost - creditBalance.balance} more credits to generate this video.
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
            Generate Video
          </>
        )}
      </Button>
    </div>
  );
}
