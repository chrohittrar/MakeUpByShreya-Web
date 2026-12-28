import Box from "@mui/material/Box";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ImagePlus, Trash2 } from "lucide-react";
import AccountControl from "../components/AccountControl";
import { isSupabaseConfigured, supabase } from "../utils/supabase";
import {
  deletePortfolioPhoto,
  listPortfolioPhotos,
  listSiteImages,
  replaceSiteImage,
  deleteSiteImage,
  savePortfolioPhotoOrder,
  uploadPortfolioPhoto,
  type PortfolioCategory,
  type PortfolioPhoto,
  type SiteImage,
  type SiteImageSlot,
} from "../utils/portfolio-photos";
import { siteImageFallbacks } from "../utils/site-image-fallbacks";
import "./photo-manager.css";

const siteSlots: { id: SiteImageSlot; label: string }[] = [
  { id: "home-hero", label: "Home page hero" },
  { id: "about", label: "About page portrait" },
  { id: "classes", label: "Classes page image" },
  { id: "service-bridal", label: "Bridal service" },
  { id: "service-engagement", label: "Engagement service" },
  { id: "service-party", label: "Party service" },
  { id: "showcase-1", label: "Showcase image 1 (also used in Explore More)" },
  { id: "showcase-2", label: "Showcase image 2" },
  { id: "showcase-3", label: "Showcase image 3" },
  { id: "showcase-4", label: "Showcase image 4" },
];
const validImage = (file: File) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size > 0 && file.size <= 10 * 1024 * 1024;
const invalidImageMessage = "Choose a JPEG, PNG or WebP image no larger than 10 MB. HEIC images must be converted to a supported format first.";
const messageFor = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Please try again.";

const PhotoManager = () => {
  const currentUser = useRef<string | null>(null);
  const authVersion = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const siteFileInput = useRef<HTMLInputElement>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [photos, setPhotos] = useState<PortfolioPhoto[]>([]);
  const [siteImages, setSiteImages] = useState<SiteImage[]>([]);
  const [siteSlot, setSiteSlot] = useState<SiteImageSlot>("home-hero");
  const [siteFile, setSiteFile] = useState<File | null>(null);
  const [siteLoading, setSiteLoading] = useState(false);
  const [siteLoadFailed, setSiteLoadFailed] = useState(false);
  const [siteAttempt, setSiteAttempt] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState<PortfolioCategory>("Bridal");
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const previous = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const meta = previous || document.createElement("meta");
    const oldContent = meta.content;
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    if (!previous) document.head.appendChild(meta);
    return () => { if (previous) meta.content = oldContent; else meta.remove(); };
  }, []);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let active = true;
    let authChanged = false;
    const applyUser = (next: string | null) => {
      if (currentUser.current !== next) {
        currentUser.current = next;
        authVersion.current += 1;
        setPhotos([]); setSiteImages([]); setFile(null); setSiteFile(null); setPassword("");
        if (fileInput.current) fileInput.current.value = "";
        if (siteFileInput.current) siteFileInput.current.value = "";
        setBusy(false); setSavingOrder(false); setLoading(Boolean(next)); setSiteLoading(Boolean(next)); setLoadFailed(false); setSiteLoadFailed(false);
        setError(""); setNotice("");
      }
      setUserId(next); setAuthReady(true);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authChanged = true;
      if (active) applyUser(session?.user.id ?? null);
    });
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active || authChanged) return;
      if (sessionError) setError(messageFor(sessionError));
      applyUser(data.session?.user.id ?? null);
    }).catch((err: unknown) => {
      if (!active || authChanged) return;
      setError(messageFor(err)); setAuthReady(true);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let active = true;
    if (!userId) { setLoading(false); return () => { active = false; }; }
    const version = authVersion.current;
    const isCurrent = () => active && currentUser.current === userId && authVersion.current === version;
    setLoading(true); setLoadFailed(false); setError("");
    listPortfolioPhotos().then((items) => { if (isCurrent()) setPhotos(items); })
      .catch((err) => { if (isCurrent()) { setError(messageFor(err)); setLoadFailed(true); } })
      .finally(() => { if (isCurrent()) setLoading(false); });
    return () => { active = false; };
  }, [userId, attempt]);

  useEffect(() => {
    let active = true;
    if (!userId) { setSiteLoading(false); return () => { active = false; }; }
    const version = authVersion.current;
    const isCurrent = () => active && currentUser.current === userId && authVersion.current === version;
    setSiteLoading(true); setSiteLoadFailed(false);
    listSiteImages().then((items) => { if (isCurrent()) setSiteImages(items); })
      .catch((err) => { if (isCurrent()) { setError(messageFor(err)); setSiteLoadFailed(true); } })
      .finally(() => { if (isCurrent()) setSiteLoading(false); });
    return () => { active = false; };
  }, [userId, siteAttempt]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const version = authVersion.current;
    const isCurrent = () => authVersion.current === version;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw signInError;
      if (isCurrent()) setPassword("");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const owner = currentUser.current;
    const version = authVersion.current;
    const isCurrent = () => currentUser.current === owner && authVersion.current === version;
    if (!owner || !file) return;
    if (!validImage(file)) { setError(invalidImageMessage); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const photo = await uploadPortfolioPhoto(file, category, owner);
      if (!isCurrent()) return;
      setPhotos((current) => [photo, ...current]);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setNotice("Photo uploaded to the public portfolio.");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const remove = async (photo: PortfolioPhoto) => {
    const owner = currentUser.current;
    const version = authVersion.current;
    const isCurrent = () => currentUser.current === owner && authVersion.current === version;
    if (!owner || !window.confirm("Remove this photo from the public portfolio?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await deletePortfolioPhoto(photo.path, owner);
      if (!isCurrent()) return;
      setPhotos((current) => current.filter((item) => item.path !== photo.path));
      setNotice("Photo removed from the portfolio.");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const movePhoto = async (from: number, to: number) => {
    const owner = currentUser.current;
    const version = authVersion.current;
    const isCurrent = () => currentUser.current === owner && authVersion.current === version;
    if (!owner || busy || from === to || to < 0 || to >= photos.length) return;
    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);
    setBusy(true); setSavingOrder(true); setError(""); setNotice("");
    try {
      await savePortfolioPhotoOrder(next, owner);
      if (!isCurrent()) return;
      setPhotos(next);
      setNotice(`Photo moved to position ${to + 1}. The portfolio order has been saved.`);
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) { setBusy(false); setSavingOrder(false); } }
  };

  const replaceSite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const owner = currentUser.current;
    const version = authVersion.current;
    const isCurrent = () => currentUser.current === owner && authVersion.current === version;
    if (!owner || !siteFile) return;
    if (!validImage(siteFile)) { setError(invalidImageMessage); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const { image, warning } = await replaceSiteImage(siteFile, siteSlot, owner);
      if (!isCurrent()) return;
      setSiteImages((current) => [...current.filter((item) => item.slot !== image.slot), image]);
      setSiteFile(null);
      if (siteFileInput.current) siteFileInput.current.value = "";
      setNotice(warning ? `Image updated. ${warning}` : "Website image updated and visible publicly.");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const resetSite = async () => {
    const owner = currentUser.current;
    const version = authVersion.current;
    const isCurrent = () => currentUser.current === owner && authVersion.current === version;
    if (!owner || !window.confirm("Remove this image? This section will show a placeholder until you upload another photo.")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await deleteSiteImage(siteSlot, owner);
      if (!isCurrent()) return;
      setSiteImages((current) => current.filter((item) => item.slot !== siteSlot));
      setNotice("Website image removed. This section now shows a placeholder.");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const selectedSiteImage = siteImages.find((item) => item.slot === siteSlot);
  const selectedSiteLabel = siteSlots.find((slot) => slot.id === siteSlot)?.label ?? "Website image";

  return (
    <Box className="photo-manager">
      <Box component="header" className="photo-manager-toolbar">
        <Link to="/admin-services"><ArrowLeft size={16} /> Back to tools</Link>
        <span>Personal workspace</span>
        <AccountControl disabled={busy} onPendingChange={setBusy} />
      </Box>
      <Box component="main" className="photo-manager-wrap">
        <Box className="photo-manager-intro"><p className="photo-manager-eyebrow">Your website</p><h1>Share your <em>work.</em></h1><p>Manage your website and portfolio photos in one place.</p></Box>
        {error && <p className="photo-manager-message is-error" role="alert">{error}</p>}
        {notice && <p className="photo-manager-message is-success" role="status">{notice}</p>}
        {!isSupabaseConfigured ? <p className="photo-manager-note"><strong>Setup required.</strong> Configure Supabase, portfolio storage and the owner account before signing in.</p> :
          !authReady ? <p className="photo-manager-note" role="status">Checking your account…</p> :
          !userId ? <Box component="section" className="photo-manager-panel photo-manager-auth"><p className="photo-manager-eyebrow">Private workspace</p><h2>Sign in</h2><p>Use your owner account to manage portfolio photos.</p><form onSubmit={signIn}>
            <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
            <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
            <button className="photo-manager-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          </form></Box> : <>
            <p className="photo-manager-note"><strong>Photos you upload are public</strong> and appear on the website. Empty website sections show placeholders until you add photos.</p>
            <Box component="section" className="photo-manager-panel photo-manager-site"><p className="photo-manager-eyebrow">Across your website</p><h2>Website images</h2><p>Choose a section to add or replace its photo. Removing a photo leaves a placeholder until you upload another.</p>
              {siteLoading ? <Box className="photo-manager-empty">Loading website images…</Box> : siteLoadFailed ? <Box className="photo-manager-empty">Website images could not be loaded.<br /><button type="button" onClick={() => { setError(""); setSiteAttempt((value) => value + 1); }}>Try again</button></Box> : <Box className="photo-manager-site-layout">
                <Box className="photo-manager-site-preview">{selectedSiteImage ? <img key={selectedSiteImage.path} src={selectedSiteImage.url} alt={`Current image for ${selectedSiteLabel}`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = siteImageFallbacks[siteSlot]; event.currentTarget.alt = `Image unavailable for ${selectedSiteLabel}`; }} /> : <Box className="photo-manager-site-placeholder">No photo added yet</Box>}<p>{selectedSiteLabel} · {selectedSiteImage ? "Uploaded photo" : "Empty"}</p></Box>
                <form onSubmit={replaceSite}>
                  <label>Website section<select value={siteSlot} onChange={(event) => setSiteSlot(event.target.value as SiteImageSlot)}>{siteSlots.map((slot) => <option value={slot.id} key={slot.id}>{slot.label}</option>)}</select></label>
                  <label>New photo<input ref={siteFileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSiteFile(event.target.files?.[0] ?? null)} required /></label>
                  <p className="photo-manager-hint">JPEG, PNG or WebP, up to 10 MB. Convert HEIC photos to a supported format before uploading.</p>
                  <button className="photo-manager-primary" disabled={busy || !siteFile}><ImagePlus size={16} /> {busy ? "Working…" : selectedSiteImage ? "Replace image" : "Add image"}</button>
                  {selectedSiteImage && <button type="button" className="photo-manager-secondary" onClick={resetSite} disabled={busy}>Remove image</button>}
                </form>
              </Box>}
            </Box>
            <Box className="photo-manager-layout">
              <Box component="section" className="photo-manager-panel"><p className="photo-manager-eyebrow">Add to your gallery</p><h2>Upload a photo</h2><form onSubmit={upload}>
                <label>Photo<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)} required /></label>
                <p className="photo-manager-hint">JPEG, PNG or WebP, up to 10 MB. Convert HEIC photos to a supported format before uploading.</p>
                <label>Category<select value={category} onChange={(event) => setCategory(event.target.value as PortfolioCategory)}><option value="Bridal">Bridal</option><option value="Pre-Bridal">Pre-Bridal</option></select></label>
                <button className="photo-manager-primary" disabled={busy || loading || loadFailed || !file}><ImagePlus size={16} /> {busy ? "Working…" : "Upload photo"}</button>
              </form></Box>
              <Box component="section" aria-label="Uploaded portfolio photos"><Box className="photo-manager-section-head"><Box><p className="photo-manager-eyebrow">Your gallery</p><h2>Uploaded photos</h2></Box>{!loading && !loadFailed && <span>{photos.length} {photos.length === 1 ? "photo" : "photos"}</span>}</Box>
                {!loading && !loadFailed && photos.length > 0 && <p className="photo-manager-order-help" role="status">{savingOrder ? "Saving photo order…" : "Choose a position for any photo to change its order on the portfolio. New uploads appear first."}</p>}
                {loading ? <Box className="photo-manager-empty">Loading photos…</Box> : loadFailed ? <Box className="photo-manager-empty">Photos could not be loaded.<br /><button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></Box> : photos.length ? <Box className="photo-manager-grid">{photos.map((photo, index) => <Box component="article" className="photo-manager-card" key={photo.path}><img src={photo.url} alt={`${photo.category} portfolio`} loading="lazy" /><Box className="photo-manager-card-details"><span>{photo.category}</span><button type="button" onClick={() => remove(photo)} disabled={busy} aria-label={`Delete ${photo.category} photo at position ${index + 1}`}><Trash2 size={15} /> Delete</button></Box><Box className="photo-manager-card-order"><label htmlFor={`photo-position-${index}`}>Position</label><select id={`photo-position-${index}`} aria-label={`Position for ${photo.category} photo, currently ${index + 1} of ${photos.length}`} value={index} disabled={busy} onChange={(event) => void movePhoto(index, Number(event.target.value))}>{photos.map((item, position) => <option value={position} key={item.path}>{position + 1}</option>)}</select></Box></Box>)}</Box> : <Box className="photo-manager-empty">Your uploaded photos will appear here.</Box>}
              </Box>
            </Box>
          </>}
      </Box>
    </Box>
  );
};

export default PhotoManager;
