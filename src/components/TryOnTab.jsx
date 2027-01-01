import React, { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/api.js";
import { supabase } from "../lib/supabase.js";
import { signStorageUrl } from "../lib/storage.js";
import { removeStorageObject } from "../lib/storageDelete.js";

export default function TryOnTab({ wardrobe, session, showNotification, compressImage, Icon, HelpTip, requireAiConsent }) {
  const [personPhoto, setPersonPhoto] = useState(null);
  const [selectedGarment, setSelectedGarment] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const personFileRef = useRef();

  useEffect(() => {
    if (!session) return;
    supabase.from("tryon_history").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setHistory(data);
    });
  }, [session?.user?.id]);

  const handlePersonFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const compressed = await compressImage(file, { maxDim: 1280, quality: 0.88 });
      setPersonPhoto(compressed);
    } catch (err) {
      showNotification("Couldn't read photo: " + err.message);
    }
  };

  const garmentsWithPhotos = wardrobe.filter((i) => i.image_url);

  const generateTryOn = async () => {
    if (!personPhoto || !selectedGarment) return;
    if (requireAiConsent && !(await requireAiConsent())) return;
    setGenerating(true);
    try {
      const garmentImage = await signStorageUrl("wardrobe-photos", selectedGarment.image_url);
      const status = await apiFetch("/api/fashn", {
        body: {
          model_name: "tryon-v1.6",
          inputs: {
            model_image: personPhoto,
            garment_image: garmentImage,
            category: "auto",
          },
        },
      });
      const resultUrl = status.output?.[0];
      if (!resultUrl) throw new Error("Try-on finished without an image. Please try again.");
      setResult(resultUrl);
      const { data: histRow } = await supabase.from("tryon_history").insert({
        user_id: session.user.id,
        garment_id: selectedGarment.id,
        result_image_url: resultUrl,
      }).select().single();
      if (histRow) setHistory((prev) => [histRow, ...prev]);
      showNotification("Try-on generated");
    } catch (err) {
      showNotification("Try-on failed: " + err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="tab-content">
      <div className="section-header">
        <h2 className="section-title">Virtual Try-On</h2>
        <p className="section-sub">See yourself wearing pieces from your wardrobe</p>
      </div>
      <div className="tryon-flow">
        <div className="tryon-step">
          <div className="step-number">1</div>
          <h3 className="step-title">
            Your photo
            <HelpTip label="How Try-On works">
              <strong>Best results:</strong> plain wall, full body in frame, fitted clothes, good lighting.
            </HelpTip>
          </h3>
          {personPhoto ? (
            <div className="person-preview">
              <img src={personPhoto} alt="You" />
              <button className="btn-ghost" onClick={() => setPersonPhoto(null)}>Replace</button>
            </div>
          ) : (
            <div className="upload-row upload-row-single">
              <button className="upload-card upload-card-primary" onClick={() => personFileRef.current?.click()}>
                <Icon.Camera />
                <div>
                  <div className="upload-title">Add a photo of yourself</div>
                  <div className="upload-sub">Camera or photo library</div>
                </div>
              </button>
              <input ref={personFileRef} type="file" accept="image/*" onChange={handlePersonFile} hidden />
            </div>
          )}
        </div>
        <div className="tryon-step">
          <div className="step-number">2</div>
          <h3 className="step-title">Pick a garment</h3>
          {garmentsWithPhotos.length === 0 ? (
            <p className="muted-note">Upload photos of wardrobe items to try them on.</p>
          ) : (
            <div className="garment-grid">
              {garmentsWithPhotos.map((item) => (
                <button
                  key={item.id}
                  className={`garment-card ${selectedGarment?.id === item.id ? "garment-selected" : ""}`}
                  onClick={() => setSelectedGarment(item)}
                >
                  <img src={item.image_url} alt={item.name} />
                  <div className="garment-name">{item.name}</div>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="tryon-step">
          <div className="step-number">3</div>
          <button
            className="btn-primary btn-large btn-full"
            onClick={generateTryOn}
            disabled={!personPhoto || !selectedGarment || generating}
          >
            {generating ? "Generating... (15-30s)" : <><Icon.Sparkle /> Try it on</>}
          </button>
        </div>
        {result && (
          <div className="tryon-result">
            <h3>Result</h3>
            <div className="before-after">
              <div><label>Before</label><img src={personPhoto} alt="Before" /></div>
              <div><label>After</label><img src={result} alt="After" /></div>
            </div>
          </div>
        )}
        {history.length > 0 && (
          <div className="tryon-history">
            <h3>Recent try-ons</h3>
            <div className="history-strip">
              {history.map((h) => (
                <div key={h.id} className="history-thumb-wrap">
                  <img
                    src={h.result_image_url}
                    alt=""
                    className="history-thumb"
                    onClick={() => setResult(h.result_image_url)}
                  />
                  <button
                    type="button"
                    className="history-delete"
                    onClick={async () => {
                      try {
                        const { error } = await supabase.from("tryon_history").delete().eq("id", h.id);
                        if (error) throw error;
                        try { await removeStorageObject("wardrobe-photos", h.result_image_url); } catch {}
                        setHistory((prev) => prev.filter((row) => row.id !== h.id));
                        if (result === h.result_image_url) setResult(null);
                        showNotification("Try-on deleted");
                      } catch (err) {
                        showNotification("Couldn't delete try-on: " + err.message);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
