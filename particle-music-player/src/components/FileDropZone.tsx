import { useRef, useState } from "react";
import { Upload, Music, Video } from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { cn } from "@/lib/utils";

interface FileDropZoneProps {
  type: "audio" | "video";
}

export default function FileDropZone({ type }: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const setAudio = usePlayerStore((s) => s.setAudio);
  const setVideo = usePlayerStore((s) => s.setVideo);
  const audioName = usePlayerStore((s) => s.audioName);
  const videoName = usePlayerStore((s) => s.videoName);

  const accept = type === "audio" ? "audio/*" : "video/*";
  const Icon = type === "audio" ? Music : Video;
  const label = type === "audio" ? "音频文件" : "视频文件";
  const current = type === "audio" ? audioName : videoName;

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    if (type === "audio") {
      setAudio(url, file.name);
    } else {
      setVideo(url, file.name);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
      className={cn(
        "group relative cursor-pointer rounded-lg border border-white/10 px-3 py-3 transition-all",
        "hover:border-neon-cyan/50 hover:bg-white/5",
        dragOver && "border-neon-cyan bg-neon-cyan/10"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <div className="flex items-center gap-2.5">
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md border transition-all",
            "border-white/10 bg-white/5 text-neon-cyan",
            "group-hover:border-neon-cyan/50 group-hover:shadow-glow"
          )}
        >
          <Icon size={15} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-widest text-white/40">
            {label}
          </div>
          <div className="truncate text-xs text-white/80">
            {current || "点击或拖入文件"}
          </div>
        </div>
        <Upload
          size={14}
          className="text-white/30 transition-colors group-hover:text-neon-cyan"
        />
      </div>
    </div>
  );
}
