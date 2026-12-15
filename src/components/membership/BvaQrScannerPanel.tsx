import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Flashlight,
  ImageUp,
  Loader2,
  RefreshCw,
  ScanLine,
  WifiOff
} from 'lucide-react';
import { Lang } from '../../data/dossier/types';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { getOfflineSectionCopy } from '../../utils/pwaRules';
import {
  extractMembershipCodeFromQrPayload,
  scanQrFromDrawableSource,
  scanQrFromImageFile
} from '../../utils/membershipQrScanner';

export type QrCameraState = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable';

export interface BvaQrScannerHandle {
  openCamera: () => Promise<void>;
  stopCamera: () => void;
  openPhotoUpload: () => void;
}

interface BvaQrScannerPanelProps {
  currentLang: Lang;
  isOnline?: boolean;
  prefersReducedMotion?: boolean;
  onCodeDetected: (membershipCode: string) => void;
  onFocusManualEntry?: () => void;
  onCameraStateChange?: (state: QrCameraState) => void;
  lookupStatus?: 'idle' | 'finding' | 'found' | 'not-found' | 'error';
}

interface ScanFeedback {
  type: 'idle' | 'ready' | 'scanning' | 'detected' | 'error';
  title: string;
  detail: string;
  detectedCode?: string;
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export const BvaQrScannerPanel = forwardRef<BvaQrScannerHandle, BvaQrScannerPanelProps>(
  (
    {
      currentLang,
      isOnline: isOnlineProp,
      prefersReducedMotion = false,
      onCodeDetected,
      onCameraStateChange,
      lookupStatus = 'idle'
    },
    ref
  ) => {
  const hookOnline = useOnlineStatus();
  const isOnline = isOnlineProp ?? hookOnline;
  const offlineCopy = getOfflineSectionCopy(currentLang);
  const [cameraState, setCameraState] = useState<QrCameraState>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchSupported, setTorchSupported] = useState<boolean>(false);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string>('');
  const [feedback, setFeedback] = useState<ScanFeedback>({
    type: 'idle',
    title: '',
    detail: ''
  });

  // Clear temporary "QR Recognized — Opening..." banner once the server lookup finishes
  // so it never conflicts with "Membership Not Found" or "Service Unavailable".
  useEffect(() => {
    if (
      (lookupStatus === 'not-found' || lookupStatus === 'error' || lookupStatus === 'found') &&
      feedback.type === 'detected'
    ) {
      setFeedback({ type: 'idle', title: '', detail: '' });
    }
  }, [lookupStatus, feedback.type]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const isScanningFrameRef = useRef<boolean>(false);
  const detectorRef = useRef<BarcodeDetectorLike | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const tr = useCallback(
    (en: string, mr: string, hi: string) =>
      currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en,
    [currentLang]
  );

  const stopCameraStream = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    isScanningFrameRef.current = false;
    setTorchSupported(false);
    setTorchOn(false);
    setCameraState((prev) => (prev === 'active' || prev === 'requesting' ? 'idle' : prev));
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Stop live camera cleanly if connectivity drops
  useEffect(() => {
    if (!isOnline) {
      stopCameraStream();
    }
  }, [isOnline, stopCameraStream]);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  useEffect(() => {
    onCameraStateChange?.(cameraState);
  }, [cameraState, onCameraStateChange]);

  const handleValidCodeFound = useCallback(
    (code: string) => {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(80);
        } catch {
          // Ignore unsupported vibrate
        }
      }
      stopCameraStream();
      setFeedback({
        type: 'detected',
        detectedCode: code,
        title: tr('QR Recognized', 'QR कोड ओळखला गेला', 'QR कोड पहचाना गया'),
        detail: tr(
          `Opening saved membership record ${code}…`,
          `जतन सदस्यत्व नोंद ${code} उघडत आहे…`,
          `सहेजा गया सदस्य अभिलेख ${code} खोला जा रहा है…`
        )
      });
      onCodeDetected(code);
    },
    [onCodeDetected, stopCameraStream, tr]
  );

  const reportPayloadRejection = useCallback(
    (reason: 'no-qr-found' | 'not-bva-card' | 'invalid-code' | 'decode-error') => {
      if (reason === 'not-bva-card' || reason === 'invalid-code') {
        setFeedback({
          type: 'error',
          title: tr('Unrecognized QR', 'अज्ञात QR कोड', 'अमान्य QR कोड'),
          detail: tr(
            'This QR code does not belong to a BJP Vasai-Virar local membership card.',
            'हा QR कोड भाजप वसई-विरार स्थानिक सदस्य ओळखपत्राचा नाही.',
            'यह QR कोड भाजपा वसई-विरार स्थानीय सदस्य पहचान पत्र का नहीं है।'
          )
        });
        return;
      }
      setFeedback({
        type: 'error',
        title: tr('Unable to Read QR', 'QR वाचता आला नाही', 'QR पढ़ा नहीं जा सका'),
        detail: tr(
          'No clear QR code was detected. Upload or point at the Front side of the BJP Vasai-Virar card where the white QR square is printed.',
          'स्पष्ट QR कोड आढळला नाही. कृपया भाजप वसई-विरार ओळखपत्राची समोरील बाजू (जिथे पांढरा QR चौकोन आहे) स्कॅन किंवा अपलोड करा.',
          'कोई स्पष्ट QR कोड नहीं मिला। कृपया भाजपा वसई-विरार कार्ड के सामने वाले हिस्से (जहाँ सफ़ेद QR बॉक्स है) को स्कैन या अपलोड करें।'
        )
      });
    },
    [tr]
  );

  const runCameraScanTick = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || isScanningFrameRef.current) {
      return;
    }
    isScanningFrameRef.current = true;
    try {
      if (detectorRef.current) {
        try {
          const hits = await detectorRef.current.detect(video);
          for (const hit of hits) {
            if (!hit.rawValue) continue;
            const parsed = extractMembershipCodeFromQrPayload(hit.rawValue);
            if (parsed.ok) {
              handleValidCodeFound(parsed.membershipCode);
              return;
            }
            if (parsed.reason === 'not-bva-card' || parsed.reason === 'invalid-code') {
              reportPayloadRejection(parsed.reason);
              return;
            }
          }
        } catch {
          // Fall through cleanly to jsQR multi-pass frame decoder
        }
      }

      const result = scanQrFromDrawableSource(video, video.videoWidth, video.videoHeight, {
        fastCameraMode: true
      });
      if (result.ok) {
        handleValidCodeFound(result.membershipCode);
      } else if (result.reason === 'not-bva-card' || result.reason === 'invalid-code') {
        reportPayloadRejection(result.reason);
      }
    } finally {
      isScanningFrameRef.current = false;
    }
  }, [handleValidCodeFound, reportPayloadRejection]);

  const startCamera = useCallback(
    async (requestedFacing: 'environment' | 'user' = facingMode) => {
      stopCameraStream();
      setFeedback({ type: 'idle', title: '', detail: '' });

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraState('unavailable');
        setFeedback({
          type: 'error',
          title: tr('Camera Access Required', 'कॅमेरा परवानगी आवश्यक', 'कैमरा अनुमति आवश्यक'),
          detail: tr(
            'Live camera access is unavailable in this browser. Choose "Scan from Photo or Screenshot" to upload the Front Card PNG.',
            'या ब्राउझरमध्ये थेट कॅमेरा उपलब्ध नाही. समोरील बाजूचे कार्ड PNG अपलोड करण्यासाठी "फोटो किंवा स्क्रीनशॉटमधून स्कॅन करा" निवडा.',
            'इस ब्राउज़र में लाइव कैमरा उपलब्ध नहीं है। सामने का कार्ड PNG अपलोड करने के लिए "फोटो या स्क्रीनशॉट से स्कैन करें" चुनें।'
          )
        });
        return;
      }

      setCameraState('requesting');

      try {
        if (!detectorRef.current && typeof window !== 'undefined' && window.BarcodeDetector) {
          try {
            detectorRef.current = new window.BarcodeDetector({ formats: ['qr_code'] });
          } catch {
            detectorRef.current = null;
          }
        }

        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: requestedFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 }
            },
            audio: false
          });
        } catch {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: requestedFacing },
              audio: false
            });
          } catch {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false
            });
          }
        }

        streamRef.current = stream;
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & {
            torch?: boolean;
          };
          setTorchSupported(Boolean(caps?.torch));
        }

        setCameraState('active');
        setFeedback({
          type: 'ready',
          title: tr('Camera Ready', 'कॅमेरा सज्ज आहे', 'कैमरा तैयार है'),
          detail: tr(
            'Scanning Membership QR… Point at the white QR square on the front of the card.',
            'सदस्यत्व QR स्कॅन होत आहे… ओळखपत्राच्या समोरील बाजूचा पांढरा QR चौकोन फ्रेममध्ये धरा.',
            'सदस्यता QR स्कैन हो रहा है… कार्ड के सामने वाले हिस्से का सफ़ेद QR बॉक्स फ्रेम में रखें।'
          )
        });
      } catch (err) {
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setCameraState('denied');
          setFeedback({
            type: 'error',
            title: tr('Camera Access Required', 'कॅमेरा परवानगी आवश्यक', 'कैमरा अनुमति आवश्यक'),
            detail: tr(
              'Camera permission was denied. Allow camera access in your browser, or use "Scan from Photo or Screenshot".',
              'कॅमेरा परवानगी नाकारली गेली. ब्राउझरमध्ये कॅमेरा परवानगी द्या किंवा "फोटो किंवा स्क्रीनशॉटमधून स्कॅन करा" वापरा.',
              'कैमरा अनुमति अस्वीकृत हुई। ब्राउज़र में कैमरा अनुमति दें या "फोटो या स्क्रीनशॉट से स्कैन करें" उपयोग करें।'
            )
          });
        } else {
          setCameraState('unavailable');
          setFeedback({
            type: 'error',
            title: tr('Camera Access Required', 'कॅमेरा परवानगी आवश्यक', 'कैमरा अनुमति आवश्यक'),
            detail: tr(
              'No live camera was detected on this device. Use "Scan from Photo / Screenshot" to scan your downloaded Front Card PNG.',
              'या डिव्हाइसवर थेट कॅमेरा आढळला नाही. तुमचे डाउनलोड केलेले समोरील कार्ड PNG स्कॅन करण्यासाठी "फोटो / स्क्रीनशॉटमधून स्कॅन करा" निवडा.',
              'इस डिवाइस पर लाइव कैमरा नहीं मिला। अपना डाउनलोड किया गया सामने का कार्ड PNG स्कैन करने के लिए "फोटो / स्क्रीनशॉट से स्कैन करें" चुनें।'
            )
          });
        }
      }
    },
    [facingMode, stopCameraStream, tr]
  );

  // Reliably attach MediaStream to the mounted <video> element and start scanning once active.
  // Avoids React 19 concurrent race conditions where requestAnimationFrame can run before <video> commits.
  useEffect(() => {
    if (cameraState !== 'active') return;
    const videoEl = videoRef.current;
    const stream = streamRef.current;
    if (!videoEl || !stream) return;

    let cancelled = false;
    if (videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
    }
    void videoEl.play().catch(() => {
      // Autoplay handled via muted + playsInline attributes
    });

    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
    }
    scanTimerRef.current = window.setInterval(() => {
      if (!cancelled) {
        void runCameraScanTick();
      }
    }, 160);

    return () => {
      cancelled = true;
      if (scanTimerRef.current !== null) {
        window.clearInterval(scanTimerRef.current);
        scanTimerRef.current = null;
      }
    };
  }, [cameraState, runCameraScanTick]);

  useImperativeHandle(
    ref,
    () => ({
      openCamera: async () => {
        if (!isOnline) return;
        await startCamera(facingMode);
      },
      stopCamera: () => {
        stopCameraStream();
      },
      openPhotoUpload: () => {
        stopCameraStream();
        imageInputRef.current?.click();
      }
    }),
    [facingMode, isOnline, startCamera, stopCameraStream]
  );

  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet]
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    if (cameraState === 'active') {
      void startCamera(nextFacing);
    }
  };

  const processUploadedQrImage = async (file: File) => {
    stopCameraStream();
    setFeedback({
      type: 'scanning',
      title: tr('Scanning Membership QR…', 'सदस्यत्व QR स्कॅन होत आहे…', 'सदस्यता QR स्कैन हो रहा है…'),
      detail: tr(
        'Reading QR code locally on your device without uploading the photo.',
        'फोटो अपलोड न करता तुमच्या डिव्हाइसवरच QR कोड वाचला जात आहे.',
        'फोटो अपलोड किए बिना आपके डिवाइस पर ही QR कोड पढ़ा जा रहा है।'
      )
    });

    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    const preview = URL.createObjectURL(file);
    setUploadedPreviewUrl(preview);

    const result = await scanQrFromImageFile(file);
    if (result.ok) {
      handleValidCodeFound(result.membershipCode);
    } else {
      reportPayloadRejection(result.reason);
    }
  };

  const handleImageInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processUploadedQrImage(file);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processUploadedQrImage(file);
    }
  };

  return (
    <div
      data-testid="bva-qr-scanner-panel"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => void handleDrop(e)}
      className={`rounded-2xl border transition-colors p-3.5 sm:p-5 space-y-3.5 ${
        isDragging
          ? 'border-[#FF6B00] bg-[#FF6B00]/5'
          : 'border-[#FF6B00]/25 bg-[#FAF9F5]'
      }`}
    >
      {/* Always-mounted 1-tap photo/screenshot file input */}
      <input
        ref={imageInputRef}
        id="bva-qr-image-upload"
        data-testid="qr-image-file-input"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => void handleImageInputChange(e)}
        className="sr-only"
      />

      {!isOnline ? (
        <div
          role="status"
          data-testid="scanner-offline-notice"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 flex items-start gap-3 text-amber-950"
        >
          <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-extrabold font-marathi">{offlineCopy.scanningTitle}</p>
            <p className="text-xs text-amber-900 leading-relaxed font-marathi">
              {offlineCopy.scanningSubtitle}
            </p>
          </div>
        </div>
      ) : cameraState === 'active' ? (
        <div className="space-y-3" data-testid="qr-camera-active-view">
          <div className="relative w-full max-w-[440px] mx-auto aspect-[4/3] rounded-2xl overflow-hidden bg-[#111827] border-2 border-[#FF6B00] shadow-lg">
            <video
              ref={videoRef}
              data-testid="qr-camera-video"
              muted
              playsInline
              autoPlay
              className="w-full h-full object-cover"
            />

            {/* Live indicator */}
            <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111827]/80 text-white text-[10px] font-extrabold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{tr('Camera Live', 'कॅमेरा सुरू', 'कैमरा चालू')}</span>
            </div>

            {/* Vignette + Gold Corner Reticle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#111827]/20"
            >
              <div className="relative w-48 h-48 sm:w-56 sm:h-56">
                <span className="absolute top-0 left-0 w-8 h-8 border-t-[3.5px] border-l-[3.5px] border-[#F4D391] rounded-tl-xl" />
                <span className="absolute top-0 right-0 w-8 h-8 border-t-[3.5px] border-r-[3.5px] border-[#F4D391] rounded-tr-xl" />
                <span className="absolute bottom-0 left-0 w-8 h-8 border-b-[3.5px] border-l-[3.5px] border-[#F4D391] rounded-bl-xl" />
                <span className="absolute bottom-0 right-0 w-8 h-8 border-b-[3.5px] border-r-[3.5px] border-[#F4D391] rounded-br-xl" />
                {!prefersReducedMotion && (
                  <div className="bva-qr-scanline absolute left-2.5 right-2.5 h-0.5 bg-[#F4D391]/95 shadow-[0_0_12px_rgba(244,211,145,0.9)]" />
                )}
              </div>
            </div>

            <div className="absolute bottom-2.5 inset-x-3 text-center">
              <span className="inline-block px-3 py-1 rounded-lg bg-[#111827]/85 text-white text-[11px] font-semibold">
                {tr(
                  'Point at the white QR square on the front of the card',
                  'ओळखपत्राच्या समोरील पांढऱ्या QR चौकोनावर कॅमेरा धरा',
                  'कार्ड के सामने सफ़ेद QR बॉक्स पर कैमरा रखें'
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              data-testid="qr-stop-camera-btn"
              onClick={stopCameraStream}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <CameraOff className="w-4 h-4" />
              <span>{tr('Stop Camera', 'कॅमेरा बंद करा', 'कैमरा बंद करें')}</span>
            </button>

            <button
              type="button"
              onClick={handleSwitchCamera}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-[#111827] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{tr('Switch Camera', 'कॅमेरा बदला', 'कैमरा बदलें')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                imageInputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-white border border-[#FF6B00]/35 hover:bg-orange-50 text-[#111827] text-xs font-bold cursor-pointer"
            >
              <ImageUp className="w-3.5 h-3.5 text-[#B44300]" />
              <span>{tr('Upload Photo', 'फोटो अपलोड', 'फोटो अपलोड')}</span>
            </button>

            {torchSupported && (
              <button
                type="button"
                onClick={() => void handleToggleTorch()}
                aria-pressed={torchOn}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
                  torchOn
                    ? 'bg-[#F4D391] border-amber-400 text-[#111827]'
                    : 'bg-white border-slate-300 hover:bg-slate-50 text-[#111827]'
                }`}
              >
                <Flashlight className="w-3.5 h-3.5" />
                <span>{tr('Flashlight', 'फ्लॅशलाइट', 'फ़्लैशलाइट')}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Streamlined 1-Tap Mobile-First Scan Triggers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="qr-start-camera-btn"
              disabled={cameraState === 'requesting'}
              onClick={() => void startCamera(facingMode)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[50px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] disabled:opacity-60 text-white text-sm font-bold font-marathi transition-colors cursor-pointer shadow-xs"
            >
              {cameraState === 'requesting' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Camera className="w-4 h-4 text-[#F4D391] shrink-0" />
              )}
              <span>
                {cameraState === 'requesting'
                  ? tr('Opening Camera…', 'कॅमेरा सुरू होत आहे…', 'कैमरा खुल रहा है…')
                  : tr(
                      'Open Camera to Scan',
                      'स्कॅन करण्यासाठी कॅमेरा सुरू करा',
                      'स्कैन करने के लिए कैमरा खोलें'
                    )}
              </span>
            </button>

            <button
              type="button"
              data-testid="qr-upload-image-btn"
              onClick={() => {
                stopCameraStream();
                imageInputRef.current?.click();
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[50px] rounded-xl border border-[#FF6B00]/35 bg-white hover:bg-orange-50 text-[#111827] text-sm font-bold font-marathi transition-colors cursor-pointer"
            >
              <ImageUp className="w-4 h-4 text-[#B44300] shrink-0" />
              <span>
                {tr(
                  'Scan from Photo / Screenshot',
                  'फोटो / स्क्रीनशॉटमधून स्कॅन करा',
                  'फोटो / स्क्रीनशॉट से स्कैन करें'
                )}
              </span>
            </button>
          </div>

          {uploadedPreviewUrl && (
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white border border-slate-200">
              <img
                src={uploadedPreviewUrl}
                alt={tr(
                  'Scanned card preview',
                  'स्कॅन केलेल्या ओळखपत्राचा नमुना',
                  'स्कैन किए गए कार्ड का पूर्वावलोकन'
                )}
                className="w-14 h-9 rounded-md object-cover border border-slate-200 shrink-0"
              />
              <span className="text-xs text-slate-600 truncate flex-1">
                {tr(
                  'Card image loaded — tap Photo / Screenshot to try another image.',
                  'ओळखपत्राचा फोटो निवडला — दुसरा फोटो निवडण्यासाठी वर टॅप करा.',
                  'कार्ड छवि लोड हुई — दूसरी छवि के लिए ऊपर टैप करें।'
                )}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Polite Scanner Status Feedback (only shown for active scanning/errors, cleared once lookup completes) */}
      {feedback.type !== 'idle' && (
        <div
          role="status"
          aria-live="polite"
          data-testid="qr-scanner-status"
          data-scan-state={feedback.type}
          className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm flex items-start gap-2.5 ${
            feedback.type === 'detected'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : feedback.type === 'scanning' || feedback.type === 'ready'
              ? 'bg-orange-50 border border-orange-200 text-[#B44300]'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'detected' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
          ) : feedback.type === 'scanning' ? (
            <Loader2 className="w-4 h-4 shrink-0 mt-0.5 animate-spin" />
          ) : feedback.type === 'ready' ? (
            <ScanLine className="w-4 h-4 shrink-0 mt-0.5 text-[#B44300]" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
          )}
          <div className="space-y-0.5">
            <p className="font-extrabold">{feedback.title}</p>
            {feedback.detail && <p className="text-xs opacity-90">{feedback.detail}</p>}
          </div>
        </div>
      )}
    </div>
  );
  }
);

BvaQrScannerPanel.displayName = 'BvaQrScannerPanel';
