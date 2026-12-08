/* Cinematic Scroll kit runtime (owner-supplied, 9 Dec 2026), typed for strict mode. */
/**
 * Dependency-free, native-window-scroll cinematic hero.
 * Keep the section untransformed, the sticky stage at top: 0, and its ancestors
 * out of independent scrolling containers. The poster, semantic h1 and real CTA
 * belong to the HTML; this runtime never creates or hides those elements.
 */
export type HeroMedia =
  | { type: "frames"; urls: readonly string[]; cacheSize?: number; concurrency?: number }
  | { type: "video"; src: string; fps?: number };

export interface HeroOptions {
  media: HeroMedia;
  header?: HTMLElement | null;
  focalPoint?: { x: number; y: number };
  smoothingMs?: number;
  headerThreshold?: number;
  startupTimeoutMs?: number;
}

export interface HeroState {
  state: "loading" | "ready" | "static" | "error";
  media: HeroMedia["type"];
  initialized: boolean;
  enhanced: boolean;
  static: boolean;
  motionEnabled: boolean;
  requestedMotionEnabled: boolean;
  reducedMotion: boolean;
  targetProgress: number;
  progress: number;
  displayedProgress: number | null;
  desiredFrame: number | null;
  displayedFrame: number | null;
  cachedFrames: number;
  pendingLoads: number;
  videoSeeking: boolean;
  active: boolean;
  overHero: boolean;
  error: string | null;
  destroyed: boolean;
}

export interface HeroController {
  destroy(): void;
  refresh(): void;
  setMotionEnabled(enabled: boolean): void;
  getState(): Readonly<HeroState>;
}

type Beat = { element: HTMLElement; enter: [number, number]; exit: [number, number] | null };
type PendingImage = { image: HTMLImageElement; timer: number; live: boolean };
const owners = new WeakMap<HTMLElement, HeroController>();
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const finite = (n: number | undefined, fallback: number) => Number.isFinite(n) ? n! : fallback;
const ease = (a: number, b: number, p: number) => {
  const t = a === b ? Number(p >= b) : clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The total number of loaded and in-flight images never exceeds the budget. */
class FrameBuffer {
  readonly cache = new Map<number, HTMLImageElement>();
  readonly pending = new Map<number, PendingImage>();
  private failed = new Set<number>();
  private closed = false;
  private budget: number;
  private parallel: number;
  private doc: Document;
  private win: Window;
  private urls: readonly string[];
  private timeout: number;

  constructor(doc: Document, win: Window, urls: readonly string[],
    media: Extract<HeroMedia, { type: "frames" }>, timeout: number) {
    this.doc = doc; this.win = win; this.urls = urls; this.timeout = timeout;
    this.budget = Math.min(urls.length, Math.round(clamp(finite(media.cacheSize, 12), 2, 48)));
    this.parallel = Math.min(this.budget, Math.round(clamp(finite(media.concurrency, 3), 1, 6)));
  }

  request(index: number, displayed: number | null): void {
    if (this.closed) return;
    const wanted: number[] = [index];
    for (let distance = 1; wanted.length < this.budget && distance < this.urls.length; distance++) {
      for (const n of [index + distance, index - distance]) {
        if (n >= 0 && n < this.urls.length && wanted.length < this.budget) wanted.push(n);
      }
    }
    // Keep the displayed image available to redraw after a resize.
    if (displayed !== null && !wanted.includes(displayed) && wanted.length === this.budget) wanted.pop();
    // Do not cancel moving targets: repeated scroll changes can otherwise starve
    // decoding forever. Finish the bounded in-flight work, then use the newest
    // priority list as soon as a slot becomes free.
    for (const n of wanted) {
      if (this.cache.has(n) || this.pending.has(n) || this.failed.has(n)) continue;
      if (this.pending.size >= this.parallel) break;
      if (this.cache.size + this.pending.size >= this.budget) {
        const candidates = [...this.cache.keys()].filter(k => k !== displayed && !wanted.includes(k));
        candidates.sort((a, b) => Math.abs(b - index) - Math.abs(a - index));
        if (!candidates.length) break;
        this.cache.delete(candidates[0]!);
      }
      this.load(n);
    }
  }

  nearest(index: number): number | null {
    let best: number | null = null;
    for (const n of this.cache.keys()) if (best === null || Math.abs(n - index) < Math.abs(best - index)) best = n;
    return best;
  }

  pause(): void { for (const [n, item] of this.pending) this.cancel(n, item); }
  destroy(): void { this.closed = true; this.pause(); this.cache.clear(); this.failed.clear(); }

  private cancel(n: number, item: PendingImage): void {
    item.live = false;
    this.win.clearTimeout(item.timer);
    item.image.onload = item.image.onerror = null;
    item.image.removeAttribute("src");
    this.pending.delete(n);
  }

  private load(n: number): void {
    const image = this.doc.createElement("img");
    image.decoding = "async";
    const item: PendingImage = { image, timer: 0, live: true };
    this.pending.set(n, item);
    const finish = (ok: boolean) => {
      if (!item.live || this.closed) return;
      item.live = false;
      this.win.clearTimeout(item.timer);
      image.onload = image.onerror = null;
      this.pending.delete(n);
      if (ok && image.naturalWidth > 0 && image.naturalHeight > 0) this.cache.set(n, image);
      else { this.failed.add(n); image.removeAttribute("src"); }
    };
    image.onload = () => {
      if (typeof image.decode === "function") image.decode().then(() => finish(true), () => finish(false));
      else finish(true);
    };
    image.onerror = () => finish(false);
    item.timer = this.win.setTimeout(() => finish(false), this.timeout);
    try { image.src = this.urls[n]!; } catch { finish(false); }
  }
}

/** Mount once per root. Destroy before replacing media or mounting again. */
export function mountScrollHero(root: HTMLElement, options: HeroOptions): HeroController {
  if (!root?.ownerDocument?.defaultView) throw new TypeError("mountScrollHero requires a browser element.");
  if (owners.has(root)) throw new Error("This hero is already mounted; destroy its controller before remounting.");
  const doc = root.ownerDocument, win = doc.defaultView!;
  const stage = root.querySelector<HTMLElement>("[data-hero-stage]");
  const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-hero-canvas]");
  const video = root.querySelector<HTMLVideoElement>("video[data-hero-video]");
  const toggle = root.querySelector<HTMLButtonElement>("[data-hero-toggle]");
  const status = root.querySelector<HTMLElement>("[data-hero-status]");
  const skips = [...root.querySelectorAll<HTMLAnchorElement>("a[data-hero-skip]")];
  const header = options.header;
  const media = options.media;
  const query = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  const smoothing = clamp(finite(options.smoothingMs, 65), 0, 500);
  const timeout = clamp(finite(options.startupTimeoutMs, 12000), 1000, 60000);
  const headerLine = finite(options.headerThreshold, 8);
  const focal = { x: clamp(finite(options.focalPoint?.x, .5)), y: clamp(finite(options.focalPoint?.y, .5)) };
  const fps = media?.type === "video" ? clamp(finite(media.fps, 30), 1, 120) : 30;
  const cleanup: Array<() => void> = [];
  const restore: Array<() => void> = [];
  let context: CanvasRenderingContext2D | null = null;
  let error: string | null = null;
  let initialized = false, destroyed = false, effective = false, requested = true, enhanced = false;
  let frame: number | null = null, lastTime: number | null = null, snapNext = true, redraw = true;
  let progress = 0, target = 0, previousTarget: number | null = null;
  let displayedProgress: number | null = null, desiredFrame: number | null = null, displayedFrame: number | null = null;
  let active = false, overHero = false, loadingElapsed = 0, stalledElapsed = 0;
  let frames: FrameBuffer | null = null;
  let videoStarted = false, seekingTarget: number | null = null, videoFrameCallback: number | null = null;
  let readyEvent: { time: number; ticks: number } | null = null, presentedTime: number | null = null;
  let pendingFocus: HTMLElement | null = null;
  let layoutAnchor: { kind: "stage" | "bottom"; position: number } | null = null;
  let currentState: HeroState["state"] = "loading";
  let videoGeneration = 0;

  const saveAttribute = (node: Element | null | undefined, name: string) => {
    if (!node) return;
    const value = node.getAttribute(name);
    restore.push(() => value === null ? node.removeAttribute(name) : node.setAttribute(name, value));
  };
  for (const attr of ["data-initialized", "data-enhanced", "data-static", "data-state", "data-media"]) saveAttribute(root, attr);
  saveAttribute(header, "data-over-hero");
  if (toggle) {
    const text = toggle.textContent, hidden = toggle.hidden, disabled = toggle.disabled;
    saveAttribute(toggle, "aria-pressed");
    restore.push(() => { toggle.textContent = text; toggle.hidden = hidden; toggle.disabled = disabled; });
  }
  if (status) { const text = status.textContent; restore.push(() => { status.textContent = text; }); }
  if (video) {
    for (const attr of ["src", "preload", "muted", "playsinline", "autoplay"]) saveAttribute(video, attr);
    const muted = video.muted, objectPosition = video.style.objectPosition;
    restore.push(() => { video.muted = muted; video.style.objectPosition = objectPosition; });
  }

  const beats: Beat[] = [];
  try {
    if (!stage) throw new Error("Missing [data-hero-stage].");
    if (media?.type === "frames") {
      if (!media.urls.length || media.urls.some(url => typeof url !== "string" || !url.trim())) throw new Error("Supply at least one valid frame URL.");
      context = canvas?.getContext("2d", { alpha: false }) ?? null;
      if (!canvas || !context) throw new Error("A usable canvas[data-hero-canvas] is required.");
    } else if (media?.type === "video") {
      if (!video || !media.src?.trim()) throw new Error("A video source and video[data-hero-video] are required.");
    } else throw new Error("Select a frames or video media source.");
    for (const element of root.querySelectorAll<HTMLElement>("[data-hero-beat]")) {
      const interval = (prefix: "in" | "out"): [number, number] | null => {
        const a = element.getAttribute(`data-${prefix}-start`), b = element.getAttribute(`data-${prefix}-end`);
        if (prefix === "out" && (a === null || b === null)) return null;
        if (a === null || b === null || !a.trim() || !b.trim()) throw new Error("Each beat needs in-start and in-end timing.");
        const pair: [number, number] = [Number(a), Number(b)];
        if (pair.some(n => !Number.isFinite(n) || n < 0 || n > 1) || pair[1] < pair[0]) throw new Error("Beat timings must increase within 0–1.");
        return pair;
      };
      const opacity = element.style.opacity, transform = element.style.transform;
      restore.push(() => { element.style.opacity = opacity; element.style.transform = transform; });
      beats.push({ element, enter: interval("in")!, exit: interval("out") });
    }
    initialized = true;
  } catch (cause) { error = cause instanceof Error ? cause.message : "The hero could not initialize."; }

  const listen = (node: EventTarget, name: string, fn: EventListener) => {
    node.addEventListener(name, fn);
    cleanup.push(() => node.removeEventListener(name, fn));
  };
  const attribute = (node: Element | null | undefined, name: string, value: string) => {
    if (node && node.getAttribute(name) !== value) node.setAttribute(name, value);
  };
  const motionAllowed = () => initialized && requested && !query?.matches && !error;
  const schedule = () => { if (!destroyed && !doc.hidden && frame === null) frame = win.requestAnimationFrame(tick); };
  const refresh = () => { if (!destroyed) { snapNext = redraw = true; schedule(); } };

  function cancelVideoCallback(): void {
    if (videoFrameCallback !== null) video?.cancelVideoFrameCallback?.(videoFrameCallback);
    videoFrameCallback = null;
  }

  function stopMedia(): void {
    frames?.destroy(); frames = null;
    cancelVideoCallback(); videoGeneration++;
    if (video && videoStarted) {
      video.pause(); video.removeAttribute("src"); video.load();
    }
    videoStarted = false; seekingTarget = readyEvent = presentedTime = null;
    enhanced = false; displayedProgress = displayedFrame = desiredFrame = null;
    loadingElapsed = stalledElapsed = 0;
  }

  function fail(message: string): void {
    // Let the next coordinator frame handle the layout transition and its anchor.
    error = message;
    snapNext = true;
  }

  function syncDOM(): void {
    currentState = error ? "error" : !effective ? "static" : enhanced ? "ready" : "loading";
    attribute(root, "data-initialized", String(initialized));
    attribute(root, "data-media", media?.type ?? "frames");
    attribute(root, "data-enhanced", String(enhanced));
    attribute(root, "data-static", String(!effective));
    attribute(root, "data-state", currentState);
    attribute(header, "data-over-hero", String(overHero));
    if (toggle) {
      toggle.hidden = !initialized;
      toggle.disabled = Boolean(query?.matches || error);
      attribute(toggle, "aria-pressed", String(effective));
      const label = effective ? "Motion on" : "Motion off";
      if (toggle.textContent !== label) toggle.textContent = label;
    }
    if (status) {
      const message = error ? "The motion preview is unavailable. You can continue with the introduction."
        : query?.matches ? "Motion is off to match your device setting."
        : !effective ? "Motion is off. The introduction is shown as a still image."
        : enhanced ? "Motion is on. Scroll to explore."
        : "Loading the motion preview. The introduction remains available.";
      if (status.textContent !== message) status.textContent = message;
    }
  }

  function requestVideoFrame(): void {
    if (!video || media.type !== "video" || !videoStarted || !effective || videoFrameCallback !== null || typeof video.requestVideoFrameCallback !== "function") return;
    const generation = videoGeneration;
    videoFrameCallback = video.requestVideoFrameCallback((_now, metadata) => {
      videoFrameCallback = null;
      if (!destroyed && effective && generation === videoGeneration) presentedTime = metadata.mediaTime;
    });
  }

  function startVideo(): void {
    if (!video || media.type !== "video" || videoStarted) return;
    videoStarted = true;
    video.muted = true; video.playsInline = true; video.autoplay = false; video.preload = "auto";
    video.style.objectPosition = `${focal.x * 100}% ${focal.y * 100}%`;
    video.pause();
    requestVideoFrame();
    video.src = media.src;
    video.load();
  }

  function drawFrame(index: number, image: HTMLImageElement, width: number, height: number): boolean {
    if (!canvas || !context || image.naturalWidth <= 0 || image.naturalHeight <= 0) return false;
    try {
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const sw = width / scale, sh = height / scale;
      context.drawImage(image, (image.naturalWidth - sw) * focal.x, (image.naturalHeight - sh) * focal.y,
        sw, sh, 0, 0, width, height);
      displayedFrame = index;
      displayedProgress = media.type === "frames" && media.urls.length > 1 ? index / (media.urls.length - 1) : 0;
      enhanced = true;
      return true;
    } catch { fail("The canvas could not display a decoded frame."); return false; }
  }

  function tick(now: number): void {
    frame = null;
    if (destroyed || doc.hidden) { lastTime = null; return; }
    const elapsed = lastTime === null ? 0 : Math.max(0, now - lastTime);
    const dt = Math.min(elapsed || 1000 / 60, 64);
    lastTime = now;

    // Read phase: all layout and media measurements precede writes below.
    const rect = root.getBoundingClientRect();
    const stageHeight = stage?.offsetHeight ?? 0;
    const width = stage?.clientWidth ?? 0, height = stage?.clientHeight ?? 0;
    const dpr = clamp(win.devicePixelRatio || 1, 1, 1.75);
    const pixelWidth = Math.max(1, Math.round(width * dpr)), pixelHeight = Math.max(1, Math.round(height * dpr));
    const needsResize = Boolean(canvas && (canvas.width !== pixelWidth || canvas.height !== pixelHeight));
    const duration = video?.duration ?? NaN, videoTime = video?.currentTime ?? 0;
    const videoReady = (video?.readyState ?? 0) >= 2, videoSeeking = video?.seeking ?? false;
    const travel = Math.max(0, rect.height - stageHeight);
    const nextTarget = travel > 0 ? clamp(-rect.top / travel) : Number(rect.top <= 0);
    active = rect.bottom > 0 && rect.top < win.innerHeight;
    overHero = rect.top <= headerLine && rect.bottom > headerLine;
    const nextEffective = Boolean(motionAllowed());
    const modeChanged = effective !== nextEffective;
    const stageTop = modeChanged || layoutAnchor?.kind === "stage" ? stage?.getBoundingClientRect().top ?? rect.top : rect.top;

    // Write phase: a mode change alters layout, so measure its new geometry next frame.
    if (layoutAnchor) {
      const correction = (layoutAnchor.kind === "stage" ? stageTop : rect.bottom) - layoutAnchor.position;
      layoutAnchor = null;
      if (Number.isFinite(correction) && Math.abs(correction) > .5) {
        // A single layout correction keeps the current content in view. Ordinary
        // scroll input is never intercepted or redirected by this controller.
        win.scrollBy({ top: correction, left: 0, behavior: "instant" });
        snapNext = redraw = true;
        schedule();
        return;
      }
    }
    if (modeChanged) {
      if (rect.bottom <= 0 || stageTop < -.5) layoutAnchor = { kind: "bottom", position: rect.bottom };
      else if (active) layoutAnchor = { kind: "stage", position: stageTop };
      effective = nextEffective;
      stopMedia();
      snapNext = redraw = true;
      syncDOM();
      schedule();
      return;
    }
    const jump = previousTarget !== null && Math.abs(nextTarget - previousTarget) > .16;
    target = nextTarget; previousTarget = nextTarget;
    progress = snapNext || jump || smoothing === 0 ? target : progress + (target - progress) * (1 - Math.exp(-dt / smoothing));
    if (Math.abs(progress - target) < .0001) progress = target;
    snapNext = false;

    if (effective && active && width > 0 && height > 0) {
      loadingElapsed += enhanced ? 0 : elapsed;
      if (media.type === "frames") {
        frames ??= new FrameBuffer(doc, win, media.urls, media, timeout);
        desiredFrame = Math.round(progress * (media.urls.length - 1));
        frames.request(desiredFrame, displayedFrame);
        // Keep the current image until a closer decoded frame is available.
        // This advances under sustained load latency and remains reversible.
        const nearest = frames.nearest(desiredFrame);
        const readyIndex = nearest !== null && (displayedFrame === null || Math.abs(nearest - desiredFrame) < Math.abs(displayedFrame - desiredFrame))
          ? nearest : displayedFrame;
        const image = readyIndex === null ? null : frames.cache.get(readyIndex);
        let advanced = false;
        if (image && readyIndex !== null && (redraw || needsResize || readyIndex !== displayedFrame)) {
          const differentFrame = readyIndex !== displayedFrame;
          advanced = drawFrame(readyIndex, image, pixelWidth, pixelHeight) && differentFrame;
        }
        stalledElapsed = enhanced && displayedFrame !== desiredFrame && !advanced ? stalledElapsed + elapsed : 0;
      } else {
        startVideo();
        if (Number.isFinite(duration) && duration > 0) {
          const maxTime = Math.max(0, duration - 1 / fps);
          const wantedTime = Math.min(maxTime, Math.round(progress * maxTime * fps) / fps);
          const tolerance = .55 / fps;
          desiredFrame = Math.round(wantedTime * fps);
          const expected = seekingTarget ?? videoTime;
          const presented = presentedTime !== null && Math.abs(presentedTime - expected) <= Math.max(.075, 1.5 / fps);
          if (readyEvent) readyEvent.ticks++;
          // Some browsers do not call rVFC for an initially paused video. loadeddata
          // or seeked + HAVE_CURRENT_DATA + two paint opportunities is the fallback.
          const decoded = readyEvent !== null && readyEvent.ticks >= 2 && Math.abs(readyEvent.time - videoTime) <= tolerance;
          if (videoReady && !videoSeeking && (presented || decoded)) {
            const shown = presented ? presentedTime! : videoTime;
            displayedProgress = maxTime > 0 ? clamp(shown / maxTime) : 0;
            displayedFrame = Math.round(shown * fps);
            enhanced = true; seekingTarget = null; readyEvent = null; presentedTime = null;
            stalledElapsed = 0;
          }
          // One seek owns the decoder; scroll updates only replace the latest target.
          if (seekingTarget === null && !videoSeeking && Math.abs(wantedTime - videoTime) > tolerance) {
            seekingTarget = wantedTime; readyEvent = null; presentedTime = null;
            cancelVideoCallback(); requestVideoFrame();
            try { video!.currentTime = wantedTime; } catch { fail("The video cannot seek to a requested frame."); }
          } else if (!enhanced && seekingTarget === null) requestVideoFrame();
          if (seekingTarget !== null) stalledElapsed += elapsed;
        }
      }
      if (effective && (!enhanced && loadingElapsed > timeout || stalledElapsed > timeout)) fail("The media did not become ready before the timeout.");
    }

    if (error && effective) { schedule(); return; }
    if (effective && enhanced && displayedProgress !== null) {
      for (const beat of beats) {
        const opacity = ease(...beat.enter, displayedProgress) * (beat.exit ? 1 - ease(...beat.exit, displayedProgress) : 1);
        const value = opacity.toFixed(4), transform = `translate3d(0, ${((1 - opacity) * 18).toFixed(2)}px, 0)`;
        if (beat.element.style.opacity !== value) beat.element.style.opacity = value;
        if (beat.element.style.transform !== transform) beat.element.style.transform = transform;
      }
    }
    redraw = false;
    syncDOM();
    if (pendingFocus) {
      const destination = pendingFocus; pendingFocus = null;
      if (destination.isConnected) {
        const original = destination.getAttribute("tabindex");
        if (original === null) destination.setAttribute("tabindex", "-1");
        const undo = () => { if (original === null && destination.getAttribute("tabindex") === "-1") destination.removeAttribute("tabindex"); };
        destination.addEventListener("blur", undo, { once: true });
        cleanup.push(() => { destination.removeEventListener("blur", undo); undo(); });
        destination.focus({ preventScroll: true });
      }
    }
    schedule();
  }

  const controller: HeroController = {
    refresh,
    setMotionEnabled(enabled) { if (!destroyed) { requested = Boolean(enabled); refresh(); } },
    getState: () => ({ state: currentState, media: media?.type ?? "frames", initialized: initialized && !destroyed,
      enhanced, static: !effective, motionEnabled: effective, requestedMotionEnabled: requested,
      reducedMotion: Boolean(query?.matches), targetProgress: target, progress, displayedProgress,
      desiredFrame, displayedFrame, cachedFrames: frames?.cache.size ?? 0, pendingLoads: frames?.pending.size ?? 0,
      videoSeeking: seekingTarget !== null, active, overHero, error, destroyed }),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (frame !== null) win.cancelAnimationFrame(frame);
      frame = null;
      for (const remove of cleanup) remove();
      stopMedia(); effective = false;
      for (const reset of restore) reset();
      if (canvas && context) { canvas.width = 1; canvas.height = 1; }
      owners.delete(root);
    },
  };
  owners.set(root, controller);
  listen(win, "resize", refresh);
  listen(win, "pageshow", refresh);
  listen(doc, "visibilitychange", () => {
    if (doc.hidden) {
      if (frame !== null) win.cancelAnimationFrame(frame);
      frame = null; lastTime = null; layoutAnchor = null;
      frames?.pause(); cancelVideoCallback();
    } else { requestVideoFrame(); refresh(); }
  });
  if (query) {
    // Older Safari only has addListener on MediaQueryList.
    if (typeof (query as { addEventListener?: unknown }).addEventListener === "function") listen(query, "change", refresh);
    else { query.addListener(refresh); cleanup.push(() => query.removeListener(refresh)); }
  }
  if (toggle) listen(toggle, "click", () => controller.setMotionEnabled(!effective));
  if (video && media?.type === "video") {
    const settled = () => { if (videoStarted) readyEvent = { time: video.currentTime, ticks: 0 }; };
    listen(video, "loadeddata", settled); listen(video, "seeked", settled);
    listen(video, "error", () => { if (videoStarted && effective) { fail("The video source could not be loaded."); refresh(); } });
    listen(video, "play", () => video.pause());
  }
  for (const skip of skips) listen(skip, "click", event => {
    const mouse = event as MouseEvent;
    if (mouse.defaultPrevented || mouse.button !== 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey) return;
    try {
      const url = new URL(skip.href, doc.baseURI), current = new URL(win.location.href);
      if (url.origin !== current.origin || url.pathname !== current.pathname || url.search !== current.search || !url.hash) return;
      const destination = doc.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (destination && !root.contains(destination)) { pendingFocus = destination; schedule(); }
    } catch { /* A normal anchor remains usable even if its URL cannot be enhanced. */ }
    // Never preventDefault: native fragment navigation owns scrolling and history.
  });
  effective = Boolean(motionAllowed());
  syncDOM();
  schedule();
  return controller;
}
