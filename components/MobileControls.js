import React, { useState, useEffect, useRef } from "react";
import inits from "../engine/inits";

const dispatchKey = (type, keyCode) => {
  const event = new KeyboardEvent(type, {
    keyCode,
    which: keyCode,
    bubbles: true
  });
  Object.defineProperty(event, "keyCode", { get: () => keyCode });
  Object.defineProperty(event, "which", { get: () => keyCode });
  document.dispatchEvent(event);
};

export default function MobileControls({
  keys = {},
  user = {},
  mapNumber = 1,
  mapName = "",
  onSelectItem,
  onSelectSpell,
  isTrading = false
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoPot, setAutoPot] = useState(false);
  const [wheelMode, setWheelMode] = useState("spells");
  const [showMiniMap, setShowMiniMap] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [stickPos, setStickPos] = useState({ x: 0, y: 0 });

  const baseRef = useRef(null);
  const touchIdRef = useRef(null);
  const activeDirRef = useRef(null);

  const up = keys[0] || 38;
  const down = keys[1] || 40;
  const left = keys[2] || 37;
  const right = keys[3] || 39;
  const usar = keys[4] || 85;
  const atacar = keys[5] || 17;
  const agarrar = keys[6] || 65;
  const equipar = keys[7] || 69;
  const meditar = 77;

  useEffect(() => {
    if (!autoPot) return;
    const interval = setInterval(() => {
      dispatchKey("keydown", usar);
      dispatchKey("keyup", usar);
    }, 220);
    return () => clearInterval(interval);
  }, [autoPot, usar]);

  useEffect(() => {
    const interval = setInterval(() => {
      dispatchKey("keydown", agarrar);
      dispatchKey("keyup", agarrar);
    }, 450);
    return () => clearInterval(interval);
  }, [agarrar]);

  const setDirection = (newDir) => {
    if (activeDirRef.current === newDir) return;
    if (activeDirRef.current !== null) dispatchKey("keyup", activeDirRef.current);
    if (newDir !== null) dispatchKey("keydown", newDir);
    activeDirRef.current = newDir;
  };

  const updateJoystick = (clientX, clientY) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = 42;

    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setStickPos({ x: dx, y: dy });

    if (dist < 14) {
      setDirection(null);
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? right : left);
    } else {
      setDirection(dy > 0 ? down : up);
    }
  };

  const resetJoystick = () => {
    touchIdRef.current = null;
    setStickPos({ x: 0, y: 0 });
    setDirection(null);
  };

  const onJoyTouchStart = (e) => {
    e.preventDefault();
    if (touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    updateJoystick(touch.clientX, touch.clientY);
  };

  const onJoyTouchMove = (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        updateJoystick(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const onJoyTouchEnd = (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        resetJoystick();
        break;
      }
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        if (window.screen && window.screen.orientation && window.screen.orientation.lock) {
          window.screen.orientation.lock("landscape").catch(() => {});
        }
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        setIsFullscreen(false);
      }
    } catch (e) {}
  };
  const tapBtn = (code) => ({
    onTouchStart: (e) => {
      e.preventDefault();
      dispatchKey("keydown", code);
      dispatchKey("keyup", code);
    },
    onClick: () => {
      dispatchKey("keydown", code);
      dispatchKey("keyup", code);
    }
  });

  const circleStyle = (size, extra = {}) => ({
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    backgroundColor: "rgba(15, 20, 28, 0.82)",
    border: "2px solid rgba(212, 175, 55, 0.85)",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "10px",
    fontWeight: "bold",
    textAlign: "center",
    userSelect: "none",
    touchAction: "none",
    boxShadow: "0 2px 8px rgba(0,0,0,0.75)",
    ...extra
  });

  const hpPct = user.maxHp ? Math.min(100, Math.round((user.hp / user.maxHp) * 100)) : 100;
  const mpPct = user.maxMana ? Math.min(100, Math.round((user.mana / user.maxMana) * 100)) : 100;

  const userSpells = user.spells || {};
  const userItems = user.items || {};
  const slots = Array.of(1, 2, 3, 4, 5);

  const arcPositions = [
    { bottom: "6px", left: "10px" },
    { bottom: "62px", left: "0px" },
    { top: "18px", left: "34px" },
    { top: "0px", left: "92px" },
    { top: "24px", right: "4px" }
  ];

  const getSlotImage = (slot) => {
    if (wheelMode === "spells") {
      const sp = userSpells[slot];
      return sp && sp.idSpell ? `/static/spells/${sp.idSpell}.png` : null;
    }
    const it = userItems[slot];
    if (it && it.grhIndex && inits && inits.graphics && inits.graphics[it.grhIndex]) {
      return `/static/graficos/${inits.graphics[it.grhIndex].numFile}.png`;
    }
    return null;
  };

  const triggerSlot = (slot) => {
    if (wheelMode === "spells") {
      if (onSelectSpell) onSelectSpell(slot);
    } else {
      if (onSelectItem) onSelectItem(slot);
      dispatchKey("keydown", equipar);
      dispatchKey("keyup", equipar);
    }
  };

  const mapZoom = typeof window !== "undefined" ? Math.max(window.innerWidth / 544, window.innerHeight / 544) : 1.1;

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}>
      <style>{`
        body, html {
          overflow: hidden !important;
          background: #000 !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        #background, #foreground, #items, #techos, #textos, #mouseEvent {
          position: fixed !important;
          top: 50% !important;
          left: 50% !important;
          width: 544px !important;
          height: 544px !important;
          transform: translate(-50%, -50%) scale(${mapZoom}) !important;
          transform-origin: center center !important;
        }
        #console {
          display: ${showChat ? "block" : "none"} !important;
          position: fixed !important;
          top: 54px !important;
          left: 12px !important;
          width: 260px !important;
          max-height: 110px !important;
          background: rgba(10, 14, 20, 0.85) !important;
          border: 1.5px solid #d4af37 !important;
          border-radius: 8px !important;
          padding: 6px !important;
          z-index: 10002 !important;
          font-size: 11px !important;
          overflow-y: auto !important;
          pointer-events: auto !important;
        }
        div[class*="content_right"],
        div[class*="macros"],
        div[class*="openConsole"] {
          display: none !important;
        }
      `}</style>

      {/* BARRAS SUPERIORES + BOTONES FULL Y CHAT */}
      <div style={{ position: "absolute", top: "8px", left: "12px", display: "flex", flexDirection: "column", gap: "5px", pointerEvents: "auto", zIndex: 10001 }}>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <div style={{ width: "108px", height: "14px", background: "rgba(0,0,0,0.75)", border: "1px solid #d4af37", borderRadius: "8px", overflow: "hidden", position: "relative" }}>
            <div style={{ width: `${hpPct}%`, height: "100%", background: "#c62828" }} />
            <span style={{ position: "absolute", inset: 0, fontSize: "9px", color: "#fff", textAlign: "center", lineHeight: "14px", fontWeight: "bold" }}>
              HP {user.hp || 0}/{user.maxHp || 0}
            </span>
          </div>
          <div style={{ width: "108px", height: "14px", background: "rgba(0,0,0,0.75)", border: "1px solid #d4af37", borderRadius: "8px", overflow: "hidden", position: "relative" }}>
            <div style={{ width: `${mpPct}%`, height: "100%", background: "#1565c0" }} />
            <span style={{ position: "absolute", inset: 0, fontSize: "9px", color: "#fff", textAlign: "center", lineHeight: "14px", fontWeight: "bold" }}>
              MP {user.mana || 0}/{user.maxMana || 0}
            </span>
          </div>
          <span style={{ fontSize: "11px", color: "#ffd54f", fontWeight: "bold", textShadow: "1px 1px 2px #000" }}>
            💰 {user.gold || 0}
          </span>
        </div>

        <div style={{ display: "flex", gap: "6px" }}>
          <button type="button" onClick={toggleFullscreen} style={{ padding: "4px 10px", borderRadius: "14px", background: "rgba(15, 20, 28, 0.85)", border: "1.5px solid #d4af37", color: "#f5d77f", fontSize: "10px", fontWeight: "bold" }}>
            {isFullscreen ? "✕ Salir" : "⛶ Full"}
          </button>
          <button type="button" onClick={() => setShowChat((c) => !c)} style={{ padding: "4px 10px", borderRadius: "14px", background: showChat ? "rgba(35, 75, 145, 0.92)" : "rgba(15, 20, 28, 0.85)", border: "1.5px solid #d4af37", color: "#fff", fontSize: "10px", fontWeight: "bold" }}>
            {showChat ? "✕ Chat" : "💬 Chat"}
          </button>
        </div>
      </div>

      {/* BOTON MAPA ARRIBA A LA DERECHA + MINIMAPA EXPANDIBLE */}
      <div style={{ position: "absolute", top: "10px", right: "14px", display: "flex", gap: "6px", pointerEvents: "auto", zIndex: 10003 }}>
        {showMiniMap ? (
          <button type="button" onClick={() => setMapExpanded((e) => !e)} style={{ padding: "7px 10px", borderRadius: "18px", background: "rgba(35, 75, 145, 0.92)", border: "2px solid #f0c24b", color: "#fff", fontSize: "11px", fontWeight: "bold" }}>
            {mapExpanded ? "🔍 Achicar" : "🔍 Expandir"}
          </button>
        ) : null}
        <button type="button" onClick={() => setShowMiniMap((m) => !m)} style={{ padding: "7px 12px", borderRadius: "18px", background: showMiniMap ? "rgba(180, 125, 25, 0.95)" : "rgba(15, 20, 28, 0.85)", border: "2px solid #f0c24b", color: "#fff", fontSize: "11px", fontWeight: "bold" }}>
          {showMiniMap ? "✕ Cerrar" : "🗺️ Mapa"}
        </button>
      </div>

      {/* VENTANA SOLO DEL MINIMAPA CON TU UBICACION */}
      {showMiniMap ? (
        <div
          style={{
            position: "fixed",
            top: mapExpanded ? "50%" : "48px",
            left: mapExpanded ? "50%" : "auto",
            right: mapExpanded ? "auto" : "14px",
            transform: mapExpanded ? "translate(-50%, -50%) scale(2.1)" : "none",
            background: "rgba(15, 20, 28, 0.94)",
            border: "2px solid #f0c24b",
            borderRadius: "10px",
            padding: "6px",
            pointerEvents: "auto",
            zIndex: 10004,
            textAlign: "center"
          }}
        >
          <div style={{ fontSize: "9px", color: "#f5d77f", fontWeight: "bold", marginBottom: "4px" }}>
            {mapName || `Mapa ${mapNumber}`} {user.pos ? `(${user.pos.x}, ${user.pos.y})` : ""}
          </div>
          <div
            style={{
              width: "100px",
              height: "100px",
              margin: "0 auto",
              position: "relative",
              backgroundImage: mapNumber ? `url('/static/imgs_mapas/${mapNumber}.png')` : "none",
              backgroundSize: "100px 100px",
              border: "1px solid #888"
            }}
          >
            {user.pos ? (
              <div
                style={{
                  position: "absolute",
                  top: `${user.pos.y - 2}px`,
                  left: `${user.pos.x - 2}px`,
                  width: "5px",
                  height: "5px",
                  borderRadius: "50%",
                  background: "#ff1744",
                  border: "1px solid #fff"
                }}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {/* JOYSTICK ANALOGICO IZQUIERDO */}
      <div ref={baseRef} onTouchStart={onJoyTouchStart} onTouchMove={onJoyTouchMove} onTouchEnd={onJoyTouchEnd} onTouchCancel={resetJoystick} style={{ position: "absolute", left: "24px", bottom: "24px", width: "126px", height: "126px", borderRadius: "50%", background: "rgba(15, 20, 28, 0.52)", border: "2px solid rgba(212, 175, 55, 0.65)", pointerEvents: "auto", touchAction: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "radial-gradient(circle, rgba(240,194,75,0.9), rgba(145,105,25,0.85))", border: "2px solid #fff3c4", transform: `translate(${stickPos.x}px, ${stickPos.y}px)` }} />
      </div>

      {/* BOTONES INFERIORES: MEDITAR + ABRIR PUERTAS + AUTO-POTEO SEPARADO UN RENGLON A LA DERECHA */}
      <div style={{ position: "absolute", right: "225px", bottom: "18px", display: "flex", alignItems: "center", gap: "12px", pointerEvents: "auto" }}>
        <div {...tapBtn(meditar)} style={circleStyle(48)}>🧘<span style={{ fontSize: "8px" }}>Meditar</span></div>
        <div {...tapBtn(usar)} style={circleStyle(48)}>🚪<span style={{ fontSize: "8px" }}>Abrir</span></div>
        <div
          onTouchStart={(e) => { e.preventDefault(); setAutoPot((p) => !p); }}
          onClick={() => setAutoPot((p) => !p)}
          style={circleStyle(48, {
          background: autoPot ? "rgba(35, 125, 55, 0.95)" : "rgba(15, 20, 28, 0.82)",
          borderColor: autoPot ? "#8cff9b" : "#d4af37"
        })}
        >
          🧪
          <span style={{ fontSize: "8px" }}>{autoPot ? "Auto ON" : "Auto POT"}</span>
        </div>
      </div>
    </div>
  );
}
