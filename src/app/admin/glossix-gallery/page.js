"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import {
  deleteCloudinaryAsset,
  getCloudinaryUploadSignature,
} from "../../../lib/cloudinary";
import { getCloudinaryVideoPosterUrl, getOptimizedImageUrl, getOptimizedVideoUrl } from "../../../lib/mediaOptimize";
import defaultGlossixMedia from "../../recent-projects/glossix_media.json";
import {
  FiArrowDown,
  FiArrowUp,
  FiCopy,
  FiEdit2,
  FiExternalLink,
  FiFilm,
  FiImage,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiUploadCloud,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import styles from "../admin.module.css";

const COLLECTION_NAME = "glossixGallery";

const GALLERY_CATEGORIES = [
  "Luxury Villa Tour",
  "Modular Kitchen",
  "Living Room & Ceiling",
  "Bedroom & Wardrobe",
  "Commercial & Office",
  "Mandir & Foyer",
  "Bathroom",
];

const GALLERY_LOCATIONS = [
  "Noida",
  "Greater Noida",
  "Noida Extension",
  "Delhi NCR",
  "Gurugram",
  "Ghaziabad",
  "UP West",
];

function extractCloudinaryPublicId(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(
    /\/(?:image|video|raw)\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+(?:\?.*)?$/i
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function inferTypeFromUrl(url, fallback = "image") {
  if (!url) return fallback;
  if (/\.(mp4|mov|webm|m4v|avi|mkv)(?:\?.*)?$/i.test(url) || url.includes("/video/upload/")) {
    return "video";
  }
  return fallback;
}

async function uploadFileDirectToCloudinary(file, folder = "forever_dreams/client_glossix") {
  const { timestamp, signature, cloudName, apiKey } = await getCloudinaryUploadSignature(folder);
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("signature", signature);
  body.append("folder", folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: "POST",
    body,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Cloudinary upload failed (${response.status})`);
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    type: data.resource_type === "video" ? "video" : "image",
    filename: file.name,
  };
}

export default function AdminGlossixGalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Filter & Search
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Add / Edit Form state
  const [editingItem, setEditingItem] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Luxury Villa Tour");
  const [location, setLocation] = useState("Noida");
  const [seoDescription, setSeoDescription] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState("auto");
  const [hasAudio, setHasAudio] = useState(false);
  const [placeFirst, setPlaceFirst] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [copiedId, setCopiedId] = useState("");

  const markInitialized = async () => {
    await setDoc(
      doc(db, "settings", "glossixGalleryMeta"),
      { initialized: true, updatedAt: serverTimestamp() },
      { merge: true }
    );
  };

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, COLLECTION_NAME));
      let docsList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      if (docsList.length === 0) {
        const metaSnap = await getDoc(doc(db, "settings", "glossixGalleryMeta"));
        if (!metaSnap.exists()) {
          // First-time seed from static glossix_media.json
          let orderCounter = 10;
          const seeded = [];
          for (const raw of defaultGlossixMedia) {
            const payload = {
              url: raw.url,
              type: raw.type || inferTypeFromUrl(raw.url),
              filename: raw.filename || "",
              title: raw.title || "",
              publicId: extractCloudinaryPublicId(raw.url),
              hasAudio: Boolean(raw.hasAudio),
              order: orderCounter,
              createdAt: serverTimestamp(),
            };
            const ref = await addDoc(collection(db, COLLECTION_NAME), payload);
            seeded.push({ id: ref.id, ...payload });
            orderCounter += 10;
          }
          await markInitialized();
          docsList = seeded;
        }
      }

      docsList.sort((a, b) => (Number(a.order) ?? 999999) - (Number(b.order) ?? 999999));
      setItems(docsList);
    } catch (err) {
      console.error("Failed loading Glossix Gallery:", err);
      setFeedback({ type: "error", text: `Error loading gallery: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const resetForm = () => {
    setEditingItem(null);
    setTitle("");
    setCategory("Luxury Villa Tour");
    setLocation("Noida");
    setSeoDescription("");
    setMediaUrl("");
    setMediaType("auto");
    setHasAudio(false);
    setPlaceFirst(true);
    setDisplayOrder(0);
    setSelectedFiles([]);
    setFileInputKey((k) => k + 1);
    setUploadStatus("");
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setTitle(item.title || "");
    setCategory(item.category || "Luxury Villa Tour");
    setLocation(item.location || "Noida");
    setSeoDescription(item.seoDescription || "");
    setMediaUrl(item.url || "");
    setMediaType(item.type || "image");
    setHasAudio(Boolean(item.hasAudio));
    setDisplayOrder(Number(item.order ?? 0));
    setSelectedFiles([]);
    setFileInputKey((k) => k + 1);
    setFeedback({ type: "", text: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (!editingItem && selectedFiles.length === 0 && !mediaUrl.trim()) {
      setFeedback({
        type: "error",
        text: "Please select at least one image or video file, or enter a media URL.",
      });
      return;
    }

    const oversized = selectedFiles.find((f) => f.size > 98 * 1024 * 1024);
    if (oversized) {
      setFeedback({
        type: "error",
        text: `"${oversized.name}" is ${(oversized.size / (1024 * 1024)).toFixed(1)} MB. Cloudinary supports files up to 100 MB — please compress it slightly below 98 MB or paste a hosted video URL.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      await markInitialized();

      if (editingItem) {
        let finalUrl = mediaUrl.trim() || editingItem.url;
        let finalType =
          mediaType === "auto"
            ? inferTypeFromUrl(finalUrl, editingItem.type || "image")
            : mediaType;
        let finalPublicId =
          editingItem.publicId || extractCloudinaryPublicId(finalUrl) || null;
        let finalFilename = editingItem.filename || "";
        let isRawPhone = Boolean(editingItem.rawPhoneUpload);

        if (selectedFiles.length > 0) {
          const replacement = selectedFiles[0];
          setUploadStatus(`Uploading replacement file (${replacement.name})...`);
          const uploaded = await uploadFileDirectToCloudinary(replacement);
          finalUrl = uploaded.url;
          finalType = mediaType === "auto" ? uploaded.type : mediaType;
          finalPublicId = uploaded.publicId;
          finalFilename = uploaded.filename;
          isRawPhone = finalType === "video";
        }

        const resolvedTitle = title.trim();
        const fallbackSeoDesc = resolvedTitle
          ? `${resolvedTitle} — ${category} project walkthrough by Glossix Design in ${location}.`
          : "";

        await updateDoc(doc(db, COLLECTION_NAME, editingItem.id), {
          title: resolvedTitle,
          category,
          location,
          seoDescription: seoDescription.trim() || fallbackSeoDesc,
          url: finalUrl,
          type: finalType,
          hasAudio: finalType === "video" ? Boolean(hasAudio) : false,
          rawPhoneUpload: finalType === "video" ? isRawPhone : false,
          order: Number(displayOrder) || 0,
          publicId: finalPublicId,
          filename: finalFilename,
          updatedAt: serverTimestamp(),
        });

        setFeedback({ type: "success", text: "Glossix Gallery item updated successfully." });
      } else {
        const minOrder = items.reduce(
          (min, it) => Math.min(min, Number(it.order ?? 0)),
          0
        );
        const maxOrder = items.reduce(
          (max, it) => Math.max(max, Number(it.order ?? 0)),
          0
        );

        let nextOrder = placeFirst ? minOrder - selectedFiles.length - 10 : maxOrder + 10;

        if (selectedFiles.length > 0) {
          for (let idx = 0; idx < selectedFiles.length; idx += 1) {
            const file = selectedFiles[idx];
            setUploadStatus(
              `Uploading ${idx + 1} of ${selectedFiles.length}: ${file.name}...`
            );
            const uploaded = await uploadFileDirectToCloudinary(file);
            const resolvedType = mediaType === "auto" ? uploaded.type : mediaType;
            const resolvedTitle =
              selectedFiles.length === 1
                ? title.trim()
                : title.trim()
                ? `${title.trim()} (${idx + 1})`
                : "";
            const resolvedDesc =
              seoDescription.trim() ||
              (resolvedTitle
                ? `${resolvedTitle} — ${category} project executed by Glossix Design in ${location}.`
                : `${category} interior work in ${location} by Glossix Design.`);

            await addDoc(collection(db, COLLECTION_NAME), {
              url: uploaded.url,
              type: resolvedType,
              title: resolvedTitle,
              category,
              location,
              seoDescription: resolvedDesc,
              filename: uploaded.filename,
              publicId: uploaded.publicId,
              hasAudio: resolvedType === "video" ? Boolean(hasAudio) : false,
              rawPhoneUpload: resolvedType === "video",
              order: nextOrder,
              createdAt: serverTimestamp(),
            });
            nextOrder += 1;
          }
          setFeedback({
            type: "success",
            text: `Added ${selectedFiles.length} item${selectedFiles.length > 1 ? "s" : ""} to Glossix Gallery (Video Sitemap & Watch URLs auto-updated).`,
          });
        } else {
          const cleanUrl = mediaUrl.trim();
          const resolvedType = mediaType === "auto" ? inferTypeFromUrl(cleanUrl) : mediaType;
          const resolvedTitle = title.trim();
          const resolvedDesc =
            seoDescription.trim() ||
            (resolvedTitle
              ? `${resolvedTitle} — ${category} project executed by Glossix Design in ${location}.`
              : `${category} interior work in ${location} by Glossix Design.`);

          await addDoc(collection(db, COLLECTION_NAME), {
            url: cleanUrl,
            type: resolvedType,
            title: resolvedTitle,
            category,
            location,
            seoDescription: resolvedDesc,
            filename: cleanUrl.split("/").pop()?.split("?")[0] || "media",
            publicId: extractCloudinaryPublicId(cleanUrl),
            hasAudio: resolvedType === "video" ? Boolean(hasAudio) : false,
            rawPhoneUpload: false,
            order: nextOrder,
            createdAt: serverTimestamp(),
          });
          setFeedback({ type: "success", text: "Added media link to Glossix Gallery." });
        }
      }

      resetForm();
      await fetchGallery();
    } catch (err) {
      console.error("Save Glossix Gallery error:", err);
      setFeedback({ type: "error", text: `Failed to save: ${err.message}` });
    } finally {
      setSubmitting(false);
      setUploadStatus("");
    }
  };

  const handleDelete = async (item) => {
    const label = item.title || item.filename || "this media item";
    if (!window.confirm(`Delete "${label}" from Glossix Gallery?`)) return;

    try {
      await markInitialized();
      const publicId = item.publicId || extractCloudinaryPublicId(item.url);
      if (publicId) {
        await deleteCloudinaryAsset(publicId, item.type || "image");
      }
      await deleteDoc(doc(db, COLLECTION_NAME, item.id));
      if (editingItem?.id === item.id) resetForm();
      setFeedback({ type: "success", text: "Item deleted from Glossix Gallery." });
      await fetchGallery();
    } catch (err) {
      console.error("Delete Glossix Gallery error:", err);
      setFeedback({ type: "error", text: `Failed to delete: ${err.message}` });
    }
  };

  const handleToggleAudio = async (item) => {
    if (item.type !== "video") return;
    try {
      await updateDoc(doc(db, COLLECTION_NAME, item.id), {
        hasAudio: !item.hasAudio,
        updatedAt: serverTimestamp(),
      });
      await fetchGallery();
    } catch (err) {
      setFeedback({ type: "error", text: `Could not update audio setting: ${err.message}` });
    }
  };

  const handleMoveItem = async (indexInAll, direction) => {
    const current = items[indexInAll];
    if (!current) return;

    try {
      if (direction === "top") {
        const minOrder = items.reduce((m, it) => Math.min(m, Number(it.order ?? 0)), 0);
        await updateDoc(doc(db, COLLECTION_NAME, current.id), { order: minOrder - 10 });
      } else {
        const swapIndex = direction === "up" ? indexInAll - 1 : indexInAll + 1;
        const neighbor = items[swapIndex];
        if (!neighbor) return;

        const currOrder = Number(current.order ?? indexInAll * 10);
        const neighOrder = Number(neighbor.order ?? swapIndex * 10);
        const newCurrOrder = currOrder === neighOrder ? (direction === "up" ? neighOrder - 1 : neighOrder + 1) : neighOrder;

        await Promise.all([
          updateDoc(doc(db, COLLECTION_NAME, current.id), { order: newCurrOrder }),
          updateDoc(doc(db, COLLECTION_NAME, neighbor.id), { order: currOrder }),
        ]);
      }
      await fetchGallery();
    } catch (err) {
      setFeedback({ type: "error", text: `Could not reorder item: ${err.message}` });
    }
  };

  const handleRestoreDefaults = async () => {
    if (
      !window.confirm(
        "Import any missing original items from glossix_media.json into Glossix Gallery? Existing items will not be duplicated."
      )
    ) {
      return;
    }

    setSubmitting(true);
    try {
      await markInitialized();
      const existingUrls = new Set(items.map((it) => it.url));
      let nextOrder =
        items.reduce((max, it) => Math.max(max, Number(it.order ?? 0)), 0) + 10;
      let addedCount = 0;

      for (const raw of defaultGlossixMedia) {
        if (!existingUrls.has(raw.url)) {
          await addDoc(collection(db, COLLECTION_NAME), {
            url: raw.url,
            type: raw.type || inferTypeFromUrl(raw.url),
            filename: raw.filename || "",
            title: raw.title || "",
            publicId: extractCloudinaryPublicId(raw.url),
            hasAudio: Boolean(raw.hasAudio),
            order: nextOrder,
            createdAt: serverTimestamp(),
          });
          nextOrder += 10;
          addedCount += 1;
        }
      }

      setFeedback({
        type: "success",
        text:
          addedCount > 0
            ? `Restored ${addedCount} missing default media item(s).`
            : "All default items are already present in Glossix Gallery.",
      });
      await fetchGallery();
    } catch (err) {
      setFeedback({ type: "error", text: `Restore failed: ${err.message}` });
    } finally {
      setSubmitting(false);
    }
  };

  const counts = useMemo(() => {
    const videos = items.filter((it) => it.type === "video").length;
    const images = items.filter((it) => it.type !== "video").length;
    return { total: items.length, videos, images };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter === "video" && item.type !== "video") return false;
      if (typeFilter === "image" && item.type === "video") return false;
      if (!q) return true;
      return (
        (item.title || "").toLowerCase().includes(q) ||
        (item.filename || "").toLowerCase().includes(q) ||
        (item.url || "").toLowerCase().includes(q)
      );
    });
  }, [items, typeFilter, searchQuery]);

  const inputStyle = {
    width: "100%",
    padding: "0.75rem 0.9rem",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "0.95rem",
    color: "#111827",
    background: "#fff",
    boxSizing: "border-box",
  };

  return (
    <div>
      <div
        className={styles.pageHeader}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 className={styles.pageTitle}>Manage Glossix Gallery</h1>
          <p style={{ color: "#64748b", marginTop: "0.25rem", fontSize: "0.92rem" }}>
            {counts.total} items live ({counts.videos} videos, {counts.images} photos) shown in the
            &quot;Glossix Gallery&quot; tab on Recent Projects.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleRestoreDefaults}
            disabled={submitting}
            className={styles.btnSecondary}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
          >
            <FiRefreshCw /> Sync Defaults
          </button>
          <a
            href="/recent-projects"
            target="_blank"
            rel="noreferrer"
            className={styles.btnSecondary}
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}
          >
            Preview Live Page →
          </a>
        </div>
      </div>

      {feedback.text && (
        <div
          style={{
            marginBottom: "1.25rem",
            padding: "0.9rem 1.15rem",
            borderRadius: "8px",
            fontWeight: 500,
            background: feedback.type === "error" ? "#fee2e2" : "#dcfce7",
            color: feedback.type === "error" ? "#991b1b" : "#166534",
            border: `1px solid ${feedback.type === "error" ? "#fca5a5" : "#86efac"}`,
          }}
        >
          {feedback.text}
        </div>
      )}

      <div
        style={{
          marginBottom: "1.25rem",
          padding: "0.9rem 1.15rem",
          borderRadius: "10px",
          background: "#fffbeb",
          border: "1px solid #fcd34d",
          color: "#78350f",
          fontSize: "0.86rem",
          lineHeight: 1.55,
        }}
      >
        <strong>Upload &amp; SEO Tip:</strong> Always fill crisp <strong>Title</strong>, <strong>Category</strong>, and <strong>City</strong> below — every video uploaded here automatically gets its own Google-indexable watch page (<code>/project-video/...</code>) and joins <code>/video-sitemap.xml</code>. For raw 4K camera files larger than 20 MB, compress to 720p first to save Cloudinary storage.
      </div>

      <div className={styles.twoColGrid}>
        {/* Left: Add / Edit Form */}
        <div className={styles.card}>
          <h3 style={{ color: "#1e293b", marginBottom: "0.5rem" }}>
            {editingItem ? "Edit Gallery Item" : "Add Photos or Videos"}
          </h3>
          <p style={{ fontSize: "0.88rem", color: "#64748b", marginBottom: "1.25rem" }}>
            {editingItem
              ? "Update title, media file, display order, or audio setting."
              : "Upload images or HD videos directly (multiple files supported)."}
          </p>

          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                SEO Title / Caption *
              </label>
              <input
                type="text"
                placeholder="e.g., Modular Kitchen Walkthrough in Noida Sector 75"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div className={styles.formGroup}>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                  Room / Category
                </label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                  Project City / Area
                </label>
                <select value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle}>
                  {GALLERY_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                Google Search Description (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Briefly describe materials, society/sector & design highlights for Google Video Search..."
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div className={styles.formGroup}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                {editingItem ? "Replace Media File (Optional)" : "Upload Image / Video Files *"}
              </label>
              <div
                style={{
                  border: "1.5px dashed #cbd5e1",
                  borderRadius: "10px",
                  padding: "1rem",
                  background: "#f8fafc",
                }}
              >
                <input
                  key={fileInputKey}
                  type="file"
                  accept="image/*,video/*"
                  multiple={!editingItem}
                  onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                  style={{ width: "100%", fontSize: "0.9rem" }}
                />
                {selectedFiles.length > 0 && (
                  <div style={{ marginTop: "0.6rem", fontSize: "0.84rem", color: "#0f766e", fontWeight: 600 }}>
                    <FiUploadCloud style={{ verticalAlign: "middle", marginRight: "0.35rem" }} />
                    Selected {selectedFiles.length} file(s):{" "}
                    {selectedFiles.map((f) => f.name).join(", ")}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                Media URL {editingItem ? "(Editable)" : "(Or paste external URL instead of uploading)"}
              </label>
              <input
                type="url"
                placeholder="https://res.cloudinary.com/..."
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div className={styles.formGroup}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                Media Type
              </label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value)}
                style={inputStyle}
              >
                <option value="auto">Auto-detect from file/URL</option>
                <option value="video">Video</option>
                <option value="image">Image / Photo</option>
              </select>
            </div>

            {editingItem && (
              <div className={styles.formGroup}>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.4rem", color: "#334155" }}>
                  Display Order (Lower appears first)
                </label>
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  style={inputStyle}
                />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.25rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.55rem", cursor: "pointer", fontSize: "0.92rem", color: "#334155" }}>
                <input
                  type="checkbox"
                  checked={hasAudio}
                  onChange={(e) => setHasAudio(e.target.checked)}
                />
                <span>Allow sound playback when opened fullscreen (for music-scored videos)</span>
              </label>

              {!editingItem && (
                <label style={{ display: "flex", alignItems: "center", gap: "0.55rem", cursor: "pointer", fontSize: "0.92rem", color: "#334155" }}>
                  <input
                    type="checkbox"
                    checked={placeFirst}
                    onChange={(e) => setPlaceFirst(e.target.checked)}
                  />
                  <span>Show at the top of Glossix Gallery (Featured first)</span>
                </label>
              )}
            </div>

            {uploadStatus && (
              <p style={{ fontSize: "0.88rem", color: "#b45309", marginBottom: "0.75rem", fontWeight: 600 }}>
                {uploadStatus}
              </p>
            )}

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button type="submit" disabled={submitting} className={styles.btnPrimary} style={{ flex: 1 }}>
                {submitting
                  ? "Saving..."
                  : editingItem
                  ? "Update Gallery Item"
                  : "Upload & Add to Gallery"}
              </button>
              {editingItem && (
                <button type="button" onClick={resetForm} className={styles.btnSecondary}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right: Existing Media Manager */}
        <div className={styles.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "0.75rem",
              flexWrap: "wrap",
              marginBottom: "1rem",
            }}
          >
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              {[
                { key: "all", label: `All (${counts.total})` },
                { key: "video", label: `Videos (${counts.videos})` },
                { key: "image", label: `Photos (${counts.images})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTypeFilter(tab.key)}
                  style={{
                    padding: "0.45rem 0.9rem",
                    borderRadius: "999px",
                    border: "1px solid #d4af37",
                    background: typeFilter === tab.key ? "#0d1825" : "#fff",
                    color: typeFilter === tab.key ? "#fff" : "#0d1825",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ position: "relative", minWidth: "210px", flex: "1 1 210px", maxWidth: "280px" }}>
              <FiSearch
                style={{
                  position: "absolute",
                  left: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                type="text"
                placeholder="Search title or filename..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ ...inputStyle, paddingLeft: "2rem", paddingTop: "0.48rem", paddingBottom: "0.48rem" }}
              />
            </div>
          </div>

          {loading ? (
            <p style={{ color: "#64748b", padding: "2rem 0", textAlign: "center" }}>
              Loading Glossix Gallery items...
            </p>
          ) : filteredItems.length === 0 ? (
            <p style={{ color: "#64748b", padding: "2rem 0", textAlign: "center" }}>
              No items match your current filter.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "1rem",
              }}
            >
              {filteredItems.map((item) => {
                const indexInAll = items.findIndex((x) => x.id === item.id);
                const isVideo = item.type === "video";
                const displayName = item.title || item.filename || (isVideo ? "Video Clip" : "Photo");

                return (
                  <div
                    key={item.id}
                    style={{
                      border: editingItem?.id === item.id ? "2px solid #d4af37" : "1px solid #e2e8f0",
                      borderRadius: "10px",
                      overflow: "hidden",
                      background: "#f8fafc",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div style={{ position: "relative", height: "190px", background: "#0d1825" }}>
                      {isVideo ? (
                        <video
                          src={getOptimizedVideoUrl(item.url, {
                            isEditedShowcase: Boolean(item.isEditedShowcase),
                            rawPhoneUpload: Boolean(item.rawPhoneUpload),
                          })}
                          poster={getCloudinaryVideoPosterUrl(item.url, 480) || undefined}
                          controls
                          muted={!item.hasAudio}
                          playsInline
                          preload="none"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <img
                          src={getOptimizedImageUrl(item.url, 480)}
                          alt={displayName}
                          loading="lazy"
                          decoding="async"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      )}

                      <span
                        style={{
                          position: "absolute",
                          top: "8px",
                          left: "8px",
                          background: "rgba(13, 24, 37, 0.85)",
                          color: "#f3d082",
                          padding: "0.2rem 0.55rem",
                          borderRadius: "999px",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        {isVideo ? <FiFilm /> : <FiImage />}
                        {isVideo ? "VIDEO" : "PHOTO"} #{indexInAll + 1}
                      </span>
                    </div>

                    <div style={{ padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.55rem", flex: 1 }}>
                      <div
                        title={displayName}
                        style={{
                          fontSize: "0.88rem",
                          fontWeight: 600,
                          color: "#1e293b",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {displayName}
                      </div>

                      {(item.category || item.location) && (
                        <div style={{ fontSize: "0.73rem", color: "#64748b", fontWeight: 500 }}>
                          {[item.location, item.category].filter(Boolean).join(" • ")}
                        </div>
                      )}

                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", alignItems: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleMoveItem(indexInAll, "up")}
                          disabled={indexInAll === 0}
                          title="Move Up"
                          style={{
                            padding: "0.3rem 0.45rem",
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            background: "#fff",
                            cursor: indexInAll === 0 ? "not-allowed" : "pointer",
                            opacity: indexInAll === 0 ? 0.45 : 1,
                          }}
                        >
                          <FiArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItem(indexInAll, "down")}
                          disabled={indexInAll === items.length - 1}
                          title="Move Down"
                          style={{
                            padding: "0.3rem 0.45rem",
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            background: "#fff",
                            cursor: indexInAll === items.length - 1 ? "not-allowed" : "pointer",
                            opacity: indexInAll === items.length - 1 ? 0.45 : 1,
                          }}
                        >
                          <FiArrowDown size={13} />
                        </button>
                        {indexInAll > 0 && (
                          <button
                            type="button"
                            onClick={() => handleMoveItem(indexInAll, "top")}
                            title="Pin to First"
                            style={{
                              padding: "0.26rem 0.5rem",
                              borderRadius: "6px",
                              border: "1px solid #d4af37",
                              background: "#fffbeb",
                              color: "#92400e",
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Top
                          </button>
                        )}
                        {isVideo && (
                          <button
                            type="button"
                            onClick={() => handleToggleAudio(item)}
                            title={item.hasAudio ? "Audio enabled in modal (click to mute)" : "Muted in modal (click to enable sound)"}
                            style={{
                              marginLeft: "auto",
                              padding: "0.28rem 0.5rem",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              background: item.hasAudio ? "#ecfdf5" : "#f1f5f9",
                              color: item.hasAudio ? "#065f46" : "#64748b",
                              fontSize: "0.74rem",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.25rem",
                              cursor: "pointer",
                            }}
                          >
                            {item.hasAudio ? <FiVolume2 size={13} /> : <FiVolumeX size={13} />}
                            {item.hasAudio ? "Audio" : "Muted"}
                          </button>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "0.45rem", marginTop: "auto", paddingTop: "0.25rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => handleEditClick(item)}
                          style={{
                            flex: 1,
                            padding: "0.45rem 0.6rem",
                            borderRadius: "6px",
                            border: "1px solid #0d1825",
                            background: "#fff",
                            color: "#0d1825",
                            fontWeight: 600,
                            fontSize: "0.82rem",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <FiEdit2 size={13} /> Edit
                        </button>
                        {isVideo && item.id && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const shareUrl = `https://www.glossixdesign.in/project-video/${item.id}`;
                                navigator.clipboard?.writeText(shareUrl);
                                setCopiedId(item.id);
                                setTimeout(() => setCopiedId(""), 1800);
                              }}
                              title="Copy Shareable SEO Watch URL"
                              style={{
                                padding: "0.45rem 0.55rem",
                                borderRadius: "6px",
                                border: "1px solid #b98e46",
                                background: copiedId === item.id ? "#fef3c7" : "#fffbeb",
                                color: "#92400e",
                                fontWeight: 600,
                                fontSize: "0.75rem",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                              }}
                            >
                              <FiCopy size={12} /> {copiedId === item.id ? "Copied" : "Link"}
                            </button>
                            <a
                              href={`/project-video/${item.id}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Open Video Watch Page"
                              style={{
                                padding: "0.45rem 0.55rem",
                                borderRadius: "6px",
                                border: "1px solid #cbd5e1",
                                background: "#fff",
                                color: "#0d1825",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                textDecoration: "none",
                              }}
                            >
                              <FiExternalLink size={13} />
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          style={{
                            padding: "0.45rem 0.65rem",
                            borderRadius: "6px",
                            border: "1px solid #ef4444",
                            background: "#fef2f2",
                            color: "#dc2626",
                            fontWeight: 600,
                            fontSize: "0.82rem",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Delete item"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
