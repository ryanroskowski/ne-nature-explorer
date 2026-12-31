"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageHeader from "@/components/layout/PageHeader";
import Link from "@/components/ui/AppLink";
import Icon from "@/components/ui/Icon";

interface PlantNetResult {
  score: number;
  species: {
    scientificNameWithoutAuthor: string;
    scientificNameAuthorship: string;
    family: {
      scientificNameWithoutAuthor: string;
    };
    genus: {
      scientificNameWithoutAuthor: string;
    };
    commonNames: string[];
  };
  gbif?: { id: number };
  images?: Array<{
    url: { m: string };
    organ: string;
    citation: string;
  }>;
}

interface IdentifyResponse {
  results: PlantNetResult[];
  remainingIdentificationRequests?: number;
  error?: string;
}

type OrganType = "auto" | "leaf" | "flower" | "fruit" | "bark" | "habit";

const ORGAN_OPTIONS: { value: OrganType; label: string }[] = [
  { value: "auto", label: "Auto-detect" },
  { value: "flower", label: "Flower" },
  { value: "leaf", label: "Leaf" },
  { value: "fruit", label: "Fruit" },
  { value: "bark", label: "Bark" },
  { value: "habit", label: "Whole plant" },
];

const PHOTO_TIPS = [
  "Flowers give the most accurate matches.",
  "For a leaf, photograph the top side with its whole outline showing.",
  "Fill the frame. Distant shots rarely work.",
  "Natural light beats flash.",
  "Add up to five photos of different parts.",
];

const OTHER_APPS = [
  {
    name: "iNaturalist",
    href: "https://www.inaturalist.org/",
    platforms: "Web, iOS, Android",
    note: "Suggests a species for any living thing, then people help confirm it.",
  },
  {
    name: "Seek by iNaturalist",
    href: "https://www.inaturalist.org/pages/seek_app",
    platforms: "iOS, Android",
    note: "Identifies live through the camera. No account needed, and good for kids.",
  },
  {
    name: "Google Lens",
    href: "https://lens.google/",
    platforms: "Built into most phones",
    note: "Tap the Lens icon in your camera app or Google Photos.",
  },
];

function scientificNameToSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-");
}

// Session storage helpers
const SESSION_KEY = "identify-state";

function saveSession(data: {
  previews: string[];
  organ: OrganType;
  results: PlantNetResult[] | null;
  speciesExistence: Record<string, boolean>;
}) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {
    // sessionStorage full or unavailable — clear and skip
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* noop */
    }
  }
}

function loadSession(): {
  previews: string[];
  organ: OrganType;
  results: PlantNetResult[] | null;
  speciesExistence: Record<string, boolean>;
} | null {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    /* noop */
  }
  return null;
}

function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* noop */
  }
}

export default function IdentifyPage() {
  const [previews, setPreviews] = useState<string[]>([]);
  const [organ, setOrgan] = useState<OrganType>("auto");
  const [results, setResults] = useState<PlantNetResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [speciesExistence, setSpeciesExistence] = useState<Record<string, boolean>>({});
  const [remainingIds, setRemainingIds] = useState<number | null>(null);
  const [restored, setRestored] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const isExhausted = remainingIds !== null && remainingIds <= 0;

  const updateRemaining = useCallback((count: number) => {
    setRemainingIds(count);
    try {
      sessionStorage.setItem("plantnet-remaining", String(count));
    } catch {
      // sessionStorage not available
    }
  }, []);

  // Restore state from sessionStorage on page load (back navigation)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("plantnet-remaining");
      if (stored !== null) {
        setRemainingIds(parseInt(stored, 10));
      }
    } catch {
      // sessionStorage not available
    }

    const session = loadSession();
    if (session) {
      setPreviews(session.previews);
      setOrgan(session.organ);
      setResults(session.results);
      setSpeciesExistence(session.speciesExistence);
    }
    setRestored(true);
  }, []);

  // Persist state to sessionStorage whenever it changes
  useEffect(() => {
    if (!restored) return; // Don't save during initial restore
    if (previews.length > 0 || results) {
      saveSession({ previews, organ, results, speciesExistence });
    } else {
      clearSession();
    }
  }, [previews, organ, results, speciesExistence, restored]);

  // Compress image to max 1600px and JPEG to keep uploads small (mobile photos can be 5-10MB)
  const compressImage = useCallback((file: File): Promise<File> => {
    return new Promise((resolve) => {
      // If already small enough, skip compression
      if (file.size < 500 * 1024) {
        resolve(file);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement("canvas");
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(
                new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }),
              );
            } else {
              resolve(file);
            }
          },
          "image/jpeg",
          0.85,
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.src = url;
    });
  }, []);

  // Convert data URL to Blob for FormData upload
  const dataUrlToBlob = useCallback((dataUrl: string): Blob => {
    const [header, base64] = dataUrl.split(",");
    const mime = header.match(/:(.*?);/)?.[1] || "image/jpeg";
    const bytes = atob(base64);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }, []);

  const addImages = useCallback(
    (files: FileList | File[]) => {
      const newFiles = Array.from(files).filter(
        (f) => f.type.startsWith("image/") && f.size < 10 * 1024 * 1024,
      );
      if (newFiles.length === 0) return;

      // Compress images then store as data URLs — more reliable on mobile
      // where File/Blob object refs can be garbage collected when the browser
      // backgrounds the page to open the camera app
      Promise.all(newFiles.map(compressImage)).then((compressed) => {
        for (const file of compressed) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            setPreviews((prev) => [...prev, dataUrl].slice(0, 5));
          };
          reader.readAsDataURL(file);
        }
      });

      // Clear previous results
      setResults(null);
      setError(null);
    },
    [compressImage],
  );

  const removeImage = (index: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== index));
    setResults(null);
    setError(null);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      addImages(e.dataTransfer.files);
    },
    [addImages],
  );

  const checkSpeciesExistence = async (slugs: string[]) => {
    try {
      const res = await fetch(`/api/search-index`);
      const data: { slug: string }[] = await res.json();
      const slugSet = new Set(data.map((entry) => entry.slug));
      const existence: Record<string, boolean> = {};
      for (const slug of slugs) {
        existence[slug] = slugSet.has(slug);
      }
      setSpeciesExistence(existence);
    } catch {
      // If search index fails, just don't show database links
      setSpeciesExistence({});
    }
  };

  const identify = async () => {
    if (previews.length === 0) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const formData = new FormData();
      for (let i = 0; i < previews.length; i++) {
        const blob = dataUrlToBlob(previews[i]);
        formData.append("images", blob, `photo-${i}.jpg`);
        formData.append("organs", organ);
      }

      const response = await fetch("/api/identify", {
        method: "POST",
        body: formData,
      });

      const data: IdentifyResponse = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          updateRemaining(0);
        }
        setError(data.error || "Identification failed");
        return;
      }

      // Track remaining daily identifications
      if (data.remainingIdentificationRequests !== undefined) {
        updateRemaining(data.remainingIdentificationRequests);
      }

      if (!data.results || data.results.length === 0) {
        setError("No plant species could be identified. Try a clearer photo with good lighting.");
        return;
      }

      setResults(data.results);

      // Check which species exist in our database
      const slugs = data.results.map((r) =>
        scientificNameToSlug(r.species.scientificNameWithoutAuthor),
      );
      checkSpeciesExistence(slugs);
    } catch (err) {
      console.error("Identify fetch error:", err);
      setError("Failed to connect to identification service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreviews([]);
    setResults(null);
    setError(null);
    setSpeciesExistence({});
    clearSession();
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Identify", rank: "page", slug: "identify" },
        ]}
        title="Identify a plant"
      >
        Upload a photo and get likely matches in a few seconds. One clear feature works best: a
        flower, a leaf or the bark.
      </PageHeader>
      <div className="page-shell grid gap-x-14 gap-y-10 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          {isExhausted && (
            <div className="mb-6 rounded-2xl bg-rose/10 p-5">
              <p className="font-ui font-semibold text-rose">Daily identification limit reached</p>
              <p className="mt-1">
                The free Pl@ntNet service allows a limited number of identifications a day. It
                resets at midnight UTC, so try again tomorrow.
              </p>
            </div>
          )}

          {/* Upload area */}
          <div className="mb-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
            {/* Organ selector */}
            <div className="mb-5">
              <p id="organ-label" className="mb-2.5 font-ui font-semibold">
                What part of the plant is in your photo?
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="organ-label">
                {ORGAN_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setOrgan(opt.value)}
                    aria-pressed={organ === opt.value}
                    className={`h-11 rounded-lg px-4 font-ui text-sm font-medium transition-colors ${
                      organ === opt.value
                        ? "bg-forest text-white"
                        : "bg-paper-dark text-text-primary hover:bg-border"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                dragActive ? "border-forest bg-forest/5" : "border-border-dark"
              }`}
            >
              {/* Gallery input (no capture) */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files) addImages(e.target.files);
                  e.target.value = ""; // Reset so same file can be re-selected
                }}
                className="hidden"
              />
              {/* Camera input (capture=environment) */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  if (e.target.files) addImages(e.target.files);
                  e.target.value = ""; // Reset so camera can be used again
                }}
                className="hidden"
              />

              {previews.length === 0 ? (
                <div>
                  <Icon
                    name="camera"
                    className="mx-auto mb-3 h-12 w-12 text-forest"
                    strokeWidth={1.25}
                  />
                  <div className="flex flex-col justify-center gap-3 sm:flex-row">
                    {/* Mobile only: on desktop, capture just opens the file picker */}
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="btn sm:hidden"
                    >
                      Take a photo
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn btn-quiet"
                    >
                      Choose photos
                    </button>
                  </div>
                  <p className="mt-4 font-ui text-sm text-text-secondary">
                    <span className="hidden sm:inline">Or drag them here. </span>Up to 5, JPEG or
                    PNG.
                  </p>
                </div>
              ) : (
                <div
                  className="flex flex-wrap gap-3 justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  {previews.map((preview, i) => (
                    <div key={i} className="relative group">
                      <img
                        src={preview}
                        alt={`Upload ${i + 1}`}
                        className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(i);
                        }}
                        className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                        aria-label={`Remove image ${i + 1}`}
                      >
                        <Icon name="close" className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {previews.length < 5 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="w-24 h-24 sm:w-32 sm:h-32 border-2 border-dashed border-border-dark rounded-lg flex items-center justify-center text-text-secondary hover:border-forest hover:text-forest"
                      aria-label="Add another photo"
                    >
                      <span className="text-3xl" aria-hidden="true">
                        +
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-5">
              <button
                onClick={identify}
                disabled={previews.length === 0 || loading || isExhausted}
                className="btn min-h-13 flex-1 text-lg disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Identifying…
                  </span>
                ) : isExhausted ? (
                  "Daily limit reached"
                ) : (
                  "Identify it"
                )}
              </button>
              {(previews.length > 0 || results) && (
                <button onClick={reset} className="btn btn-quiet">
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 rounded-2xl bg-rose/10 p-4"
              >
                <p className="flex items-center gap-2.5 font-ui text-rose">
                  <Icon name="alert" /> {error}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          <AnimatePresence>
            {results && results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <h2 className="text-2xl font-bold">Most likely</h2>

                {results.map((result, i) => {
                  const slug = scientificNameToSlug(result.species.scientificNameWithoutAuthor);
                  const inDatabase = speciesExistence[slug];
                  const confidence = Math.round(result.score * 100);
                  const commonName = result.species.commonNames?.[0];

                  return (
                    <motion.div
                      key={slug}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="border-t border-border"
                    >
                      <div className="py-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            {i === 0 && confidence >= 20 && (
                              <span className="mb-2 inline-block rounded-md bg-blaze px-2 py-0.5 font-ui text-sm font-medium text-forest-dark">
                                Best match
                              </span>
                            )}
                            <h3 className="text-xl font-semibold capitalize">
                              {commonName || result.species.scientificNameWithoutAuthor}
                            </h3>
                            <p className="text-sm text-text-secondary italic">
                              {result.species.scientificNameWithoutAuthor}
                            </p>
                            <p className="text-xs text-text-secondary mt-1">
                              Family: {result.species.family?.scientificNameWithoutAuthor}
                            </p>
                          </div>

                          {/* Confidence */}
                          <div className="text-right shrink-0">
                            <div
                              className={`text-2xl font-bold font-ui tabular-nums ${
                                confidence >= 50
                                  ? "text-forest"
                                  : confidence >= 20
                                    ? "text-gold"
                                    : "text-text-secondary"
                              }`}
                            >
                              {confidence}%
                            </div>
                            <div className="text-xs text-text-secondary">confidence</div>
                          </div>
                        </div>

                        {/* Reference images from PlantNet */}
                        {result.images && result.images.length > 0 && (
                          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                            {result.images.slice(0, 4).map((img, j) => (
                              <img
                                key={j}
                                src={img.url?.m}
                                alt={`Reference: ${result.species.scientificNameWithoutAuthor} ${img.organ}`}
                                className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0"
                                loading="lazy"
                              />
                            ))}
                          </div>
                        )}

                        {/* Link to species page or external */}
                        <div className="flex gap-2 mt-4">
                          {inDatabase ? (
                            <Link href={`/species/${slug}`} className="btn">
                              Read about it
                            </Link>
                          ) : (
                            <a
                              href={`https://www.inaturalist.org/search?q=${encodeURIComponent(result.species.scientificNameWithoutAuthor)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-quiet"
                            >
                              View on iNaturalist <Icon name="external" className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Low confidence warning */}
                {results[0] && results[0].score < 0.2 && (
                  <div className="rounded-2xl bg-blaze/20 p-4">
                    <p className="">
                      <strong>Low confidence results.</strong> Try uploading a clearer photo showing
                      distinctive features like flowers, leaves, or bark patterns.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="space-y-10">
          <section>
            <h2 className="text-xl font-bold">For a better match</h2>
            <ul className="mt-3 space-y-2.5">
              {PHOTO_TIPS.map((tip) => (
                <li key={tip} className="flex gap-3">
                  <Icon name="check" className="mt-1 h-5 w-5 text-forest" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-ui text-sm text-text-secondary">
              Matches come from Pl@ntNet&apos;s free service, which allows 500 a day shared between
              all visitors and resets at midnight UTC.
              {remainingIds !== null && (
                <strong className={remainingIds <= 10 ? "text-rose" : "text-text-primary"}>
                  {" "}
                  {remainingIds} left today.
                </strong>
              )}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold">Not a plant?</h2>
            <p className="mt-2 text-text-secondary">
              This tool only knows plants. These free apps can identify mushrooms, birds, insects
              and other wildlife from a photo.
            </p>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {OTHER_APPS.map((app) => (
                <li key={app.name}>
                  <a
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block py-3.5"
                  >
                    <span className="link-title font-display text-lg font-semibold">
                      {app.name}
                    </span>
                    <span className="ml-2 font-ui text-sm text-text-secondary">
                      {app.platforms}
                    </span>
                    <span className="mt-0.5 block text-base leading-snug text-text-secondary">
                      {app.note}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
