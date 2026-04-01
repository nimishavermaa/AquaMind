import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { badgeClasses } from "../lib/analysis";

export default function ImageUploadCard({ uploadState, onUpload }) {
  const inputRef = useRef(null);
  const [description, setDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) {
      return;
    }
    onUpload(file, description);
  };

  return (
    <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
      <div className="mb-3">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Ocean Image Input</p>
        <h3 className="mt-2 text-lg font-semibold text-white">Upload field imagery</h3>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Drag and drop an ocean image, then add a brief observation to help the AI
          infer pollution type and severity.
        </p>
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFile(event.dataTransfer.files?.[0]);
        }}
        className={`flex min-h-40 w-full flex-col items-center justify-center rounded-[24px] border border-dashed px-4 py-6 text-center transition ${
          isDragging
            ? "border-aqua-300/60 bg-aqua-300/10"
            : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />

        {uploadState.preview ? (
          <img
            src={uploadState.preview}
            alt="Ocean upload preview"
            className="mb-4 h-28 w-full rounded-2xl object-cover"
          />
        ) : (
          <div className="mb-4 rounded-full border border-aqua-300/20 bg-aqua-300/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-aqua-200">
            Drag and drop or browse
          </div>
        )}

        <p className="text-sm font-medium text-white">
          {uploadState.file ? uploadState.file.name : "Upload surface imagery"}
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Instant preview, local processing feedback, and AI-ready description
        </p>
      </motion.button>

      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        rows={4}
        placeholder="Describe visible plastics, discoloration, slicks, shoreline waste, or marine stress."
        className="mt-4 w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-aqua-300/50"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs leading-5 text-slate-500">
          Add a short observation, then process the upload for AI-assisted detection.
        </p>
        <button
          type="button"
          onClick={() => handleFile(uploadState.file)}
          disabled={!uploadState.file || uploadState.processing}
          className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white transition hover:scale-105 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Process image
        </button>
      </div>

      {uploadState.processing ? (
        <div className="mt-4 animate-pulse rounded-2xl border border-aqua-300/20 bg-aqua-300/10 px-4 py-3 text-sm text-cyan-100">
          Processing image and extracting pollution cues...
        </div>
      ) : null}

      {uploadState.detection ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
              Detected Pollution Type
            </p>
            <p className="mt-2 text-sm font-medium text-white">
              {uploadState.detection.pollution_type}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Severity</p>
            <div
              className={`mt-2 inline-flex rounded-full border px-3 py-1 text-sm font-medium ${badgeClasses(
                uploadState.detection.severity,
              )}`}
            >
              {uploadState.detection.severity}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              Fish visibility: {uploadState.detection.fish_visibility}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
