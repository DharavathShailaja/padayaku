
import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import "./DustbinScanner.css";

const API_URL = "http://localhost:8082/api";

function extractDustbinCode(decodedText) {
  const raw = String(decodedText || "").trim();

  if (!raw) {
    throw new Error("QR code is empty.");
  }

  // JSON QR code
  try {
    const parsed = JSON.parse(raw);

    if (parsed && typeof parsed === "object") {
      const code =
        parsed.dustbinCode ||
        parsed.binCode ||
        parsed.code;

      if (code) return String(code).trim();
    }
  } catch {
    // Continue checking other QR formats.
  }

  // URL QR code
  if (/^https?:\/\//i.test(raw)) {
    let url;

    try {
      url = new URL(raw);
    } catch {
      return raw;
    }

    const code =
      url.searchParams.get("dustbinCode") ||
      url.searchParams.get("binCode") ||
      url.searchParams.get("code");

    if (code) return code.trim();

    const parts = url.pathname.split("/").filter(Boolean);

    if (parts.length > 0) {
      try {
        return decodeURIComponent(
          parts[parts.length - 1]
        ).trim();
      } catch {
        return parts[parts.length - 1].trim();
      }
    }

    return raw;
  }

  // Labelled QR code
  const match = raw.match(
    /(?:dustbinCode|binCode|code)\s*[:=]\s*["']?([^"'&\s}]+)/i
  );

  if (match && match[1]) {
    return match[1].trim();
  }

  // Plain QR code
  return raw;
}

export default function DustbinScanner() {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [dustbin, setDustbin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [qrFileLoading, setQrFileLoading] = useState(false);
  const [error, setError] = useState("");

  const [issueType, setIssueType] = useState("HALF_FULL");
  const [description, setDescription] = useState("");

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoCameraOpen, setPhotoCameraOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const qrScannerRef = useRef(null);
  const qrStartPromiseRef = useRef(null);
  const scanLockRef = useRef(false);

  const photoStreamRef = useRef(null);
  const videoRef = useRef(null);

  const qrFileInputRef = useRef(null);
  const photoFileInputRef = useRef(null);

  // Stop QR camera.
  const stopQrScanner = useCallback(async () => {
    const scanner = qrScannerRef.current;

    if (!scanner) return;

    try {
      if (qrStartPromiseRef.current) {
        await qrStartPromiseRef.current;
      }
    } catch (error) {
      console.warn("QR startup cleanup:", error);
    }

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }
    } catch (error) {
      console.warn("QR stop error:", error);
    }

    try {
      await scanner.clear();
    } catch (error) {
      console.warn("QR clear error:", error);
    }

    if (qrScannerRef.current === scanner) {
      qrScannerRef.current = null;
      qrStartPromiseRef.current = null;
    }
  }, []);

  // Stop photo camera.
  const stopPhotoCamera = useCallback(() => {
    if (photoStreamRef.current) {
      photoStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      photoStreamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    setPhotoCameraOpen(false);
  }, []);

  // Fetch dustbin details.
  const fetchDustbinDetails = async (decodedText) => {
    if (scanLockRef.current) return;

    scanLockRef.current = true;
    setLoading(true);
    setError("");

    try {
      const code = extractDustbinCode(decodedText);

      const response = await fetch(
        `${API_URL}/dustbins/${encodeURIComponent(code)}`
      );

      const responseText = await response.text();

      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = { message: responseText };
      }

      console.log("DUSTBIN STATUS:", response.status);
      console.log("DUSTBIN RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          `Dustbin lookup failed (${response.status}).`
        );
      }

      if (!data.dustbinCode) {
        throw new Error(
          "Dustbin details do not contain dustbinCode."
        );
      }

      setDustbin(data);
      setIssueType("HALF_FULL");
      setDescription("");
      setPhotoFile(null);
      setPhotoPreview("");
      setSubmitted(false);
      setScannerOpen(false);
    } catch (err) {
      console.error("Dustbin details error:", err);

      setError(
        err.message || "Unable to fetch dustbin details."
      );

      scanLockRef.current = false;
      setScannerOpen(false);
    } finally {
      setLoading(false);
    }
  };

  // QR camera lifecycle.
  useEffect(() => {
    if (!scannerOpen) return undefined;

    let active = true;
    let scanHandled = false;

    const scanner = new Html5Qrcode("qr-reader");

    qrScannerRef.current = scanner;

    const onScanSuccess = async (decodedText) => {
      if (!active || scanHandled) return;

      scanHandled = true;

      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }

        await scanner.clear();
      } catch (error) {
        console.warn("QR camera cleanup after scan:", error);
      }

      if (qrScannerRef.current === scanner) {
        qrScannerRef.current = null;
        qrStartPromiseRef.current = null;
      }

      if (!active) return;

      setScannerOpen(false);
      await fetchDustbinDetails(decodedText);
    };

    const startCamera = async () => {
      try {
        const startPromise = scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: {
              width: 250,
              height: 250
            }
          },
          onScanSuccess,
          () => {}
        );

        qrStartPromiseRef.current = startPromise;

        await startPromise;

        if (!active && scanner.isScanning) {
          await scanner.stop();
          await scanner.clear();
        }
      } catch (err) {
        console.error("QR camera error:", err);

        if (active) {
          setError(
            "Unable to open QR camera. Please allow camera permission."
          );

          setScannerOpen(false);
          scanLockRef.current = false;
        }

        try {
          await scanner.clear();
        } catch (error) {
          console.warn("QR cleanup:", error);
        }

        if (qrScannerRef.current === scanner) {
          qrScannerRef.current = null;
          qrStartPromiseRef.current = null;
        }
      }
    };

    void startCamera();

    return () => {
      active = false;

      const cleanup = async () => {
        try {
          if (qrStartPromiseRef.current) {
            await qrStartPromiseRef.current;
          }
        } catch (error) {
          console.warn("QR startup cleanup:", error);
        }

        try {
          if (scanner.isScanning) {
            await scanner.stop();
          }
        } catch (error) {
          console.warn("QR stop cleanup:", error);
        }

        try {
          await scanner.clear();
        } catch (error) {
          console.warn("QR clear cleanup:", error);
        }

        if (qrScannerRef.current === scanner) {
          qrScannerRef.current = null;
          qrStartPromiseRef.current = null;
        }
      };

      void cleanup();
    };
  }, [scannerOpen]);

  // Open QR scanner.
  const openScanner = async () => {
    stopPhotoCamera();

    if (qrScannerRef.current) {
      await stopQrScanner();
    }

    setDustbin(null);
    setError("");
    setSubmitted(false);
    setDescription("");
    setPhotoFile(null);
    setPhotoPreview("");

    scanLockRef.current = false;
    setScannerOpen(true);
  };

  // Close QR scanner.
  const closeScanner = () => {
    setScannerOpen(false);
    scanLockRef.current = false;
  };

  // Upload QR image.
  const handleQrFileUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid QR image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("QR image must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setQrFileLoading(true);
    setError("");

    try {
      setScannerOpen(false);
      await stopQrScanner();

      scanLockRef.current = false;

      const fileScanner = new Html5Qrcode("qr-file-reader");

      let decodedText;

      try {
        decodedText = await fileScanner.scanFile(file, false);
      } finally {
        try {
          await fileScanner.clear();
        } catch (error) {
          console.warn("QR image cleanup:", error);
        }
      }

      await fetchDustbinDetails(decodedText);
    } catch (err) {
      console.error("QR image upload error:", err);

      setError(
        err.message ||
        "Could not read QR code from this image."
      );

      scanLockRef.current = false;
    } finally {
      setQrFileLoading(false);
      event.target.value = "";
    }
  };

  // Open photo camera only after clicking the button.
  const openPhotoCamera = async () => {
    try {
      setError("");
      stopPhotoCamera();

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Camera unavailable. Use localhost or HTTPS and allow camera permission."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });

      photoStreamRef.current = stream;
      setPhotoCameraOpen(true);
    } catch (err) {
      console.error("Photo camera error:", err);

      setError(
        err.message || "Unable to open photo camera."
      );
    }
  };

  // Attach camera stream.
  useEffect(() => {
    if (
      photoCameraOpen &&
      videoRef.current &&
      photoStreamRef.current
    ) {
      videoRef.current.srcObject = photoStreamRef.current;

      videoRef.current.play().catch((error) => {
        console.warn("Video playback error:", error);
      });
    }
  }, [photoCameraOpen]);

  // Capture photo.
  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth) {
      setError("Camera is not ready. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Unable to capture photo.");
      return;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob((blob) => {
      if (!blob) {
        setError("Unable to create photo file.");
        return;
      }

      const file = new File(
        [blob],
        `dustbin-${dustbin?.dustbinCode || "photo"}.jpg`,
        { type: "image/jpeg" }
      );

      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));

      stopPhotoCamera();
      setError("");
    }, "image/jpeg", 0.9);
  };

  // Upload dustbin photo.
  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Photo must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    stopPhotoCamera();

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError("");

    event.target.value = "";
  };

  // Remove photo.
  const removePhoto = () => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhotoFile(null);
    setPhotoPreview("");
    setError("");
  };

  // Submit complaint.
  const submitComplaint = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!dustbin) {
      setError("Scan a dustbin first.");
      return;
    }

    if (!description.trim()) {
      setError("Enter complaint description.");
      return;
    }

    if (!photoFile) {
      setError("Please capture or upload a dustbin photo.");
      return;
    }

    const issueTypeMapping = {
      EMPTY: "Other",
      HALF_FULL: "Other",
      FULL: "Overflow"
    };

    const backendIssueType = issueTypeMapping[issueType];

    if (!backendIssueType) {
      setError("Select a valid bin condition.");
      return;
    }

    const complaintDescription =
      `Bin Condition: ${issueType.replace("_", " ")}\n` +
      `Location: ${dustbin.location || "N/A"}\n` +
      description.trim();

    if (complaintDescription.length > 1000) {
      setError(
        "Complaint description must be 1000 characters or less."
      );
      return;
    }

    const formData = new FormData();

    formData.append("dustbinCode", dustbin.dustbinCode);
    formData.append("issueType", backendIssueType);
    formData.append("description", complaintDescription);
    formData.append("photo", photoFile);

    try {
      setSubmitting(true);
      setError("");

      const response = await fetch(`${API_URL}/complaints`, {
        method: "POST",
        body: formData
      });

      const responseText = await response.text();

      let result = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = { message: responseText };
      }

      console.log("COMPLAINT STATUS:", response.status);
      console.log("COMPLAINT RESPONSE:", result);

      if (!response.ok) {
        throw new Error(
          result.error ||
          result.message ||
          `Complaint submission failed (${response.status}).`
        );
      }

      setSubmitted(true);
      stopPhotoCamera();
      setError("");
    } catch (err) {
      console.error("Complaint submission error:", err);

      setError(
        err.message || "Unable to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Reset and scan another dustbin.
  const scanAnother = async () => {
    stopPhotoCamera();

    setDustbin(null);
    setSubmitted(false);
    setIssueType("HALF_FULL");
    setDescription("");
    setPhotoFile(null);
    setPhotoPreview("");
    setError("");

    scanLockRef.current = false;
    setScannerOpen(false);

    await stopQrScanner();
  };

  // Stop camera when leaving the page.
  useEffect(() => {
    return () => {
      if (photoStreamRef.current) {
        photoStreamRef.current.getTracks().forEach((track) => {
          track.stop();
        });

        photoStreamRef.current = null;
      }

      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }

      const scanner = qrScannerRef.current;

      if (scanner) {
        const cleanup = async () => {
          try {
            if (qrStartPromiseRef.current) {
              await qrStartPromiseRef.current;
            }
          } catch (error) {
            console.warn("QR startup cleanup:", error);
          }

          try {
            if (scanner.isScanning) {
              await scanner.stop();
            }
          } catch (error) {
            console.warn("QR stop cleanup:", error);
          }

          try {
            await scanner.clear();
          } catch (error) {
            console.warn("QR clear cleanup:", error);
          }
        };

        void cleanup();
      }
    };
  }, []);

  // Release photo preview URL.
  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  return (
    <div className="ds-page">
      <div className="ds-brand">
        <div className="ds-logo">♻</div>

        <div className="ds-brand-text">
          <h2>SmartBin</h2>
          <span>WASTE MANAGEMENT</span>
        </div>
      </div>

      <header className="ds-header">
        <h1>Smart Dustbin Scanner</h1>
        <p>
          Scan a QR code or upload a QR image to identify your dustbin.
        </p>
      </header>

      {!dustbin && (
        <section className="ds-card">
          <div className="ds-main-icon">▦</div>

          <h2>Identify Your Dustbin</h2>

          <p>
            Use your camera or upload a QR-code image.
          </p>

          {!scannerOpen && (
            <div className="ds-entry-actions">
              <button
                type="button"
                className="ds-primary-btn"
                onClick={openScanner}
                disabled={qrFileLoading || loading}
              >
                📷 Open QR Scanner
              </button>

              <button
                type="button"
                className="ds-secondary-btn"
                onClick={() => qrFileInputRef.current?.click()}
                disabled={qrFileLoading || loading}
              >
                📁 Upload QR Image
              </button>
            </div>
          )}

          <input
            ref={qrFileInputRef}
            type="file"
            accept="image/*"
            className="ds-hidden-input"
            onChange={handleQrFileUpload}
          />

          <div
            id="qr-file-reader"
            className="ds-qr-file-reader"
          />

          {qrFileLoading && (
            <p className="ds-loading">
              Reading uploaded QR image...
            </p>
          )}

          {scannerOpen && (
            <>
              <div id="qr-reader" className="ds-qr-reader" />

              <p className="ds-scanning-text">
                QR Scanner Active - Scan your dustbin QR code.
              </p>

              <button
                type="button"
                className="ds-secondary-btn"
                onClick={closeScanner}
              >
                Stop Scanner
              </button>
            </>
          )}

          {loading && (
            <p className="ds-loading">
              Fetching dustbin details...
            </p>
          )}

          {error && (
            <div className="ds-error">
              {error}
            </div>
          )}
        </section>
      )}

      {dustbin && (
        <section className="ds-form-card">
          <div className="ds-success">
            ✓ QR Code Scanned Successfully
          </div>

          <h2 className="ds-section-title">
            Dustbin Details
          </h2>

          <div className="ds-details-grid">
            <div className="ds-detail">
              <span>Dustbin Number</span>
              <strong>{dustbin.dustbinCode}</strong>
            </div>

            <div className="ds-detail">
              <span>Place / Location</span>
              <strong>{dustbin.location || "N/A"}</strong>
            </div>

            <div className="ds-detail">
              <span>Category</span>
              <strong>{dustbin.category || "N/A"}</strong>
            </div>
          </div>

          {!submitted ? (
            <form onSubmit={submitComplaint}>
              <h2 className="ds-section-title">
                Dustbin Complaint Form
              </h2>

              <label className="ds-label" htmlFor="ds-bin-number">
                Bin Number
              </label>

              <input
                id="ds-bin-number"
                className="ds-input"
                value={dustbin.dustbinCode || ""}
                readOnly
              />

              <label className="ds-label" htmlFor="ds-place">
                Place
              </label>

              <input
                id="ds-place"
                className="ds-input"
                value={dustbin.location || ""}
                readOnly
              />

              <label className="ds-label" htmlFor="ds-category">
                Category
              </label>

              <input
                id="ds-category"
                className="ds-input"
                value={dustbin.category || ""}
                readOnly
              />

              <label className="ds-label" htmlFor="ds-issue-type">
                Complaint About - Bin Condition
              </label>

              <select
                id="ds-issue-type"
                className="ds-input"
                value={issueType}
                onChange={(event) => setIssueType(event.target.value)}
              >
                <option value="EMPTY">Empty</option>
                <option value="HALF_FULL">Half Full</option>
                <option value="FULL">Full</option>
              </select>

              <label className="ds-label" htmlFor="ds-description">
                Complaint Description
              </label>

              <textarea
                id="ds-description"
                className="ds-textarea"
                placeholder="Enter your complaint here..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
              />

              <h3 className="ds-photo-heading">
                Capture or Upload Dustbin Photo
              </h3>

              <div className="ds-photo-buttons">
                <button
                  type="button"
                  className="ds-primary-btn"
                  onClick={openPhotoCamera}
                >
                  📷 Open Camera
                </button>

                <button
                  type="button"
                  className="ds-secondary-btn"
                  onClick={() => photoFileInputRef.current?.click()}
                >
                  📁 Upload Image
                </button>
              </div>

              <input
                ref={photoFileInputRef}
                type="file"
                accept="image/*"
                className="ds-hidden-input"
                onChange={handlePhotoUpload}
              />

              {photoCameraOpen && (
                <div className="ds-camera-box">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="ds-video"
                  />

                  <button
                    type="button"
                    className="ds-primary-btn"
                    onClick={capturePhoto}
                  >
                    Capture Photo
                  </button>

                  <button
                    type="button"
                    className="ds-secondary-btn"
                    onClick={stopPhotoCamera}
                  >
                    Close Camera
                  </button>
                </div>
              )}

              {photoPreview && (
                <div className="ds-preview-box">
                  <h3>Photo Preview</h3>

                  <img
                    src={photoPreview}
                    alt="Dustbin preview"
                    className="ds-preview-image"
                  />

                  <button
                    type="button"
                    className="ds-remove-btn"
                    onClick={removePhoto}
                  >
                    Remove Photo
                  </button>
                </div>
              )}

              {error && (
                <div className="ds-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="ds-submit-btn"
                disabled={submitting}
              >
                {submitting
                  ? "Submitting..."
                  : "Submit Complaint to Admin"}
              </button>
            </form>
          ) : (
            <div className="ds-success-box">
              <div className="ds-success-icon">✓</div>

              <h2>Complaint Submitted Successfully!</h2>

              <p>
                Your complaint and dustbin photo were submitted.
              </p>

              <span className="ds-pending">
                Status: PENDING
              </span>

              <button
                type="button"
                className="ds-primary-btn"
                onClick={scanAnother}
              >
                Scan Another Dustbin
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
