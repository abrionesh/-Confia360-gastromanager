import React, { useRef, useState, useEffect, useCallback } from 'react';
import { DocumentAttachment } from '../types/schema';
import {
  Camera,
  Image as ImageIcon,
  FileText,
  ScanLine,
  X,
  Check,
  RotateCcw,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

interface DocumentAttachmentsControlProps {
  attachments: DocumentAttachment[];
  onAddAttachment: (attachment: DocumentAttachment) => void;
  onRemoveAttachment?: (attachmentId: string) => void;
  compact?: boolean;
}

function compressImageDataUrl(
  sourceDataUrl: string,
  maxWidth = 1280,
  scannerMode = false
): Promise<{ dataUrl: string; sizeBytes: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);

      if (scannerMode) {
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const contrast = 1.45;
        for (let i = 0; i < data.length; i += 4) {
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          let v = (lum - 128) * contrast + 138;
          v = Math.max(0, Math.min(255, v));
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
        }
        ctx.putImageData(imageData, 0, 0);
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const base64Length = dataUrl.split(',')[1]?.length || 0;
      const sizeBytes = Math.round((base64Length * 3) / 4);
      resolve({ dataUrl, sizeBytes });
    };
    img.onerror = () => reject(new Error('Error loading image'));
    img.src = sourceDataUrl;
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const DocumentAttachmentsControl: React.FC<DocumentAttachmentsControlProps> = ({
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  compact = false,
}) => {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const docsInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [scannerEnhance, setScannerEnhance] = useState(true);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<DocumentAttachment | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCameraStream = useCallback(
    async (mode: 'environment' | 'user') => {
      stopCameraStream();
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Tu navegador no permite acceso directo a la cámara aquí. Usa el botón de cámara nativa del dispositivo.'
        );
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        setCameraError(
          'No se pudo acceder a la cámara (permiso denegado o sin cámara detectada). Puedes usar la cámara nativa del dispositivo o adjuntar desde galería.'
        );
      }
    },
    [stopCameraStream]
  );

  useEffect(() => {
    if (scannerOpen && !capturedPreview) {
      startCameraStream(facingMode);
    } else if (!scannerOpen) {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
  }, [scannerOpen, facingMode, capturedPreview, startCameraStream, stopCameraStream]);

  const handleFilesSelected = async (
    files: FileList | null,
    source: DocumentAttachment['source'],
    applyScanFilter = false
  ) => {
    if (!files || files.length === 0) return;
    setUploadError(null);

    for (const file of Array.from(files)) {
      if (file.size > 4 * 1024 * 1024 && !file.type.startsWith('image/')) {
        setUploadError(`El archivo "${file.name}" supera el límite de 4 MB.`);
        continue;
      }

      const rawDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
        reader.readAsDataURL(file);
      });

      if (file.type.startsWith('image/')) {
        const compressed = await compressImageDataUrl(rawDataUrl, 1280, applyScanFilter);
        onAddAttachment({
          id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          mime_type: 'image/jpeg',
          size_bytes: compressed.sizeBytes,
          data_url: compressed.dataUrl,
          source,
          added_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
        });
      } else {
        onAddAttachment({
          id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          mime_type: file.type || 'application/octet-stream',
          size_bytes: file.size,
          data_url: rawDataUrl,
          source,
          added_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
        });
      }
    }
  };

  const handleCaptureFrame = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const raw = canvas.toDataURL('image/jpeg', 0.9);
    const processed = await compressImageDataUrl(raw, 1280, scannerEnhance);
    setCapturedPreview(processed.dataUrl);
    stopCameraStream();
  };

  const handleConfirmCapture = () => {
    if (!capturedPreview) return;
    const base64Length = capturedPreview.split(',')[1]?.length || 0;
    const sizeBytes = Math.round((base64Length * 3) / 4);
    const timestampTag = new Date().toISOString().replace(/[:T]/g, '-').substring(0, 16);

    onAddAttachment({
      id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: `Escaneo_${timestampTag}.jpg`,
      mime_type: 'image/jpeg',
      size_bytes: sizeBytes,
      data_url: capturedPreview,
      source: 'camera_scanner',
      added_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
    });

    setCapturedPreview(null);
    setScannerOpen(false);
  };

  return (
    <div className="space-y-3">
      {/* Inputs ocultos */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFilesSelected(e.target.files, 'gallery', false);
          e.target.value = '';
        }}
      />
      <input
        ref={docsInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFilesSelected(e.target.files, 'document_file', false);
          e.target.value = '';
        }}
      />
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          handleFilesSelected(e.target.files, 'camera_scanner', scannerEnhance);
          e.target.value = '';
        }}
      />

      {/* Botonera de captura y adjuntos */}
      <div className={`grid ${compact ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3'} gap-2`}>
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
        >
          <ImageIcon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <span className="truncate">Galería</span>
        </button>

        <button
          type="button"
          onClick={() => docsInputRef.current?.click()}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <span className="truncate">Documentos</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCapturedPreview(null);
            setScannerOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg text-xs font-semibold text-amber-900 transition-colors cursor-pointer"
        >
          <ScanLine className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span className="truncate">Cámara / Escáner</span>
        </button>
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Lista de archivos adjuntos */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att) => {
            const isImage = att.mime_type.startsWith('image/');
            return (
              <div
                key={att.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isImage ? (
                    <img
                      src={att.data_url}
                      alt={att.name}
                      className="w-10 h-10 rounded object-cover border border-slate-300 shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-slate-500" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{att.name}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <span>{formatFileSize(att.size_bytes)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {att.source === 'camera_scanner'
                          ? 'Escaneado'
                          : att.source === 'gallery'
                          ? 'Galería'
                          : 'Documento'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewAttachment(att)}
                    title="Ver adjunto"
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-md cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={att.data_url}
                    download={att.name}
                    title="Descargar adjunto"
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                  {onRemoveAttachment && (
                    <button
                      type="button"
                      onClick={() => onRemoveAttachment(att.id)}
                      title="Quitar adjunto"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Cámara / Escáner en Vivo */}
      {scannerOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl border border-slate-700 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScanLine className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold">Escáner de Documentos & Cámara</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setCapturedPreview(null);
                  setScannerOpen(false);
                }}
                aria-label="Cerrar escáner"
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Visor o Previsualización */}
            <div className="relative bg-black aspect-[3/4] sm:aspect-[4/3] w-full flex items-center justify-center overflow-hidden">
              {capturedPreview ? (
                <img
                  src={capturedPreview}
                  alt="Documento escaneado"
                  className="w-full h-full object-contain"
                />
              ) : cameraError ? (
                <div className="p-6 text-center space-y-4 max-w-sm">
                  <Camera className="w-10 h-10 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => nativeCameraInputRef.current?.click()}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Abrir Cámara del Dispositivo</span>
                  </button>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${scannerEnhance ? 'grayscale contrast-125' : ''}`}
                  />
                  {/* Marco guía de documento */}
                  <div className="pointer-events-none absolute inset-6 border-2 border-dashed border-amber-400/70 rounded-xl flex items-end justify-center pb-3">
                    <span className="bg-slate-950/75 text-amber-200 text-[11px] px-2.5 py-1 rounded">
                      Encuadra la factura, albarán o ticket dentro del marco
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Controles del Escáner */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
              {!capturedPreview ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={scannerEnhance}
                        onChange={(e) => setScannerEnhance(e.target.checked)}
                        className="rounded"
                      />
                      <span>Modo Escáner B/N (alto contraste para texto)</span>
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
                      }
                      className="flex items-center gap-1 text-slate-300 hover:text-white px-2 py-1 rounded hover:bg-slate-800 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Girar cámara</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {!cameraError && (
                      <button
                        type="button"
                        onClick={handleCaptureFrame}
                        className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Capturar Documento</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => nativeCameraInputRef.current?.click()}
                      className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Cámara Nativa
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCapturedPreview(null)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Repetir Captura</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCapture}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Usar Escaneo</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Previsualización de Adjunto */}
      {previewAttachment && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewAttachment(null)}
        >
          <div
            className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 truncate">
                {previewAttachment.name}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={previewAttachment.data_url}
                  download={previewAttachment.name}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewAttachment(null)}
                  className="p-1 text-slate-400 hover:text-slate-800 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              {previewAttachment.mime_type.startsWith('image/') ? (
                <img
                  src={previewAttachment.data_url}
                  alt={previewAttachment.name}
                  className="max-w-full max-h-[75vh] object-contain rounded shadow-sm bg-white"
                />
              ) : previewAttachment.mime_type === 'application/pdf' ? (
                <iframe
                  src={previewAttachment.data_url}
                  title={previewAttachment.name}
                  className="w-full h-[70vh] rounded border border-slate-200 bg-white"
                />
              ) : (
                <div className="text-center py-12 space-y-3 text-xs text-slate-600">
                  <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                  <p>Vista previa directa no disponible para este formato ({previewAttachment.mime_type}).</p>
                  <a
                    href={previewAttachment.data_url}
                    download={previewAttachment.name}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Archivo</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
