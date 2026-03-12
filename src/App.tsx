import { useEffect, useMemo, useState } from "react";
import { checklistSections, scoreBands, scoreRules, tiers } from "./data/checklist";
import { loadFromStorage, saveToStorage } from "./storage";
import type { ChecklistDraft, ChecklistItem, DetailField, MediaItem, SavedRecord } from "./types";

const DRAFT_STORAGE_KEY = "kanfang-checklist-draft";
const RECORDS_STORAGE_KEY = "kanfang-checklist-records";
const MAX_VIDEO_SIZE_BYTES = 25 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;
const THUMB_DIMENSION = 320;
const IMAGE_QUALITY = 0.82;

function createPhotoDataUrl(label: string, tone: string, note: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${tone}" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
      </defs>
      <rect width="600" height="600" rx="52" fill="url(#g)" />
      <rect x="56" y="72" width="488" height="356" rx="34" fill="rgba(255,255,255,0.78)" />
      <circle cx="470" cy="150" r="42" fill="rgba(97,155,160,0.28)" />
      <path d="M104 384 L236 240 L334 336 L404 278 L500 384 Z" fill="rgba(86,137,142,0.30)" />
      <text x="56" y="498" font-size="58" font-family="Arial, sans-serif" font-weight="700" fill="#244346">${label}</text>
      <text x="56" y="548" font-size="30" font-family="Arial, sans-serif" fill="#42696d">${note}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createSampleMedia(): MediaItem[] {
  return [
    {
      id: "sample-photo-1",
      type: "image",
      name: "客厅采光",
      url: createPhotoDataUrl("客厅采光", "#D6F4F6", "下午三点自然光"),
      thumbUrl: createPhotoDataUrl("客厅", "#D6F4F6", "采光")
    },
    {
      id: "sample-photo-2",
      type: "image",
      name: "卧室窗景",
      url: createPhotoDataUrl("卧室窗景", "#DCEEE8", "南向无遮挡"),
      thumbUrl: createPhotoDataUrl("卧室", "#DCEEE8", "窗景")
    },
    {
      id: "sample-photo-3",
      type: "image",
      name: "厨房",
      url: createPhotoDataUrl("厨房", "#E7F3D8", "封闭式厨房"),
      thumbUrl: createPhotoDataUrl("厨房", "#E7F3D8", "灶台")
    },
    {
      id: "sample-photo-4",
      type: "image",
      name: "卫生间",
      url: createPhotoDataUrl("卫生间", "#E5EDF8", "干湿分离"),
      thumbUrl: createPhotoDataUrl("卫浴", "#E5EDF8", "淋浴区")
    }
  ];
}

async function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function loadImage(dataUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image load failed"));
    image.src = dataUrl;
  });
}

function drawResizedImage(
  image: HTMLImageElement,
  maxDimension: number,
  quality: number
) {
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas unavailable");
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

async function optimizeImageFile(file: File) {
  const rawDataUrl = await fileToDataUrl(file);
  const image = await loadImage(rawDataUrl);

  return {
    url: drawResizedImage(image, MAX_IMAGE_DIMENSION, IMAGE_QUALITY),
    thumbUrl: drawResizedImage(image, THUMB_DIMENSION, 0.76)
  };
}

function createSampleDraft(): ChecklistDraft {
  return {
    listingName: "龙柏三村一室一厅",
    listingAddress: "上海市闵行区龙柏三村 118 弄 5 号 602",
    checks: Object.fromEntries(
      checklistSections.flatMap((section) => section.items.map((item) => [item.id, true]))
    ),
    details: {
      "house-type": { value: "one-bedroom" },
      "area": { size: "42" },
      "floor": { current: "6", total: "18" },
      "orientation": { value: "yes" },
      "elevator": { value: "yes" },
      "private-entry": { value: "yes" },
      "new-contract": { value: "yes" },
      "contract-with": { value: "owner" },
      "rent": { value: "3980" },
      "deposit": { amount: "押一", payment: "付一" },
      "agency-fee": { value: "no" },
      "utility-rate": { value: "yes" },
      "gas-fee": { value: "按表，约45元/月" },
      "property-fee": { value: "房东承担" },
      "internet-fee": { value: "自装，100M" },
      "bedroom-sunlight": { value: "yes" },
      "living-window": { value: "yes" },
      "building-distance": { value: "clear" },
      "cross-ventilation": { value: "yes" },
      "main-road": { value: "no" },
      "near-rail": { value: "no" },
      "upstairs-noise": { value: "no" },
      "soundproof": { value: "ok" },
      "night-noise": { note: "租客反馈 23:00 后整体安静，偶尔电梯声" },
      "dark-living": { value: "no" },
      "dark-kitchen": { value: "no" },
      "closed-kitchen": { value: "yes" },
      "dry-wet": { value: "yes" },
      "room-shape": { value: "yes" },
      "air-conditioner": { count: "2", status: "ok" },
      "washer": { value: "ok" },
      "fridge": { value: "ok" },
      "water-heater": { value: "ok" },
      "gas-stove": { value: "ok" },
      "furniture": { value: "full" },
      "hallway": { value: "clean" },
      "crowded-rental": { value: "no" },
      "food-delivery": { value: "many" },
      "trash-distance": { value: "楼下 30 米" },
      "walk-subway": { value: "8" },
      "subway-lines": { value: "10号线" },
      "rush-crowd": { value: "medium" },
      "sublet-reason": { value: "工作调动至浦东" },
      "landlord-agree": { value: "yes" },
      "deposit-transfer": { value: "与现租客线下交接，房东在场确认" },
      "renew-contract": { value: "yes" },
      "device-repair": { value: "owner" },
      "house-repair": { value: "结构与水电问题房东负责，小件耗材租客负责" },
      "has-property": { value: "yes" },
      "lease-term": { value: "一年起租，可接受 11 个月" },
      "break-contract": { value: "talk" },
      "sublet-allowed": { value: "talk" },
      "break-condition": { value: "提前 30 天通知，协商补租或承担空置期" }
    },
    scores: {
      "lighting": "8",
      "quiet": "7",
      "commute": "8",
      "layout": "8",
      "condition": "7",
      "price": "7"
    },
    media: createSampleMedia()
  };
}

function createSampleRecords(): SavedRecord[] {
  const primary = createSampleDraft();
  const secondary: ChecklistDraft = {
    ...createSampleDraft(),
    listingName: "紫藤路地铁口整租",
    listingAddress: "上海市闵行区青杉路 66 弄 2 号 1102",
    scores: {
      "lighting": "7",
      "quiet": "6",
      "commute": "9",
      "layout": "7",
      "condition": "7",
      "price": "6"
    }
  };
  const third: ChecklistDraft = {
    ...createSampleDraft(),
    listingName: "古美西路朝南整租",
    listingAddress: "上海市闵行区古美西路 188 弄 9 号 803",
    details: {
      ...createSampleDraft().details,
      "rent": { value: "4150" },
      "walk-subway": { value: "12" },
      "subway-lines": { value: "12号线" },
      "rush-crowd": { value: "high" },
      "night-noise": { note: "靠小区内侧，夜里较安静，早高峰电梯稍慢" }
    },
    scores: {
      "lighting": "8",
      "quiet": "8",
      "commute": "6",
      "layout": "8",
      "condition": "8",
      "price": "5"
    },
    media: [
      {
        id: "sample-photo-5",
        type: "image",
        name: "客厅全景",
        url: createPhotoDataUrl("客厅全景", "#D6F4F6", "小区内侧"),
        thumbUrl: createPhotoDataUrl("客厅", "#D6F4F6", "全景")
      },
      {
        id: "sample-photo-6",
        type: "image",
        name: "卧室采光",
        url: createPhotoDataUrl("卧室采光", "#F0ECD9", "上午十点"),
        thumbUrl: createPhotoDataUrl("卧室", "#F0ECD9", "采光")
      }
    ]
  };
  const fourth: ChecklistDraft = {
    ...createSampleDraft(),
    listingName: "合川路精装一居",
    listingAddress: "上海市闵行区合川路 2999 弄 3 号 1501",
    details: {
      ...createSampleDraft().details,
      "house-type": { value: "one-bedroom" },
      "area": { size: "37" },
      "floor": { current: "15", total: "18" },
      "rent": { value: "3680" },
      "gas-fee": { value: "月租包含" },
      "internet-fee": { value: "房东提供 300M 宽带" },
      "food-delivery": { value: "many" },
      "trash-distance": { value: "同层尽头 20 米" }
    },
    scores: {
      "lighting": "7",
      "quiet": "7",
      "commute": "8",
      "layout": "7",
      "condition": "8",
      "price": "9"
    },
    media: [
      {
        id: "sample-photo-7",
        type: "image",
        name: "楼道",
        url: createPhotoDataUrl("楼道", "#E6F2F3", "整洁明亮"),
        thumbUrl: createPhotoDataUrl("楼道", "#E6F2F3", "整洁")
      },
      {
        id: "sample-photo-8",
        type: "image",
        name: "厨房台面",
        url: createPhotoDataUrl("厨房台面", "#E6F0DF", "灶台较新"),
        thumbUrl: createPhotoDataUrl("厨房", "#E6F0DF", "台面")
      },
      {
        id: "sample-photo-9",
        type: "image",
        name: "卫生间",
        url: createPhotoDataUrl("卫生间", "#E4EBF8", "热水器新换"),
        thumbUrl: createPhotoDataUrl("卫浴", "#E4EBF8", "卫生间")
      }
    ]
  };

  return [
    {
      id: "sample-record-1",
      createdAt: "2026-03-12T09:30:00.000Z",
      updatedAt: "2026-03-12T11:10:00.000Z",
      draft: primary
    },
    {
      id: "sample-record-2",
      createdAt: "2026-03-11T12:20:00.000Z",
      updatedAt: "2026-03-11T14:40:00.000Z",
      draft: secondary
    },
    {
      id: "sample-record-3",
      createdAt: "2026-03-10T10:00:00.000Z",
      updatedAt: "2026-03-10T13:15:00.000Z",
      draft: third
    },
    {
      id: "sample-record-4",
      createdAt: "2026-03-09T08:40:00.000Z",
      updatedAt: "2026-03-09T11:30:00.000Z",
      draft: fourth
    }
  ];
}

function isDraftEmpty(draft: ChecklistDraft) {
  return (
    draft.listingName.trim() === "" &&
    draft.listingAddress.trim() === "" &&
    Object.keys(draft.checks).length === 0 &&
    Object.keys(draft.details).length === 0 &&
    Object.keys(draft.scores).length === 0 &&
    draft.media.length === 0
  );
}

function createEmptyDraft(): ChecklistDraft {
  return {
    listingName: "",
    listingAddress: "",
    checks: {},
    details: {},
    scores: {},
    media: []
  };
}

function getTotalItems() {
  return checklistSections.reduce((count, section) => count + section.items.length, 0);
}

function getScoreBand(totalScore: number) {
  if (totalScore >= 50) {
    return "可以认真谈价";
  }
  if (totalScore >= 40) {
    return "可以备选";
  }
  if (totalScore >= 30) {
    return "不太值得";
  }
  return "直接放弃";
}

function getRecordTitle(record: SavedRecord) {
  return record.draft.listingName.trim() || `未命名房源 ${record.createdAt.slice(5, 16)}`;
}

function App() {
  const totalItems = useMemo(() => getTotalItems(), []);
  const [activeTab, setActiveTab] = useState<"checklist" | "history">("checklist");
  const [draft, setDraft] = useState<ChecklistDraft>(createEmptyDraft);
  const [records, setRecords] = useState<SavedRecord[]>([]);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [checklistMode, setChecklistMode] = useState<"edit" | "preview">("edit");
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string>("");
  const [mediaError, setMediaError] = useState<string>("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(
    () => Object.fromEntries(checklistSections.map((section) => [section.id, true]))
  );

  useEffect(() => {
    async function hydrate() {
      try {
        const [savedDraft, savedRecords] = await Promise.all([
          loadFromStorage<ChecklistDraft>(DRAFT_STORAGE_KEY),
          loadFromStorage<SavedRecord[]>(RECORDS_STORAGE_KEY)
        ]);

        if (savedDraft) {
          setDraft(isDraftEmpty(savedDraft) ? createEmptyDraft() : savedDraft);
        } else {
          setDraft(createEmptyDraft());
        }

        if (savedRecords && savedRecords.length > 0) {
          setRecords(savedRecords);
        } else {
          const seededRecords = createSampleRecords();
          setRecords(seededRecords);
          setCurrentRecordId(seededRecords[0].id);
          setSavedSnapshot(JSON.stringify(seededRecords[0].draft));
        }
      } catch {
        const seededRecords = createSampleRecords();
        setDraft(createEmptyDraft());
        setRecords(seededRecords);
        setCurrentRecordId(seededRecords[0].id);
        setSavedSnapshot(JSON.stringify(seededRecords[0].draft));
        setStorageError("本地存储初始化失败，已使用测试数据兜底。");
      } finally {
        setIsHydrated(true);
      }
    }

    void hydrate();
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    saveToStorage(DRAFT_STORAGE_KEY, draft).catch(() => {
      setStorageError("草稿保存失败，可能是浏览器存储空间不足。");
    });
  }, [draft, isHydrated]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    saveToStorage(RECORDS_STORAGE_KEY, records).catch(() => {
      setStorageError("历史记录保存失败，可能是浏览器存储空间不足。");
    });
  }, [records, isHydrated]);

  const checkedCount = useMemo(
    () => Object.values(draft.checks).filter(Boolean).length,
    [draft.checks]
  );
  const progress = totalItems === 0 ? 0 : Math.round((checkedCount / totalItems) * 100);
  const totalScore = useMemo(
    () =>
      scoreRules.reduce((sum, rule) => {
        const value = Number(draft.scores[rule.id]);
        return Number.isFinite(value) ? sum + value : sum;
      }, 0),
    [draft.scores]
  );
  const hasUnsavedChanges = useMemo(() => {
    if (!currentRecordId) {
      return !isDraftEmpty(draft);
    }
    if (!savedSnapshot) {
      return true;
    }
    return JSON.stringify(draft) !== savedSnapshot;
  }, [currentRecordId, draft, savedSnapshot]);
  const isReadOnly = checklistMode === "preview";

  const setListingField = (field: "listingName" | "listingAddress", value: string) => {
    setDraft((current) => ({
      ...current,
      [field]: value
    }));
  };

  const toggleItem = (itemId: string, checked: boolean) => {
    setDraft((current) => ({
      ...current,
      checks: {
        ...current.checks,
        [itemId]: checked
      }
    }));
  };

  const setDetailValue = (itemId: string, fieldId: string, value: string) => {
    setDraft((current) => ({
      ...current,
      details: {
        ...current.details,
        [itemId]: {
          ...(current.details[itemId] ?? {}),
          [fieldId]: value
        }
      }
    }));
  };

  const setScoreValue = (scoreId: string, value: string) => {
    setDraft((current) => ({
      ...current,
      scores: {
        ...current.scores,
        [scoreId]: value
      }
    }));
  };

  const resetCurrentDraft = () => {
    setCurrentRecordId(null);
    setDraft(createEmptyDraft());
    setViewerIndex(null);
    setChecklistMode("edit");
    setSavedSnapshot(null);
    setActiveTab("checklist");
  };

  const startNewDraft = () => {
    setCurrentRecordId(null);
    setDraft(createEmptyDraft());
    setViewerIndex(null);
    setChecklistMode("edit");
    setSavedSnapshot(null);
    setActiveTab("checklist");
  };

  const appendMedia = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }

    setMediaError("");

    const acceptedMedia: MediaItem[] = [];
    const rejectedMessages: string[] = [];

    for (const file of Array.from(files)) {
      try {
        if (file.type.startsWith("video/")) {
          if (file.size > MAX_VIDEO_SIZE_BYTES) {
            rejectedMessages.push(`${file.name} 超过 25MB，暂不保存。`);
            continue;
          }

          const result = await fileToDataUrl(file);
          acceptedMedia.push({
            id: crypto.randomUUID(),
            type: "video",
            url: result,
            thumbUrl: result,
            name: file.name
          });
          continue;
        }

        if (file.type.startsWith("image/")) {
          const optimized = await optimizeImageFile(file);
          acceptedMedia.push({
            id: crypto.randomUUID(),
            type: "image",
            url: optimized.url,
            thumbUrl: optimized.thumbUrl,
            name: file.name
          });
        }
      } catch {
        rejectedMessages.push(`${file.name} 处理失败，请重试。`);
      }
    }

    if (rejectedMessages.length > 0) {
      setMediaError(rejectedMessages.join(" "));
    }

    if (acceptedMedia.length === 0) {
      return;
    }

    setDraft((current) => ({
      ...current,
      media: [...current.media, ...acceptedMedia]
    }));
  };

  const removeMedia = (mediaId: string) => {
    setDraft((current) => ({
      ...current,
      media: current.media.filter((item) => item.id !== mediaId)
    }));
    setViewerIndex((current) => {
      if (current === null) {
        return null;
      }
      return current > 0 ? current - 1 : null;
    });
  };

  const saveRecord = () => {
    if (currentRecordId && !hasUnsavedChanges) {
      startNewDraft();
      return;
    }

    if (currentRecordId) {
      const nextTimestamp = new Date().toISOString();
      setRecords((current) =>
        current.map((record) =>
          record.id === currentRecordId
            ? {
                ...record,
                updatedAt: nextTimestamp,
                draft
              }
            : record
        )
      );
      setSavedSnapshot(JSON.stringify(draft));
      setChecklistMode("edit");
      setActiveTab("history");
      return;
    }

    const timestamp = new Date().toISOString();
    const nextRecord: SavedRecord = {
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
      draft
    };

    setRecords((current) => [nextRecord, ...current]);
    setCurrentRecordId(nextRecord.id);
    setSavedSnapshot(JSON.stringify(draft));
    setChecklistMode("edit");
    setActiveTab("history");
  };

  const openRecord = (record: SavedRecord) => {
    setDraft(record.draft);
    setCurrentRecordId(record.id);
    setViewerIndex(null);
    setChecklistMode("preview");
    setSavedSnapshot(JSON.stringify(record.draft));
    setActiveTab("checklist");
  };

  const deleteRecord = (recordId: string) => {
    setRecords((current) => current.filter((record) => record.id !== recordId));

    if (currentRecordId === recordId) {
      setCurrentRecordId(null);
      setSavedSnapshot(null);
      setChecklistMode("edit");
    }
  };

  const returnToHistory = () => {
    setActiveTab("history");
    setChecklistMode("preview");
    setViewerIndex(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__head">
          <div className="brand">
            <span aria-hidden="true" className="brand__logo" />
            <h1>看房</h1>
          </div>
          <div className="top-tabs" role="tablist" aria-label="页面切换">
            <button
              aria-selected={activeTab === "checklist"}
              className={`top-tab ${activeTab === "checklist" ? "is-active" : ""}`}
              role="tab"
              type="button"
              onClick={() => {
                if (activeTab === "history") {
                  startNewDraft();
                  return;
                }
                setActiveTab("checklist");
              }}
            >
              清单
            </button>
            <button
              aria-selected={activeTab === "history"}
              className={`top-tab ${activeTab === "history" ? "is-active" : ""}`}
              role="tab"
              type="button"
              onClick={() => setActiveTab("history")}
            >
              历史
            </button>
          </div>
        </div>

        {activeTab === "checklist" && (
          <div className="top-progress">
            <div className="top-progress__track">
              <div className="progress-bar" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        )}

        {storageError && <div className="storage-banner">{storageError}</div>}
      </header>

      <main className="content-grid">
        {activeTab === "checklist" ? (
          <>
            <section className="main-column">
              <section className="surface hero-panel">
                <div className="property-grid">
                  <label className="metric-card metric-card--input">
                    <span>房源名称</span>
                    <input
                      aria-readonly={isReadOnly}
                      readOnly={isReadOnly}
                      className={isReadOnly ? "is-readonly" : ""}
                      value={draft.listingName}
                      placeholder="如：龙柏三村一室一厅"
                      onChange={(event) => setListingField("listingName", event.target.value)}
                    />
                  </label>
                  <label className="metric-card metric-card--input">
                    <span>房源地址</span>
                    <input
                      aria-readonly={isReadOnly}
                      readOnly={isReadOnly}
                      className={isReadOnly ? "is-readonly" : ""}
                      value={draft.listingAddress}
                      placeholder="如：上海市闵行区..."
                      onChange={(event) => setListingField("listingAddress", event.target.value)}
                    />
                  </label>
                </div>

                <div className="hero-stats">
                  <div className="metric-card">
                    <span>当前状态</span>
                    <strong>{progress}%</strong>
                    <p>
                      {currentRecordId ? "已保存记录，后续改动会同步更新" : "当前是未保存草稿"}
                    </p>
                  </div>
                  <div className="metric-card">
                    <span>评分汇总</span>
                    <strong>{totalScore} 分</strong>
                    <p>{getScoreBand(totalScore)}</p>
                  </div>
                </div>

                <section className="metric-card metric-card--media">
                  <div className="media-card__header">
                    <div>
                      <span>照片 / 视频</span>
                      <p>支持拍照、录视频，或直接上传图片和视频。图片会自动压缩，视频限制 25MB。</p>
                    </div>
                    <div className="media-actions">
                      <label className="media-action">
                        拍照
                        <input
                          accept="image/*"
                          capture="environment"
                          disabled={isReadOnly}
                          type="file"
                          onChange={(event) => void appendMedia(event.target.files)}
                        />
                      </label>
                      <label className="media-action">
                        录视频
                        <input
                          accept="video/*"
                          capture="environment"
                          disabled={isReadOnly}
                          type="file"
                          onChange={(event) => void appendMedia(event.target.files)}
                        />
                      </label>
                      <label className="media-action">
                        上传
                        <input
                          multiple
                          accept="image/*,video/*"
                          disabled={isReadOnly}
                          type="file"
                          onChange={(event) => void appendMedia(event.target.files)}
                        />
                      </label>
                    </div>
                  </div>
                  {mediaError && <div className="storage-banner">{mediaError}</div>}
                  <div className="media-grid">
                    {draft.media.map((item, index) => (
                      <button
                        className="media-thumb"
                        key={item.id}
                        type="button"
                        onClick={() => setViewerIndex(index)}
                      >
                        {item.type === "image" ? (
                          <img alt={item.name} src={item.thumbUrl ?? item.url} />
                        ) : (
                          <video muted playsInline preload="metadata" src={item.url} />
                        )}
                        <span className="media-thumb__label">{item.type === "video" ? "视频" : "照片"}</span>
                        {!isReadOnly && (
                          <span
                            className="media-thumb__remove"
                            onClick={(event) => {
                              event.stopPropagation();
                              removeMedia(item.id);
                            }}
                          >
                            删除
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              </section>

              <section className="checklist-list">
                {checklistSections.map((section) => {
                  const sectionDone = section.items.filter((item) => draft.checks[item.id]).length;
                  const isExpanded = expandedSections[section.id];

                  return (
                    <article className="section-card" key={section.id}>
                      <button
                        className="section-card__header"
                        type="button"
                        onClick={() =>
                          setExpandedSections((current) => ({
                            ...current,
                            [section.id]: !current[section.id]
                          }))
                        }
                      >
                        <div>
                          <h2>{section.title}</h2>
                          <p>
                            {sectionDone} / {section.items.length} 已核验
                          </p>
                        </div>
                        <span className={`section-card__arrow ${isExpanded ? "is-open" : ""}`}>
                          ▾
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="section-card__body">
                          {section.items.map((item) => (
                            <ChecklistRow
                              key={item.id}
                              item={item}
                              checked={Boolean(draft.checks[item.id])}
                              detailValues={draft.details[item.id] ?? {}}
                              disabled={isReadOnly}
                              onToggle={toggleItem}
                              onDetailChange={setDetailValue}
                            />
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>
            </section>

            <aside className="sidebar-column">
              <section className="info-panel">
                <div className="section-card info-card">
                  <div className="info-card__title">
                    <h3>看房 10 秒评分法</h3>
                    <p>每项输入 0-10 分，方便现场快速判断。</p>
                  </div>
                  <div className="score-list">
                    {scoreRules.map((rule) => (
                      <div className="score-row" key={rule.id}>
                        <div className="score-row__copy">
                          <strong>{rule.item}</strong>
                          <div className="score-rule-lines">
                            {rule.rule.split("；").map((line) => (
                              <span key={line}>{line}</span>
                            ))}
                          </div>
                        </div>
                        <label className="score-input">
                          <span>分数</span>
                          <input
                            max={10}
                            min={0}
                            inputMode="numeric"
                            placeholder="0-10"
                            value={draft.scores[rule.id] ?? ""}
                            onChange={(event) => setScoreValue(rule.id, event.target.value)}
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="section-card info-card">
                  <div className="info-card__title">
                    <h3>总分判断</h3>
                    <p>当前总分 {totalScore}，建议为“{getScoreBand(totalScore)}”。</p>
                  </div>
                  <div className="band-list">
                    {scoreBands.map((band) => (
                      <div className="band-row" key={band.range}>
                        <strong>{band.range}</strong>
                        <span>{band.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="section-card info-card">
                  <div className="info-card__title">
                    <h3>A / B / C 梯队</h3>
                    <p>看完后按整体条件和评分归类。</p>
                  </div>
                  <div className="tier-list">
                    {tiers.map((tier) => (
                      <article className="tier-card" key={tier.id}>
                        <h4>{tier.title}</h4>
                        <p>{tier.summary}</p>
                        <ul>
                          {tier.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            </aside>
          </>
        ) : (
          <section className="history-page">
            <div className="history-page__header">
              <div>
                <h1>历史记录</h1>
                <p>已保存的房源会在这里，点开后回到清单继续编辑。</p>
              </div>
              <div className="status-badge">
                <span>{records.length} 条记录</span>
              </div>
            </div>

            {records.length === 0 ? (
              <div className="empty-state">
                <h2>还没有保存的房源</h2>
                <p>先在清单里填写当前房源，然后点击底部“保存”。</p>
              </div>
            ) : (
              <div className="history-list">
                {records.map((record) => {
                  const recordChecks = Object.values(record.draft.checks).filter(Boolean).length;

                  return (
                    <button
                      className={`history-card ${
                        currentRecordId === record.id ? "is-current" : ""
                      }`}
                      key={record.id}
                      type="button"
                      onClick={() => openRecord(record)}
                    >
                      <div className="history-card__top">
                        <div>
                          <h2>{getRecordTitle(record)}</h2>
                          <p className="history-card__address">
                            {record.draft.listingAddress || "未填写地址"}
                          </p>
                        </div>
                        <button
                          aria-label="删除记录"
                          className="history-card__delete"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setPendingDeleteId(record.id);
                          }}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 7h2v7h-2v-7Zm4 0h2v7h-2v-7ZM7 10h2v7H7v-7Zm-1 10h12l1-12H5l1 12Z"
                              fill="currentColor"
                            />
                          </svg>
                        </button>
                      </div>
                      <div className="history-card__meta">
                        <span className="history-card__status">
                          {currentRecordId === record.id ? "当前记录" : "已保存"}
                        </span>
                        <span>{recordChecks} / {totalItems} 项</span>
                        <span>更新于 {getNowLabelFromISO(record.updatedAt)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {activeTab === "checklist" && (
        <nav className="bottom-actions" aria-label="页面操作">
          {checklistMode === "preview" ? (
            <>
              <button
                className="action-button action-button--primary"
                type="button"
                onClick={() => setChecklistMode("edit")}
              >
                编辑
              </button>
              <button className="action-button" type="button" onClick={returnToHistory}>
                返回
              </button>
            </>
          ) : (
            <>
              <button className="action-button action-button--primary" type="button" onClick={saveRecord}>
                {currentRecordId && !hasUnsavedChanges ? "新建" : "保存"}
              </button>
              <button className="action-button" type="button" onClick={resetCurrentDraft}>
                清空
              </button>
            </>
          )}
        </nav>
      )}

      {viewerIndex !== null && draft.media[viewerIndex] && (
        <div
          aria-label="媒体查看器"
          className="media-viewer"
          role="dialog"
          onClick={() => setViewerIndex(null)}
        >
          <div className="media-viewer__panel" onClick={(event) => event.stopPropagation()}>
            <button className="media-viewer__close" type="button" onClick={() => setViewerIndex(null)}>
              关闭
            </button>
            <button
              className="media-viewer__nav"
              type="button"
              onClick={() =>
                setViewerIndex((current) =>
                  current === null ? null : (current - 1 + draft.media.length) % draft.media.length
                )
              }
            >
              ‹
            </button>
            <div className="media-viewer__content">
              {draft.media[viewerIndex].type === "image" ? (
                <img alt={draft.media[viewerIndex].name} src={draft.media[viewerIndex].url} />
              ) : (
                <video controls playsInline src={draft.media[viewerIndex].url} />
              )}
              <p>{draft.media[viewerIndex].name}</p>
            </div>
            <button
              className="media-viewer__nav"
              type="button"
              onClick={() =>
                setViewerIndex((current) =>
                  current === null ? null : (current + 1) % draft.media.length
                )
              }
            >
              ›
            </button>
          </div>
        </div>
      )}

      {pendingDeleteId && (
        <div className="confirm-modal" role="dialog" aria-label="删除确认" onClick={() => setPendingDeleteId(null)}>
          <div className="confirm-modal__panel" onClick={(event) => event.stopPropagation()}>
            <h2>删除这条记录？</h2>
            <p>删除后无法恢复。</p>
            <div className="confirm-modal__actions">
              <button className="action-button" type="button" onClick={() => setPendingDeleteId(null)}>
                取消
              </button>
              <button
                className="action-button action-button--danger"
                type="button"
                onClick={() => {
                  deleteRecord(pendingDeleteId);
                  setPendingDeleteId(null);
                }}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type ChecklistRowProps = {
  item: ChecklistItem;
  checked: boolean;
  detailValues: Record<string, string>;
  disabled: boolean;
  onToggle: (itemId: string, checked: boolean) => void;
  onDetailChange: (itemId: string, fieldId: string, value: string) => void;
};

function ChecklistRow({
  item,
  checked,
  detailValues,
  disabled,
  onToggle,
  onDetailChange
}: ChecklistRowProps) {
  return (
    <div className="check-item">
      <label className="check-label">
        <input
          checked={checked}
          type="checkbox"
          onChange={(event) => {
            if (disabled) {
              event.preventDefault();
              return;
            }
            onToggle(item.id, event.target.checked);
          }}
        />
        <span>{item.label}</span>
      </label>

      {item.details && (
        <div className="detail-fields">
          {item.details.map((field) => (
            <DetailFieldControl
              key={field.id}
              field={field}
              itemId={item.id}
              value={detailValues[field.id] ?? ""}
              disabled={disabled}
              onChange={onDetailChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type DetailFieldControlProps = {
  itemId: string;
  field: DetailField;
  value: string;
  disabled: boolean;
  onChange: (itemId: string, fieldId: string, value: string) => void;
};

function DetailFieldControl({ itemId, field, value, disabled, onChange }: DetailFieldControlProps) {
  if (field.kind === "radio") {
    return (
      <fieldset className="detail-card detail-card--flat" aria-label={field.label}>
        <div className="option-group">
          {field.options.map((option) => (
            <label className="option-pill" key={option.id}>
              <input
                checked={value === option.id}
                name={`${itemId}-${field.id}`}
                type="radio"
                onChange={() => {
                  if (disabled) {
                    return;
                  }
                  onChange(itemId, field.id, option.id);
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <label className="detail-card detail-card--input">
      <input
        aria-label={field.label}
        aria-readonly={disabled}
        readOnly={disabled}
        className={disabled ? "is-readonly" : ""}
        inputMode={field.kind === "number" ? "numeric" : "text"}
        placeholder={field.placeholder}
        value={value}
        onChange={(event) => {
          if (disabled) {
            return;
          }
          onChange(itemId, field.id, event.target.value);
        }}
      />
    </label>
  );
}

function getNowLabelFromISO(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    hour12: false,
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default App;
