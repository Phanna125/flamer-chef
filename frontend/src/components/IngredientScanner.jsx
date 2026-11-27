import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  ImagePlus,
  LoaderCircle,
  Plus,
  Search,
  Trash2,
  Upload,
  VideoOff,
  X,
} from 'lucide-react';
import RecipeCard from './RecipeCard';
import { rankRecipesByQuery } from '../lib/searchRanking';
import {
  DEFAULT_CONFIDENCE_THRESHOLD,
  INGREDIENT_CLASSES,
  detectIngredientsFromElement,
  loadIngredientModel,
  summarizeDetectedIngredients,
} from '../lib/ingredientDetection';
import './IngredientScanner.css';

function formatConfidence(score) {
  return `${Math.round(score * 100)}%`;
}

function DetectionBoxesOverlay({ detections, stageSize }) {
  if (!stageSize || detections.length === 0) {
    return null;
  }

  const strokeW = Math.max(2.5, stageSize.width / 220);
  const fontSize = Math.max(13, Math.round(stageSize.width / 36));
  const labelHeight = fontSize * 1.55;

  return (
    <svg
      className="scan-overlay-svg"
      viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
      preserveAspectRatio="none"
      aria-label="Detected ingredient bounding boxes"
    >
      {detections.map((det, idx) => {
        const labelText = `${det.km} ${formatConfidence(det.confidence)}`;
        const labelWidth = Math.min(
          stageSize.width - det.box.x1,
          labelText.length * fontSize * 0.65 + fontSize,
        );
        const labelY = det.box.y1 > labelHeight + 4
          ? det.box.y1 - labelHeight
          : det.box.y1;

        return (
          <g key={`${det.key}-${idx}`}>
            <rect
              x={det.box.x1}
              y={det.box.y1}
              width={det.box.width}
              height={det.box.height}
              fill={`${det.color}22`}
              stroke={det.color}
              strokeWidth={strokeW}
              rx={strokeW * 1.5}
            />
            <rect
              x={det.box.x1}
              y={labelY}
              width={Math.max(labelWidth, 72)}
              height={labelHeight}
              fill={det.color}
              stroke="#000000"
              strokeWidth={Math.max(1.5, strokeW * 0.65)}
              rx={strokeW}
            />
            <text
              x={det.box.x1 + fontSize * 0.45}
              y={labelY + labelHeight * 0.72}
              fill="#000000"
              fontSize={fontSize}
              fontWeight="900"
              fontFamily="var(--cartoon-font), sans-serif"
            >
              {labelText}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function IngredientScanner({
  recipes,
  onCollapse,
  onDetectedQueryChange,
  initialAction = null,
  onInitialActionHandled,
}) {
  const navigate = useNavigate();

  const [mode, setMode] = useState('upload'); // upload | camera
  const [modelLoading, setModelLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [imageUrl, setImageUrl] = useState('');
  const [imageSize, setImageSize] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isDetecting, setIsDetecting] = useState(false);
  const [detections, setDetections] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState([]);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const fileInputRef = useRef(null);
  const imageRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const objectUrlRef = useRef('');

  // Preload ONNX model cleanly in the background once opened
  useEffect(() => {
    let active = true;
    setModelLoading(true);

    loadIngredientModel()
      .then(() => {
        if (active) {
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Failed to load Fridge Eye model.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setModelLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, [stopCamera]);

  const updateSelectedTerms = useCallback((updater) => {
    setSelectedTerms((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      onDetectedQueryChange?.(next.join(', '));
      return next;
    });
  }, [onDetectedQueryChange]);

  const runDetection = useCallback(async (sourceElement) => {
    setIsDetecting(true);
    setErrorMessage('');

    try {
      const result = await detectIngredientsFromElement(sourceElement, {
        confidenceThreshold: DEFAULT_CONFIDENCE_THRESHOLD,
      });

      setDetections(result.detections);
      const summarized = summarizeDetectedIngredients(
        result.detections,
        DEFAULT_CONFIDENCE_THRESHOLD,
      );
      const detectedKmTerms = summarized.map((item) => item.km);

      updateSelectedTerms((prev) => {
        const manualOnly = prev.filter(
          (term) => !INGREDIENT_CLASSES.some((cls) => cls.km === term),
        );
        return [...new Set([...detectedKmTerms, ...manualOnly])];
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not detect ingredients from this image.',
      );
    } finally {
      setIsDetecting(false);
    }
  }, [updateSelectedTerms]);

  const loadSelectedImageFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      setErrorMessage('Please choose a valid image file (JPG, PNG, WebP).');
      return;
    }

    stopCamera();
    setMode('upload');
    setErrorMessage('');
    setDetections([]);
    setImageSize(null);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    setImageUrl(nextUrl);
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError('');
    setErrorMessage('');
    setMode('camera');

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera is not supported in this browser. Please upload a photo instead.');
      return;
    }

    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch (error) {
      setCameraError(
        error instanceof Error
          ? `Camera permission failed: ${error.message}`
          : 'Could not access your camera.',
      );
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!initialAction) {
      return;
    }

    if (initialAction.type === 'file' && initialAction.file) {
      loadSelectedImageFile(initialAction.file);
    } else if (initialAction.type === 'camera') {
      startCamera();
    }

    onInitialActionHandled?.();
  }, [initialAction, loadSelectedImageFile, startCamera, onInitialActionHandled]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      loadSelectedImageFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      loadSelectedImageFile(file);
    }
  };

  const handleImageLoad = async (event) => {
    const img = event.currentTarget;
    setImageSize({
      width: img.naturalWidth,
      height: img.naturalHeight,
    });
    await runDetection(img);
  };

  const handleCaptureFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }

      stopCamera();
      setMode('upload');
      setDetections([]);
      setImageSize(null);

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }

      const nextUrl = URL.createObjectURL(blob);
      objectUrlRef.current = nextUrl;
      setImageUrl(nextUrl);
    }, 'image/jpeg', 0.92);
  };

  const handleClearScan = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
    setImageUrl('');
    setImageSize(null);
    setDetections([]);
    setErrorMessage('');
  };

  const detectedSummary = useMemo(
    () => summarizeDetectedIngredients(detections, DEFAULT_CONFIDENCE_THRESHOLD),
    [detections],
  );

  const toggleIngredientTerm = (term) => {
    updateSelectedTerms((prev) => (
      prev.includes(term)
        ? prev.filter((item) => item !== term)
        : [...prev, term]
    ));
  };

  const searchQuery = selectedTerms.join(', ');

  const matchedRecipes = useMemo(() => {
    if (selectedTerms.length === 0) {
      return [];
    }

    return rankRecipesByQuery(recipes, searchQuery).filter(
      (recipe) => recipe.matchPercentage > 0,
    );
  }, [recipes, searchQuery, selectedTerms.length]);

  const topMatchedRecipes = matchedRecipes.slice(0, 4);

  return (
    <div
      className="scanner-studio-shell glass-panel"
      data-model-state={modelLoading ? 'loading' : errorMessage ? 'error' : 'ready'}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="scan-hidden-input"
        onChange={handleFileChange}
      />

      <header className="scanner-studio-header">
        <div>
          <h2>Fridge Eye</h2>
          <p className="scanner-header-sub">
            {modelLoading
              ? 'កំពុងត្រៀម Fridge Eye...'
              : 'ជ្រើសរូបភាព ឬថតរូបគ្រឿងផ្សំ ដើម្បីស្វែងរកម្ហូបដោយស្វ័យប្រវត្តិ'}
          </p>
        </div>

        {onCollapse && (
          <button
            type="button"
            className="scan-close-btn"
            onClick={() => {
              stopCamera();
              onCollapse();
            }}
            aria-label="Close scanner"
            title="បិទ"
          >
            <X size={18} />
          </button>
        )}
      </header>

      {errorMessage && (
        <div className="scan-error-banner">
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="scan-studio-grid">
        {/* Left: Photo / Camera Stage */}
        <div className="scan-stage-panel">
          {mode === 'upload' && !imageUrl && (
            <div
              className={`scan-dropzone ${isDragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <div className="scan-dropzone-icon">
                <ImagePlus size={30} />
              </div>
              <h3>ទម្លាក់រូបភាពនៅទីនេះ ឬចុចដើម្បីជ្រើសរើស</h3>
              <div className="scan-dropzone-buttons">
                <span className="btn-primary">
                  <Upload size={17} /> ជ្រើសរូបភាព
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    startCamera();
                  }}
                >
                  <Camera size={17} /> បើកកាមេរ៉ា
                </button>
              </div>
            </div>
          )}

          {mode === 'upload' && imageUrl && (
            <div className="scan-viewer-wrap">
              <div className="scan-stage-backdrop">
                <div className="scan-canvas-frame">
                  <img
                    ref={imageRef}
                    src={imageUrl}
                    alt="Food ingredients"
                    className="scan-media-element"
                    onLoad={handleImageLoad}
                  />
                  <DetectionBoxesOverlay
                    detections={detections}
                    stageSize={imageSize}
                  />
                </div>

                {isDetecting && (
                  <div className="scan-detecting-overlay">
                    <LoaderCircle size={28} className="spin" />
                    <span>កំពុងស្កេនគ្រឿងផ្សំ...</span>
                  </div>
                )}
              </div>

              <div className="scan-viewer-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus size={17} /> ប្តូររូបភាព
                </button>
                <button
                  type="button"
                  className="btn-secondary scan-btn-clear"
                  onClick={handleClearScan}
                >
                  <Trash2 size={17} /> សម្អាត
                </button>
              </div>
            </div>
          )}

          {mode === 'camera' && (
            <div className="scan-viewer-wrap">
              {cameraError ? (
                <div className="scan-camera-error">
                  <VideoOff size={32} />
                  <p>{cameraError}</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      stopCamera();
                      setMode('upload');
                    }}
                  >
                    <Upload size={17} /> ជ្រើសរូបភាពជំនួស
                  </button>
                </div>
              ) : (
                <>
                  <div className="scan-stage-backdrop">
                    <div className="scan-canvas-frame">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="scan-media-element"
                      />
                    </div>
                  </div>

                  <div className="scan-viewer-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleCaptureFromCamera}
                      disabled={!cameraActive}
                    >
                      <Camera size={17} /> ថតរូប
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        stopCamera();
                        setMode('upload');
                      }}
                    >
                      <Upload size={17} /> បង្ហោះរូបជំនួស
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: Detected Ingredients */}
        <aside className="scan-results-panel">
          <h3>គ្រឿងផ្សំដែលរកឃើញ</h3>

          {detectedSummary.length > 0 ? (
            <div className="scan-detected-list">
              {detectedSummary.map((item) => {
                const isSelected = selectedTerms.includes(item.km);
                return (
                  <button
                    type="button"
                    key={item.key}
                    className={`scan-detected-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleIngredientTerm(item.km)}
                  >
                    <span className="scan-chip-emoji">{item.emoji}</span>
                    <span className="scan-chip-labels">
                      <strong>{item.km}</strong>
                      <small>{item.en}{item.count > 1 ? ` ×${item.count}` : ''}</small>
                    </span>
                    <span className="scan-chip-conf">{formatConfidence(item.maxConfidence)}</span>
                    <span className="scan-chip-check">
                      {isSelected ? <Check size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="scan-empty-detections">
              <p>
                {imageUrl
                  ? 'មិនរកឃើញគ្រឿងផ្សំក្នុងរូបភាពនេះទេ។ សាកល្បងរូបភាពច្បាស់ជាងមុន។'
                  : 'រូបភាពដែលអ្នកជ្រើសរើស នឹងបង្ហាញគ្រឿងផ្សំនៅទីនេះ។'}
              </p>
            </div>
          )}

          <button
            type="button"
            className="btn-primary scan-search-cta"
            onClick={() => navigate(searchQuery ? `/search?q=${encodeURIComponent(searchQuery)}` : '/search')}
            disabled={selectedTerms.length === 0}
          >
            <Search size={18} />
            ស្វែងរកម្ហូប ({matchedRecipes.length})
            <ArrowRight size={18} />
          </button>
        </aside>
      </div>

      {selectedTerms.length > 0 && (
        <div className="scanner-inline-matches">
          <div className="scan-matches-header">
            <h3>មុខម្ហូបដែលត្រូវគ្នា ({matchedRecipes.length})</h3>
            <Link
              to={`/search?q=${encodeURIComponent(searchQuery)}`}
              className="view-all-link"
            >
              មើលទាំងអស់ →
            </Link>
          </div>

          {topMatchedRecipes.length > 0 ? (
            <div className="recipes-grid">
              {topMatchedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  matchPercentage={recipe.matchPercentage}
                />
              ))}
            </div>
          ) : (
            <div className="scan-no-matches">
              មិនទាន់មានមុខម្ហូបដែលផ្គូផ្គងនឹងគ្រឿងផ្សំនេះទេ។
            </div>
          )}
        </div>
      )}
    </div>
  );
}
