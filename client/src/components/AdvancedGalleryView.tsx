import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { Search, Grid, List, Download, Trash2, Copy, Eye } from "lucide-react";
import { AssetPreviewModal } from "@/components/AssetPreviewModal";

interface AdvancedGalleryViewProps {
  projectId: string;
}

type ViewMode = "grid" | "list";
type SortBy = "newest" | "oldest" | "name" | "size";

export function AdvancedGalleryView({ projectId }: AdvancedGalleryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "image" | "video" | "audio" | "document">("all");
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [previewAsset, setPreviewAsset] = useState<any>(null);

  // Fetch assets
  const { data: assets = [], isLoading } = trpc.assets.list.useQuery(
    { projectId },
    { enabled: !!projectId }
  ) as any;

  const deleteAssetMutation = trpc.assets.delete.useMutation();
  const utils = trpc.useUtils();

  // Filter and sort assets
  const filteredAssets = useMemo(() => {
    let result = assets;

    // Filter by type
    if (filterType !== "all") {
      result = result.filter((asset: any) => asset.type === filterType);
    }

    // Filter by search query
    if (searchQuery) {
      result = result.filter((asset: any) =>
        asset.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    result = [...result].sort((a: any, b: any) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "name":
          return a.name.localeCompare(b.name);
        case "size":
          return (b.file_size || 0) - (a.file_size || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [assets, filterType, searchQuery, sortBy]);

  const handleSelectAsset = (assetId: string) => {
    const newSelected = new Set(selectedAssets);
    if (newSelected.has(assetId)) {
      newSelected.delete(assetId);
    } else {
      newSelected.add(assetId);
    }
    setSelectedAssets(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedAssets.size === filteredAssets.length) {
      setSelectedAssets(new Set());
    } else {
      setSelectedAssets(new Set(filteredAssets.map((a: any) => a.id)));
    }
  };

  const handleDeleteAsset = async (assetId: string) => {
    try {
      await deleteAssetMutation.mutateAsync({ assetId });
      toast.success("Asset deleted");
      await utils.assets.list.invalidate();
      setSelectedAssets(new Set(Array.from(selectedAssets).filter(id => id !== assetId)));
    } catch (error) {
      toast.error("Failed to delete asset");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedAssets.size === 0) return;
    
    try {
      for (const assetId of selectedAssets) {
        await deleteAssetMutation.mutateAsync({ assetId });
      }
      toast.success(`Deleted ${selectedAssets.size} asset(s)`);
      await utils.assets.list.invalidate();
      setSelectedAssets(new Set());
    } catch (error) {
      toast.error("Failed to delete some assets");
    }
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case "image":
        return "🖼️";
      case "video":
        return "🎬";
      case "audio":
        return "🎵";
      case "document":
        return "📄";
      default:
        return "📦";
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "N/A";
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="space-y-4">
        {/* Search and View Mode */}
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search assets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="flex gap-4 flex-wrap">
          <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="image">Images</SelectItem>
              <SelectItem value="video">Videos</SelectItem>
              <SelectItem value="audio">Audio</SelectItem>
              <SelectItem value="document">Documents</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="name">Name (A-Z)</SelectItem>
              <SelectItem value="size">Size (Large)</SelectItem>
            </SelectContent>
          </Select>

          {selectedAssets.size > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteSelected}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete {selectedAssets.size}
            </Button>
          )}
        </div>
      </div>

      {/* Asset Count and Select All */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredAssets.length} asset{filteredAssets.length !== 1 ? "s" : ""} found
        </p>
        {filteredAssets.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSelectAll}
          >
            {selectedAssets.size === filteredAssets.length ? "Deselect All" : "Select All"}
          </Button>
        )}
      </div>

      {/* Gallery View */}
      {filteredAssets.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No assets found</p>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAssets.map((asset: any) => (
            <div
              key={asset.id}
              className="relative group cursor-pointer"
              onClick={() => handleSelectAsset(asset.id)}
            >
              <div className="relative aspect-square bg-muted rounded-lg overflow-hidden border border-border hover:border-primary transition-colors">
                {/* Thumbnail */}
                {asset.type === "image" ? (
                  <img
                    src={asset.storage_url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                    <span className="text-4xl">{getAssetIcon(asset.type)}</span>
                  </div>
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewAsset(asset);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(asset.storage_url, "_blank");
                    }}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteAsset(asset.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Selection Checkbox */}
                <div className="absolute top-2 left-2 z-10">
                  <Checkbox
                    checked={selectedAssets.has(asset.id)}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => handleSelectAsset(asset.id)}
                  />
                </div>

                {/* Type Badge */}
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary" className="text-xs">
                    {asset.type}
                  </Badge>
                </div>
              </div>
              <p className="text-xs font-medium mt-2 truncate">{asset.name}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAssets.map((asset: any) => (
            <Card
              key={asset.id}
              className="p-4 flex items-center gap-4 hover:bg-accent cursor-pointer"
              onClick={() => handleSelectAsset(asset.id)}
            >
              <Checkbox
                checked={selectedAssets.has(asset.id)}
                onClick={(e) => e.stopPropagation()}
                onChange={() => handleSelectAsset(asset.id)}
              />
              <span className="text-2xl">{getAssetIcon(asset.type)}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{asset.name}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(asset.created_at).toLocaleDateString()} • {formatFileSize(asset.file_size)}
                </p>
              </div>
              <Badge variant="outline">{asset.type}</Badge>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewAsset(asset);
                  }}
                >
                  <Eye className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(asset.storage_url, "_blank");
                  }}
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteAsset(asset.id);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <AssetPreviewModal
          asset={previewAsset}
          onClose={() => setPreviewAsset(null)}
        />
      )}
    </div>
  );
}
