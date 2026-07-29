"use client";

import { useState, useCallback } from "react";
import { convertFile } from "./ffmpegHelper";
import { getAvailableFormats, getDefaultFormat } from "./formats";

export default function Home() {
  const [files, setFiles] = useState<any[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isBatchConverting, setIsBatchConverting] = useState(false);

  const handleDrag = useCallback((e: any) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragEnter = useCallback((e: any) => {
    handleDrag(e);
    setIsDragging(true);
  }, [handleDrag]);

  const handleDragLeave = useCallback((e: any) => {
    handleDrag(e);
    setIsDragging(false);
  }, [handleDrag]);

  const addFilesToList = (rawFiles: any) => {
    const newItems = Array.from(rawFiles).map((file: any) => ({
      file,
      targetFormat: getDefaultFormat(file),
      status: "idle",
      progress: 0,
      resultUrl: null,
      resultName: null,
    }));
    setFiles((prev) => [...prev, ...newItems]);
  };

  const handleDrop = useCallback((e: any) => {
    handleDrag(e);
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFilesToList(e.dataTransfer.files);
    }
  }, [handleDrag]);

  const handleFileInput = (e: any) => {
    if (e.target.files && e.target.files.length > 0) {
      addFilesToList(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    setFiles([]);
  };

  const updateFileAt = (index: number, updates: any) => {
    setFiles((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...updates } : item))
    );
  };

  const handleFormatChange = (index: number, format: string) => {
    updateFileAt(index, { targetFormat: format });
  };

  const handleConvert = async (index: number) => {
    const item = files[index];
    if (!item || item.status === "converting") return;

    updateFileAt(index, { status: "converting", progress: 0 });

    try {
      const result = await convertFile(item.file, item.targetFormat, (progress: number) => {
        updateFileAt(index, { progress: Math.round(progress * 100) });
      });
      updateFileAt(index, {
        status: "done",
        resultUrl: result.url,
        resultName: result.name,
        progress: 100,
      });
    } catch (err) {
      console.error(err);
      updateFileAt(index, { status: "error" });
    }
  };

  const handleConvertAll = async () => {
    setIsBatchConverting(true);
    for (let i = 0; i < files.length; i++) {
      if (files[i].status !== "done") {
        await handleConvert(i);
      }
    }
    setIsBatchConverting(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-16">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
          Omnia <span className="text-blue-600">Converter</span>
        </h1>
        <p className="text-gray-500 max-w-md mx-auto">
          Converti i tuoi file video, audio e immagini in locale direttamente nel browser.
        </p>
      </div>

      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDrag}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full max-w-2xl h-64 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all duration-200 cursor-pointer shadow-sm
          ${isDragging ? "border-blue-500 bg-blue-50 scale-[1.01]" : "border-gray-300 bg-white hover:border-gray-400"}`}
      >
        <div className="w-12 h-12 mb-3 text-gray-400 flex items-center justify-center rounded-full bg-gray-100">
          📁
        </div>
        <p className="text-gray-700 font-medium mb-1">
          {isDragging ? "Rilascia i file qui" : "Trascina qui i tuoi file"}
        </p>
        <label className="mt-4 px-5 py-2.5 bg-blue-600 text-white font-medium text-sm rounded-xl cursor-pointer hover:bg-blue-700 transition-colors shadow-sm">
          Sfoglia file
          <input
            type="file"
            multiple
            onChange={handleFileInput}
            className="hidden"
          />
        </label>
      </div>

      {files.length > 0 && (
        <div className="w-full max-w-2xl mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">
              File in coda ({files.length})
            </h2>
            <div className="flex gap-2">
              <button
                onClick={clearAllFiles}
                disabled={isBatchConverting}
                className="text-xs text-gray-500 hover:text-red-500 px-2 py-1 rounded transition-colors"
              >
                Svuota
              </button>
              <button
                onClick={handleConvertAll}
                disabled={isBatchConverting || files.every((f) => f.status === "done")}
                className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
              >
                {isBatchConverting ? "Conversione in corso..." : "Converti tutti"}
              </button>
            </div>
          </div>

          <ul className="space-y-3">
            {files.map((item, index) => {
              const availableFormats = getAvailableFormats(item.file);

              return (
                <li
                  key={index}
                  className="flex flex-col bg-white rounded-xl p-4 border border-gray-200 shadow-sm gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col overflow-hidden pr-4">
                      <span className="text-sm font-semibold text-gray-800 truncate">
                        {item.file.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      disabled={item.status === "converting"}
                      className="text-gray-400 hover:text-red-500 text-xs transition-colors p-1"
                    >
                      ✕ Rimuovi
                    </button>
                  </div>

                  {item.status === "converting" && (
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      ></div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">Converti in:</span>
                      <select
                        value={item.targetFormat}
                        onChange={(e) => handleFormatChange(index, e.target.value)}
                        disabled={item.status === "converting" || item.status === "done"}
                        className="border border-gray-300 rounded-lg px-2.5 py-1 text-xs bg-gray-50 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {availableFormats.map((fmt: string) => (
                          <option key={fmt} value={fmt}>
                            .{fmt.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      {item.status === "idle" && (
                        <button
                          onClick={() => handleConvert(index)}
                          className="px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-medium hover:bg-gray-800 transition-colors"
                        >
                          Converti
                        </button>
                      )}

                      {item.status === "converting" && (
                        <span className="text-xs font-semibold text-blue-600 animate-pulse">
                          {item.progress}%
                        </span>
                      )}

                      {item.status === "done" && (
                        <a
                          href={item.resultUrl}
                          download={item.resultName}
                          className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors inline-flex items-center gap-1 shadow-sm"
                        >
                          ✓ Scarica
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}
