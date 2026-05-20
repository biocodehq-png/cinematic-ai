import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Upload, Trash2, Download, Play, Image, Music, Mic, FileText, MoreVertical, Eye } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AssetPreviewModal } from "./AssetPreviewModal";

interface AssetLibraryProps {
  projectId: string;
}

export function AssetLibrary({ projectId }: AssetLibraryProps) {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [assetType, setAssetType] = useState<"video" | "image" | "audio" | "document">("video");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [assetName, setAssetName] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [previewAsset, setPreviewAsset] = useState<any | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Fetch assets for the project
  const { data: assets, isLoading, refetch } = trpc.assets.listByProject.useQuery({
    projectId,
  }) as any;

  // Upload asset mutation
  const uploadAssetMutation = trpc.assets.upload.useMutation({
    onSuccess: () => {
      toast.success("Asset uploaded successfully!");
      setAssetName("");
      setSelectedFile(null);
      setUploadProgress(0);
      setIsUploading(false);
      setIsUploadDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Upload failed: ${error.message}`);
      setIsUploading(false);
      setUploadProgress(0);
    },
  });

  // Delete asset mutation
  const deleteAssetMutation = trpc.assets.delete.useMutation({
    onSuccess: () => {
      toast.success("Asset deleted successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to delete asset: ${error.message}`);
    },
  });

  const handleUploadAsset = async () => {
    if (!selectedFile) {
      toast.error("Please select a file");
      return;
    }

    if (!assetName.trim()) {
      toast.error("Asset name is required");
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      // Read file as buffer
      const arrayBuffer = await selectedFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      setUploadProgress(30);

      // Upload via tRPC
      uploadAssetMutation.mutate({
        projectId,
        name: assetName,
        type: assetType,
        fileData: buffer,
        mimeType: selectedFile.type,
        fileSize: selectedFile.size,
      });

      setUploadProgress(70);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error instanceof Error ? error.message : "Upload failed");
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteAsset = (assetId: string) => {
    if (confirm("Are you sure you want to delete this asset?")) {
      deleteAssetMutation.mutate({ assetId });
    }
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Play className="w-6 h-6" />;
      case "image":
        return <Image className="w-6 h-6" />;
      case "audio":
        return <Music className="w-6 h-6" />;
      case "document":
        return <FileText className="w-6 h-6" />;
      default:
        return <FileText className="w-6 h-6" />;
    }
  };

  const getAssetColor = (type: string) => {
    switch (type) {
      case "video":
        return "from-red-500 to-pink-600";
      case "image":
        return "from-blue-500 to-cyan-600";
      case "audio":
        return "from-purple-500 to-pink-600";
      case "document":
        return "from-yellow-500 to-orange-600";
      default:
        return "from-gray-500 to-slate-600";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <>
      <AssetPreviewModal
        asset={previewAsset}
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewAsset(null);
        }}
      />
      <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Asset Library</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {assets?.length || 0} asset{assets?.length !== 1 ? "s" : ""} in this project
          </p>
        </div>
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Upload className="w-4 h-4" />
              Upload Asset
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Asset</DialogTitle>
              <DialogDescription>
                Add a new asset to your project. Supported formats: MP4, WebM, PNG, JPG, MP3, WAV.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="asset-name">Asset Name</Label>
                <Input
                  id="asset-name"
                  placeholder="e.g., Mountain Landscape"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="mt-1"
                  disabled={isUploading}
                />
              </div>
              <div>
                <Label htmlFor="asset-type">Asset Type</Label>
                <Select value={assetType} onValueChange={(value: any) => setAssetType(value)} disabled={isUploading}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="asset-file">File</Label>
                <Input
                  id="asset-file"
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="mt-1"
                  disabled={isUploading}
                  accept={assetType === "video" ? "video/*" : assetType === "image" ? "image/*" : assetType === "audio" ? "audio/*" : "*"}
                />
                {selectedFile && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                  </p>
                )}
              </div>

              {/* Upload Progress */}
              {isUploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Uploading...</span>
                    <span className="font-medium">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)} disabled={isUploading}>
                  Cancel
                </Button>
                <Button onClick={handleUploadAsset} disabled={isUploading || !selectedFile}>
                  {isUploading ? (
                    <>
                      <Spinner className="w-4 h-4 mr-2" />
                      Uploading...
                    </>
                  ) : (
                    "Upload Asset"
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Assets Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="w-8 h-8" />
        </div>
      ) : assets && assets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset: any) => (
            <Card key={asset.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
              {/* Asset Thumbnail */}
              <div
                className={`h-32 bg-gradient-to-br ${getAssetColor(asset.type)} relative overflow-hidden flex items-center justify-center`}
              >
                <div className="text-white opacity-70 group-hover:opacity-100 transition-opacity">
                  {getAssetIcon(asset.type)}
                </div>
              </div>

              {/* Asset Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold line-clamp-2 flex-1">{asset.name}</h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(asset.type === "video" || asset.type === "image" || asset.type === "audio") && (
                        <DropdownMenuItem
                          onClick={() => {
                            setPreviewAsset(asset);
                            setIsPreviewOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Preview
                        </DropdownMenuItem>
                      )}
                      {asset.storage_url && (
                        <DropdownMenuItem asChild>
                          <a href={asset.storage_url} target="_blank" rel="noopener noreferrer" className="flex items-center cursor-pointer">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDeleteAsset(asset.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="capitalize">
                    {asset.type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(asset.created_at).toLocaleDateString()}
                  </span>
                </div>

                {asset.file_size && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatFileSize(asset.file_size)}
                  </p>
                )}

                {asset.duration_seconds && (
                  <p className="text-xs text-muted-foreground">
                    Duration: {Math.floor(asset.duration_seconds / 60)}:{String(asset.duration_seconds % 60).padStart(2, "0")}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Upload className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Assets Yet</h3>
          <p className="text-muted-foreground mb-6">
            Upload your first asset to start building your project.
          </p>
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Upload className="w-4 h-4" />
                Upload Your First Asset
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Asset</DialogTitle>
                <DialogDescription>
                  Add a new asset to your project. Supported formats: MP4, WebM, PNG, JPG, MP3, WAV.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="asset-name">Asset Name</Label>
                  <Input
                    id="asset-name"
                    placeholder="e.g., Mountain Landscape"
                    value={assetName}
                    onChange={(e) => setAssetName(e.target.value)}
                    className="mt-1"
                    disabled={isUploading}
                  />
                </div>
                <div>
                  <Label htmlFor="asset-type">Asset Type</Label>
                  <Select value={assetType} onValueChange={(value: any) => setAssetType(value)} disabled={isUploading}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="audio">Audio</SelectItem>
                      <SelectItem value="document">Document</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="asset-file">File</Label>
                  <Input
                    id="asset-file"
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="mt-1"
                    disabled={isUploading}
                    accept={assetType === "video" ? "video/*" : assetType === "image" ? "image/*" : assetType === "audio" ? "audio/*" : "*"}
                  />
                  {selectedFile && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                    </p>
                  )}
                </div>

                {/* Upload Progress */}
                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Uploading...</span>
                      <span className="font-medium">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)} disabled={isUploading}>
                    Cancel
                  </Button>
                  <Button onClick={handleUploadAsset} disabled={isUploading || !selectedFile}>
                    {isUploading ? (
                      <>
                        <Spinner className="w-4 h-4 mr-2" />
                        Uploading...
                      </>
                    ) : (
                      "Upload Asset"
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </Card>
      )}
      </div>
    </>
  );
}
