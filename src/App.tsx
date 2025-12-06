import { useState, useEffect } from "react";
import "./App.css";

type Screen = "home" | "history" | "settings" | "alert";

type DetectionEvent = {
  type: "siren" | "horn";
  confidence: "H" | "M" | "L";
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");

  // 마지막으로 감지된 소리 정보
  const [lastDetection, setLastDetection] = useState<DetectionEvent | null>(null);

  // 현재 “감시 중인” 소리 타입 (기본: 사이렌)
  const [currentType, setCurrentType] =
    useState<DetectionEvent["type"]>("siren");

  // 마지막으로 알림을 닫은 시간
  const [lastAlertClosedAt, setLastAlertClosedAt] = useState<number | null>(
    null
  );

  // 홈 화면에서 “곧 알림 뜨기 직전” 연출 여부
  const [isPreAlert, setIsPreAlert] = useState(false);

  // 🔔 알림 시뮬레이션 버튼 또는 자동 감지 시 호출할 함수
  const handleSimulateAlert = () => {
    const now = Date.now();

    // 이전 알림 닫고 20초 이상 지났으면, 다른 소리 타입으로 바꿀 수 있게
    let typeToUse: DetectionEvent["type"] = currentType;
    if (lastAlertClosedAt && now - lastAlertClosedAt > 20000) {
      const all: DetectionEvent["type"][] = ["siren", "horn"];
      const others = all.filter((t) => t !== currentType);
      typeToUse = others[Math.floor(Math.random() * others.length)];
      setCurrentType(typeToUse);
    }

    // 처음 감지될 때의 신뢰도 (H/M/L 중 랜덤)
    const confidences: DetectionEvent["confidence"][] = ["H", "M", "L"];
    const initialConfidence =
      confidences[Math.floor(Math.random() * confidences.length)];

    setLastDetection({
      type: typeToUse,
      confidence: initialConfidence,
    });

    // ⚠ 알림 뜨기 2초 전에 소리 수준을 확 올리는 연출
    setIsPreAlert(true);
    setTimeout(() => {
      setScreen("alert");
      setIsPreAlert(false);
    }, 2000);
  };

  // 알림 닫기 눌렀을 때
  const handleAlertClose = () => {
    setScreen("home");
    setLastAlertClosedAt(Date.now());
  };

  return (
    <div className="app-root">
      <div className="phone-frame">
        <div className="phone-header">
          <span className="app-title">Danger Sound Detection</span>
        </div>

        <div className="phone-screen">
          {screen === "home" && (
            <HomeScreen
              onSimulateAlert={handleSimulateAlert}
              isPreAlert={isPreAlert}
            />
          )}

          {screen === "history" && <HistoryScreen />}

          {screen === "settings" && <SettingsScreen />}

          {screen === "alert" && (
            <AlertScreen onBack={handleAlertClose} event={lastDetection} />
          )}
        </div>

        {/* 탭바 */}
        <div className="tab-bar">
          <button
            className={`tab-button ${
              screen === "home" || screen === "alert" ? "active" : ""
            }`}
            onClick={() => setScreen("home")}
          >
            홈
          </button>
          <button
            className={`tab-button ${screen === "history" ? "active" : ""}`}
            onClick={() => setScreen("history")}
          >
            기록
          </button>
          <button
            className={`tab-button ${screen === "settings" ? "active" : ""}`}
            onClick={() => setScreen("settings")}
          >
            설정
          </button>
        </div>
      </div>
    </div>
  );
}


type HomeScreenProps = {
  onSimulateAlert: () => void;
  isPreAlert: boolean;
};

function HomeScreen({ onSimulateAlert, isPreAlert }: HomeScreenProps) {
  const [earphoneOn, setEarphoneOn] = useState(true);
  const [sensitivityHigh, setSensitivityHigh] = useState(false);

  // 소리 수준(색칠된 막대 개수: 0~20)
  const [soundLevel, setSoundLevel] = useState(2);

  // 🔊 소리 수준 애니메이션 + 자동 감지 로직
  useEffect(() => {
    // 👉 이어폰이 꺼져 있으면: 항상 0%, 회색 막대
    if (!earphoneOn) {
      setSoundLevel(0);
      return; // interval 생성 안 함
    }

    const interval = setInterval(() => {
      let nextLevel: number;

      if (isPreAlert) {
        // 알림 직전: 소리가 많이 난 것처럼 (높은 레벨)
        nextLevel = 12 + Math.floor(Math.random() * 7); // 12~18
      } else {
        // 평소: 낮은 레벨만 살살 움직임
        nextLevel = 1 + Math.floor(Math.random() * 4); // 1~4
      }

      setSoundLevel(nextLevel);

      // ⚠ 감지 민감도 = "높음"일 때:
      //   초록색 수준(낮은 레벨)이라도 소리가 있으면 바로 위험 알림으로 전환
      if (!isPreAlert && sensitivityHigh && nextLevel > 0) {
        onSimulateAlert();
      }
    }, 400); // 0.4초마다 갱신

    return () => clearInterval(interval);
  }, [isPreAlert, earphoneOn, sensitivityHigh, onSimulateAlert]);

  // 퍼센트 표시 (이어폰 꺼져 있으면 무조건 0%)
  const soundPercent = earphoneOn
    ? Math.round((soundLevel / 20) * 100)
    : 0;

  return (
    <div className="home-container">
      {/* 상단 아이콘 */}
      <div className="icon-wrap">
        <div className="circle-icon">🎧</div>
      </div>

      <h2 className="main-title">위험 소리 감지</h2>
      <p className="subtitle">
        {earphoneOn ? "위험 소리를 듣는 중..." : "감지 대기 중..."}
      </p>

      {/* 이어폰 상태 카드 */}
      <div className={`status-card ${earphoneOn ? "on" : "off"}`}>
        <div className="status-left">
          <div className={`status-icon ${earphoneOn ? "green" : "orange"}`}>
            🎧
          </div>
          <div>
            <div className="status-title">이어폰 상태</div>
            <div
              className={`status-desc ${
                earphoneOn ? "green-text" : "orange-text"
              }`}
            >
              {earphoneOn ? "연결됨" : "연결 안 됨"}
            </div>
          </div>
        </div>

        <button
          className={`status-toggle ${earphoneOn ? "toggle-on" : "toggle-off"}`}
          onClick={() => setEarphoneOn(!earphoneOn)}
        >
          {earphoneOn ? "켜짐" : "꺼짐"}
        </button>
      </div>

      {/* 소리 수준 */}
      <div className="sound-header">
        <span>소리 수준</span>
        <span>{soundPercent}%</span>
      </div>

      <div className="sound-graph">
        {Array.from({ length: 20 }).map((_, i) => {
          // 기본 색은 회색
          let colorClass = "gray";

          // 👉 이어폰이 켜져 있어야만 색이 입혀짐
          if (earphoneOn && i < soundLevel) {
            if (soundLevel < 7) {
              colorClass = "green"; // 낮은 수준
            } else if (soundLevel < 12) {
              colorClass = "yellow"; // 중간
            } else {
              colorClass = "red"; // 높음
            }
          }

          return (
            <div
              key={i}
              className={`bar ${colorClass}`}
              style={{ height: `${(i + 4) * 4}px` }}
            ></div>
          );
        })}
      </div>

      {/* 감지 민감도 카드 */}
      <div className="sensitivity-card">
        <div className="sens-left">
          <div className="sens-title">감지 민감도</div>
          <div className="sens-desc">
            {sensitivityHigh
              ? "위험 소리를 민감하게 감지합니다"
              : "일반 감지 모드입니다"}
          </div>
        </div>

        <div className="toggle-wrap">
          <span className="label-off">일반</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={sensitivityHigh}
              onChange={(e) => setSensitivityHigh(e.target.checked)}
            />
            <span className="slider"></span>
          </label>
          <span className="label-on">높음</span>
        </div>
      </div>

      {/* 알림 시뮬레이션 버튼 */}
      <button className="alert-button" onClick={onSimulateAlert}>
        ⚠ 알림 시뮬레이션
      </button>
    </div>
  );
}


function SettingsScreen() {
  const [sensitivity, setSensitivity] = useState(45); // 감지 민감도 상태

  // 슬라이더 배경: 왼쪽은 진한 색, 오른쪽은 연한 회색
  const sliderStyle = {
    background: `linear-gradient(to right, #000 ${sensitivity}%, #e5e7eb ${sensitivity}%)`,
  };

  return (
    <div className="settings-container">
      {/* 제목 */}
      <h2 className="settings-title">설정</h2>
      <p className="settings-subtitle">소리 감지 옵션을 설정하세요</p>

      {/* 이어폰 감지 카드 */}
      <div className="settings-card">
        <div className="card-left">
          <div className="card-icon green">🎧</div>
          <div>
            <div className="card-title">이어폰 감지</div>
            <div className="card-desc">이어폰이 연결되었습니다</div>
          </div>
        </div>
        <div className="card-status-icon">✔</div>
      </div>

      {/* 감지 민감도 슬라이더 */}
      <div className="settings-card">
        <div className="card-left">
          <div className="card-icon blue">🔊</div>
          <div>
            <div className="card-title">감지 민감도</div>
            {/* 현재 값 표시 */}
            <div className="card-desc">{sensitivity}%</div>
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={sensitivity}
          onChange={(e) => setSensitivity(Number(e.target.value))}
          className="sensitivity-slider"
          style={sliderStyle}
        />

        <div className="sensitivity-labels">
          <span>낮은 민감도</span>
          <span>높은 민감도</span>
        </div>
      </div>

      {/* 감지할 소리 종류 */}
      <div className="settings-card">
        <div className="section-header">
          <div className="section-title">감지할 소리 종류</div>
          <div className="section-desc">감지할 소리를 선택하세요</div>
        </div>

        {renderToggle("사이렌", "경찰차, 구급차, 소방차")}
        {renderToggle("자동차 경적", "차량 접근 경고음")}
        {renderToggle("비상 경보", "공공 경보 시스템")}
        {renderToggle("공사 소음", "드릴 소음")}
      </div>
    </div>
  );
}


/* 🔧 재사용 토글 항목 */
function renderToggle(title: string, desc: string) {
  return (
    <div className="toggle-item">
      <div>
        <div className="toggle-title">{title}</div>
        <div className="toggle-desc">{desc}</div>
      </div>

      <label className="switch">
        <input type="checkbox" />
        <span className="slider"></span>
      </label>
    </div>
  );
}


function HistoryScreen() {
  const events = [
    {
      id: 1,
      type: "사이렌",
      icon: "🚨",
      timeAgo: "43분 전",
      reliability: "신뢰도 높음",
      level: "high",
      location: "약 30m 왼쪽",
    },
    {
      id: 2,
      type: "경적",
      icon: "🚗",
      timeAgo: "1시간 전",
      reliability: "신뢰도 높음",
      level: "high",
      location: "약 10m 오른쪽",
    },
    {
      id: 3,
      type: "사이렌",
      icon: "🚨",
      timeAgo: "2시간 전",
      reliability: "신뢰도 중간",
      level: "mid",
      location: "약 100m 왼쪽",
    },
    {
      id: 4,
      type: "경적",
      icon: "🚗",
      timeAgo: "3시간 전",
      reliability: "신뢰도 낮음",
      level: "low",
      location: "약 100m 앞쪽",
    },
  ];

  return (
    <div className="history-container">
      <h2 className="history-title">감지 기록</h2>
      <p className="history-subtitle">최근 감지된 위험 소리 목록</p>

      {/* 상단 요약 카드 3개 */}
      <div className="history-summary-row">
        <div className="history-summary-card">
          <div className="summary-value">12</div>
          <div className="summary-label">오늘</div>
        </div>
        <div className="history-summary-card">
          <div className="summary-value">47</div>
          <div className="summary-label">이번 주</div>
        </div>
        <div className="history-summary-card">
          <div className="summary-value">183</div>
          <div className="summary-label">전체 기록</div>
        </div>
      </div>

      {/* 감지 이벤트 리스트 */}
      <div className="history-list">
        {events.map((ev) => (
          <div key={ev.id} className="history-item">
            <div className="history-item-main">
              <div className="history-left">
                <div className="history-icon-circle">
                  <span className="history-icon">{ev.icon}</span>
                </div>
                <div>
                  <div className="history-type">{ev.type}</div>
                  <span
                    className={`reliability-badge reliability-${ev.level}`}
                  >
                    {ev.reliability}
                  </span>
                  <div className="history-location">{ev.location}</div>
                </div>
              </div>

              <div className="history-right">
                <span className="time-icon">🕒</span>
                <span className="time-text">{ev.timeAgo}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type AlertScreenProps = {
  onBack: () => void;
  event: DetectionEvent | null;
};

function AlertScreen({ onBack, event }: AlertScreenProps) {
  // 화면에 보여줄 신뢰도 (부모의 event를 기반으로 흔들기용)
  const [displayConfidence, setDisplayConfidence] =
    useState<DetectionEvent["confidence"]>("H");

  // event가 바뀌면 초기 신뢰도 동기화
  useEffect(() => {
    if (event?.confidence) {
      setDisplayConfidence(event.confidence);
    }
  }, [event]);

  // 1.5초마다 신뢰도 H/M/L 랜덤으로 변경 (같은 소리에서 왔다갔다)
  useEffect(() => {
    const interval = setInterval(() => {
      const options: DetectionEvent["confidence"][] = ["H", "M", "L"];
      const next =
        options[Math.floor(Math.random() * options.length)];
      setDisplayConfidence(next);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const confidence = displayConfidence;

  const detectedText =
    event?.type === "siren"
      ? "주변에서 사이렌이 감지되었습니다"
      : event?.type === "horn"
      ? "주변에서 차량 경적이 감지되었습니다"
      : "위험 소리가 감지되었습니다";

  // 배경색: 신뢰도에 따라 다르게
  const rootClass =
    confidence === "H"
      ? "alert-root alert-bg-high"
      : confidence === "M"
      ? "alert-root alert-bg-mid"
      : "alert-root alert-bg-low";

  return (
    <div className={rootClass}>
      {/* 상단 경고 배너 */}
      <div className="alert-warning">
        <div className="alert-warning-title">위험 소리 감지됨</div>
        <div className="alert-warning-sub">주변 상황에 주의하세요</div>
      </div>

      {/* 감지 내용 카드 */}
      <div className="alert-card">
        <div className="alert-card-title">감지된 소리</div>
        <div className="alert-detected-text">{detectedText}</div>

        <div className="alert-status-pill">
          <span className="status-dot">●</span>
          <span>알림 작동 중</span>
        </div>

        <div className="alert-divider" />

        <div className="alert-section-label">신뢰도</div>
        <div className="alert-confidence-row">
          {/* H */}
          <div
            className={
              "conf-chip " +
              (confidence === "H"
                ? "conf-chip-high"
                : "conf-chip-disabled")
            }
          >
            <span className="conf-badge">H</span>
            <span className="conf-text-main">높음</span>
          </div>

          {/* M */}
          <div
            className={
              "conf-chip " +
              (confidence === "M"
                ? "conf-chip-mid"
                : "conf-chip-disabled")
            }
          >
            <span className="conf-badge">M</span>
            <span className="conf-text-main">중간</span>
          </div>

          {/* L */}
          <div
            className={
              "conf-chip " +
              (confidence === "L"
                ? "conf-chip-high" // 원하면 별도 low 스타일로 바꾸기
                : "conf-chip-disabled")
            }
          >
            <span className="conf-badge">L</span>
            <span className="conf-text-main">낮음</span>
          </div>
        </div>
      </div>

      {/* 이어폰 볼륨 카드 */}
      <div className="alert-volume-card">
        <span className="volume-icon">🎧</span>
        <span className="volume-text">이어폰의 볼륨을 줄입니다</span>
      </div>

      {/* 하단 닫기 바 */}
      <div className="alert-close-bar" onClick={onBack}>
        <span className="close-x">×</span>
        <span className="close-text">알림 닫기</span>
      </div>
    </div>
  );
}