"use strict";

const STORAGE_KEY = "vidcv_profile_v2";
const MAX_SHARE_LENGTH = 1800;

const defaultProfile = {
  name: "",
  title: "",
  tagline: "",
  bio: "",
  email: "",
  phone: "",
  location: "",
  videoUrl: "",
  linkedin: "",
  portfolio: "",
  github: "",
  skills: "",
  highlights: "",
  accentColor: "#6a5cff",
};

const exampleProfile = {
  name: "Aisha Khan",
  title: "Product Designer & Storytelling Mentor",
  tagline: "I turn complex ideas into simple, lovable product experiences.",
  bio: "I design intuitive digital products and help startups present ideas with clarity. I focus on user-first decisions, measurable outcomes, and inclusive design.",
  email: "aisha@vidcv.dev",
  phone: "+44 7700 900111",
  location: "London, UK",
  videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
  linkedin: "https://www.linkedin.com/in/aishakhan",
  portfolio: "https://aishakhan.design",
  github: "https://github.com/aishakhan",
  skills: "Figma, UX Research, Design Systems, Public Speaking, AI Prototyping",
  highlights:
    "Designed a fintech onboarding flow that improved completion by 29%.\nLed design for 3 zero-to-one SaaS products.\nMentored 40+ junior designers in community programs.",
  accentColor: "#6a5cff",
};

const form = document.querySelector("#builderForm");
const previewCard = document.querySelector("#cvCard");
const shareLinkInput = document.querySelector("#shareLink");
const statusText = document.querySelector("#statusText");
const exampleButton = document.querySelector("#exampleBtn");
const resetButton = document.querySelector("#resetBtn");
const shareButton = document.querySelector("#shareBtn");
const copyButton = document.querySelector("#copyBtn");
const yearNode = document.querySelector("#year");
const videoFileInput = form.elements.namedItem("videoFile");

let uploadedVideoObjectUrl = "";

function sanitizeHTML(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeInput(value) {
  return String(value || "").trim();
}

function getProfileFromForm() {
  const data = new FormData(form);
  return {
    name: normalizeInput(data.get("name")),
    title: normalizeInput(data.get("title")),
    tagline: normalizeInput(data.get("tagline")),
    bio: normalizeInput(data.get("bio")),
    email: normalizeInput(data.get("email")),
    phone: normalizeInput(data.get("phone")),
    location: normalizeInput(data.get("location")),
    videoUrl: normalizeInput(data.get("videoUrl")),
    linkedin: normalizeInput(data.get("linkedin")),
    portfolio: normalizeInput(data.get("portfolio")),
    github: normalizeInput(data.get("github")),
    skills: normalizeInput(data.get("skills")),
    highlights: normalizeInput(data.get("highlights")),
    accentColor: normalizeInput(data.get("accentColor")) || defaultProfile.accentColor,
  };
}

function applyProfileToForm(profile) {
  Object.entries(profile).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field) {
      field.value = value;
    }
  });
}

function setStatus(message, tone = "info") {
  statusText.textContent = message;
  statusText.dataset.tone = tone;
}

function safeUrl(url) {
  if (!url) {
    return "";
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch (_error) {
    return "";
  }
}

function getYouTubeId(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    if (host.includes("youtu.be")) {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (host.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/")[2] || "";
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/")[2] || "";
      }
      return parsed.searchParams.get("v") || "";
    }
  } catch (_error) {
    return "";
  }

  return "";
}

function getVimeoId(url) {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.toLowerCase().includes("vimeo.com")) {
      return "";
    }
    const idMatch = parsed.pathname.match(/\/(\d+)/);
    return idMatch ? idMatch[1] : "";
  } catch (_error) {
    return "";
  }
}

function getVideoSource(videoUrl) {
  const validUrl = safeUrl(videoUrl);
  if (!validUrl) {
    return { type: "empty", src: "" };
  }

  const youtubeId = getYouTubeId(validUrl);
  if (youtubeId) {
    return {
      type: "embed",
      src: `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}`,
    };
  }

  const vimeoId = getVimeoId(validUrl);
  if (vimeoId) {
    return {
      type: "embed",
      src: `https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}`,
    };
  }

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(validUrl)) {
    return { type: "video", src: validUrl };
  }

  return { type: "link", src: validUrl };
}

function renderVideoSection(profile) {
  if (uploadedVideoObjectUrl) {
    return `
      <div class="cv-video">
        <video controls preload="metadata" src="${sanitizeHTML(uploadedVideoObjectUrl)}"></video>
      </div>
    `;
  }

  const source = getVideoSource(profile.videoUrl);
  if (source.type === "embed") {
    return `
      <div class="cv-video">
        <iframe
          src="${sanitizeHTML(source.src)}"
          title="Video CV preview"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        ></iframe>
      </div>
    `;
  }

  if (source.type === "video") {
    return `
      <div class="cv-video">
        <video controls preload="metadata" src="${sanitizeHTML(source.src)}"></video>
      </div>
    `;
  }

  if (source.type === "link") {
    return `
      <div class="cv-video">
        <div class="cv-video__placeholder">
          <p>
            External video link provided.<br />
            <a href="${sanitizeHTML(source.src)}" target="_blank" rel="noopener noreferrer">Open video in new tab</a>
          </p>
        </div>
      </div>
    `;
  }

  return `
    <div class="cv-video">
      <div class="cv-video__placeholder">
        Add your YouTube, Vimeo, or video URL to preview your introduction here.
      </div>
    </div>
  `;
}

function renderListFromComma(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => `<li>${sanitizeHTML(item)}</li>`)
    .join("");
}

function renderListFromLines(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => `<li>${sanitizeHTML(item)}</li>`)
    .join("");
}

function renderContactLinks(profile) {
  const links = [
    { label: "LinkedIn", value: profile.linkedin },
    { label: "Portfolio", value: profile.portfolio },
    { label: "GitHub", value: profile.github },
  ]
    .map((item) => ({ ...item, value: safeUrl(item.value) }))
    .filter((item) => item.value);

  if (links.length === 0) {
    return "";
  }

  return links
    .map(
      (item) =>
        `<li><a href="${sanitizeHTML(item.value)}" target="_blank" rel="noopener noreferrer">${sanitizeHTML(item.label)}</a></li>`
    )
    .join("");
}

function renderPreview(profile) {
  const displayName = profile.name || "Your Name";
  const displayTitle = profile.title || "Your Professional Title";
  const displayTagline = profile.tagline || "Create a focused video CV that tells your story clearly.";
  const displayBio =
    profile.bio || "Write a short intro that explains who you are, what you do, and what impact you create.";
  const skillItems = renderListFromComma(profile.skills);
  const highlightItems = renderListFromLines(profile.highlights);
  const linkItems = renderContactLinks(profile);
  const email = sanitizeHTML(profile.email);
  const phone = sanitizeHTML(profile.phone);
  const location = sanitizeHTML(profile.location || "Remote");

  previewCard.style.setProperty("--accent", profile.accentColor || defaultProfile.accentColor);
  previewCard.innerHTML = `
    <div class="cv-banner">
      <h4>${sanitizeHTML(displayName)}</h4>
      <p>${sanitizeHTML(displayTitle)} · ${location}</p>
    </div>
    <div class="cv-content">
      ${renderVideoSection(profile)}
      <p class="cv-bio">${sanitizeHTML(displayTagline)}</p>
      <p class="cv-bio">${sanitizeHTML(displayBio)}</p>

      <ul class="cv-meta">
        ${email ? `<li>Email: ${email}</li>` : ""}
        ${phone ? `<li>Phone: ${phone}</li>` : ""}
        ${linkItems}
      </ul>

      <section class="cv-section">
        <h5>Career Highlights</h5>
        ${
          highlightItems
            ? `<ul class="highlight-list">${highlightItems}</ul>`
            : `<p class="empty-note">Add 2-3 measurable achievements recruiters can quickly scan.</p>`
        }
      </section>

      <section class="cv-section">
        <h5>Skills</h5>
        ${
          skillItems
            ? `<ul class="tag-list">${skillItems}</ul>`
            : `<p class="empty-note">List your strongest skills separated by commas.</p>`
        }
      </section>
    </div>
  `;
}

function persistProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (_error) {
    setStatus("Autosave failed in this browser.", "warning");
  }
}

function readStoredProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return { ...defaultProfile, ...parsed };
  } catch (_error) {
    return null;
  }
}

function encodeSharePayload(profile) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(profile))));
}

function decodeSharePayload(encoded) {
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return { ...defaultProfile, ...parsed };
  } catch (_error) {
    return null;
  }
}

function clearUploadedVideo() {
  if (uploadedVideoObjectUrl) {
    URL.revokeObjectURL(uploadedVideoObjectUrl);
    uploadedVideoObjectUrl = "";
  }
}

function handleFormUpdate(statusMessage = "Draft autosaved locally.") {
  const profile = getProfileFromForm();
  persistProfile(profile);
  renderPreview(profile);
  shareLinkInput.value = "";
  setStatus(statusMessage, "success");
}

function loadExample() {
  clearUploadedVideo();
  videoFileInput.value = "";
  applyProfileToForm(exampleProfile);
  handleFormUpdate("Example profile loaded. Customize it and make it yours.");
}

function resetForm() {
  clearUploadedVideo();
  form.reset();
  applyProfileToForm(defaultProfile);
  videoFileInput.value = "";
  shareLinkInput.value = "";
  handleFormUpdate("Form reset. Start creating your VidCV.");
}

function generateShareLink() {
  const profile = getProfileFromForm();
  const encoded = encodeSharePayload(profile);
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("cv", encoded);
  const generated = url.toString();

  if (generated.length > MAX_SHARE_LENGTH) {
    setStatus("Profile is too long for one link. Shorten bio/highlights a bit.", "warning");
    return;
  }

  shareLinkInput.value = generated;
  setStatus("Share link generated. Send it in job applications.", "success");
}

async function copyShareLink() {
  if (!shareLinkInput.value) {
    setStatus("Generate a share link first.", "warning");
    return;
  }

  try {
    await navigator.clipboard.writeText(shareLinkInput.value);
    setStatus("Share link copied to clipboard.", "success");
  } catch (_error) {
    shareLinkInput.focus();
    shareLinkInput.select();
    setStatus("Copy failed. Press Ctrl/Cmd + C to copy manually.", "warning");
  }
}

function loadProfileFromShareLink() {
  const params = new URLSearchParams(window.location.search);
  const payload = params.get("cv");
  if (!payload) {
    return false;
  }

  const decoded = decodeSharePayload(payload);
  if (!decoded) {
    setStatus("This share link is invalid. Loading your local draft instead.", "warning");
    return false;
  }

  clearUploadedVideo();
  applyProfileToForm(decoded);
  persistProfile(decoded);
  renderPreview(decoded);
  setStatus("Loaded profile from shared link.", "success");
  return true;
}

function handleUploadedVideoChange() {
  clearUploadedVideo();
  const selected = videoFileInput.files && videoFileInput.files[0];
  if (!selected) {
    handleFormUpdate("Removed uploaded video.");
    return;
  }
  uploadedVideoObjectUrl = URL.createObjectURL(selected);
  handleFormUpdate("Local video uploaded for preview.");
}

function init() {
  yearNode.textContent = String(new Date().getFullYear());

  const loadedFromShare = loadProfileFromShareLink();
  if (!loadedFromShare) {
    const saved = readStoredProfile();
    applyProfileToForm(saved || defaultProfile);
    renderPreview(saved || defaultProfile);
  }

  form.addEventListener("input", () => handleFormUpdate());
  videoFileInput.addEventListener("change", handleUploadedVideoChange);
  exampleButton.addEventListener("click", loadExample);
  resetButton.addEventListener("click", resetForm);
  shareButton.addEventListener("click", generateShareLink);
  copyButton.addEventListener("click", copyShareLink);

  window.addEventListener("beforeunload", clearUploadedVideo);
}

init();
