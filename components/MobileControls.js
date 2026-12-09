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
  onSelectItem,
  onSelectSpell,
  isTrading = false
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoPot, setAutoPot] = useState(false);
  const [autoGrab, setAutoGrab] = useState(false);
  const [wheelMode, setWheelMode] = useState("spells");
  const [drawerTab, setDrawerTab] = useState(null);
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
    if (isTrading) setDrawerTab("inv");
  }, [isTrading]);

  useEffect(() => {
    if (!autoPot) return;
    const interval = setInterval(() => {
      dispatchKey("keydown", usar);
      dispatchKey("keyup", usar);
    }, 220);
    return () => clearInterval(interval);
  }, [autoPot, usar]);

  useEffect(() => {
    if (!autoGrab) return;
    const interval = setInterval(() => {
      dispatchKey("keydown", agarrar);
      dispatchKey("keyup", agarrar);
    }, 350);
    return () => clearInterval(interval);
  }, [autoGrab, agarrar]);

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
  const toggleDrawer = (tab) => {
    setDrawerTab((prev) => (prev === tab ? null : tab));
    setTimeout(() => {
      const selector = tab === "inv" ? '[class*="tab_inv"], [class*="inventory"]' : '[class*="tab_spell"], [class*="spell"]';
      const el = document.querySelector(selector);
      if (el && el.click) el.click();
    }, 40);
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
      dispatchKey("keydown", usar);
      dispatchKey("keyup", usar);
    }
  };

  const uniformScale = typeof window !== "undefined" ? Math.min(window.innerWidth / 440, window.innerHeight / 420) : 1;

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}>
      <style>{`
        body, html {
          overflow: hidden !important;
          background: #0b0d10 !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        #background, #foreground, #items, #techos, #textos, #mouseEvent {
          position: fixed !important;
          top: 50% !important;
          left: 50% !important;
          width: 544px !important;
          height: 544px !important;
          transform: translate(-50%, -50%) scale(${uniformScale}) !important;
          transform-origin: center center !important;
          will-change: transform;
        }
        #console {
          position: fixed !important;
          top: 52px !important;
          left: 12px !important;
          width: 245px !important;
          max-height: 84px !important;
          background: rgba(0, 0, 0, 0.42) !important;
          border-radius: 8px !important;
          z-index: 9990 !important;
          font-size: 11px !important;
        }
        div[class*="outer"] > div:nth-child(2),
        div[class*="footer"] {
          display: ${drawerTab ? "block" : "none"} !important;
          position: fixed !important;
          top: 48px !important;
          right: 12px !important;
          z-index: 10002 !important;
          max-height: 84vh !important;
          overflow-y: auto !important;
          border: 2px solid #d4af37 !important;
          border-radius: 10px !important;
          box-shadow: 0 8px 25px rgba(0,0,0,0.9) !important;
        }
      `}</style>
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
          <button type="button" onClick={toggleFullscreen} style={{ padding: "4px 8px", borderRadius: "14px", background: "rgba(15, 20, 28, 0.85)", border: "1.5px solid #d4af37", color: "#f5d77f", fontSize: "10px", fontWeight: "bold" }}>
            {isFullscreen ? "✕ Salir" : "⛶ Full"}
          </button>
          <button type="button" onClick={() => setAutoPot((p) => !p)} style={{ padding: "4px 8px", borderRadius: "14px", background: autoPot ? "rgba(180, 30, 30, 0.9)" : "rgba(15, 20, 28, 0.85)", border: "1.5px solid #d4af37", color: "#fff", fontSize: "10px", fontWeight: "bold" }}>
            🧪 Pot: {autoPot ? "ON" : "OFF"}
          </button>
          <button type="button" onClick={() => setAutoGrab((p) => !p)} style={{ padding: "4px 8px", borderRadius: "14px", background: autoGrab ? "rgba(30, 135, 65, 0.9)" : "rgba(15, 20, 28, 0.85)", border: "1.5px solid #d4af37", color: "#fff", fontSize: "10px", fontWeight: "bold" }}>
            🧲 Grab: {autoGrab ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div style={{ position: "absolute", top: "10px", right: "14px", display: "flex", gap: "8px", pointerEvents: "auto", zIndex: 10003 }}>
        <button type="button" onClick={() => toggleDrawer("inv")} style={{ padding: "7px 11px", borderRadius: "18px", background: drawerTab === "inv" ? "rgba(180, 125, 25, 0.95)" : "rgba(15, 20, 28, 0.85)", border: "2px solid #f0c24b", color: "#fff", fontSize: "11px", fontWeight: "bold" }}>
          🎒 Mochila
        </button>
        <button type="button" onClick={() => toggleDrawer("spells")} style={{ padding: "7px 11px", borderRadius: "18px", background: drawerTab === "spells" ? "rgba(35, 75, 145, 0.95)" : "rgba(15, 20, 28, 0.85)", border: "2px solid #f0c24b", color: "#fff", fontSize: "11px", fontWeight: "bold" }}>
          📖 Hechizos
        </button>
      </div>

      <div ref={baseRef} onTouchStart={onJoyTouchStart} onTouchMove={onJoyTouchMove} onTouchEnd={onJoyTouchEnd} onTouchCancel={resetJoystick} style={{ position: "absolute", left: "24px", bottom: "24px", width: "126px", height: "126px", borderRadius: "50%", background: "rgba(15, 20, 28, 0.52)", border: "2px solid rgba(212, 175, 55, 0.65)", pointerEvents: "auto", touchAction: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "radial-gradient(circle, rgba(240,194,75,0.9), rgba(145,105,25,0.85))", border: "2px solid #fff3c4", transform: `translate(${stickPos.x}px, ${stickPos.y}px)` }} />
      </div>

      <div style={{ position: "absolute", right: "220px", bottom: "18px", display: "flex", gap: "10px", pointerEvents: "auto" }}>
        <div {...tapBtn(meditar)} style={circleStyle(48)}>🧘<span style={{ fontSize: "8px" }}>Meditar</span></div>
        <div {...tapBtn(usar)} style={circleStyle(48)}>🚪<span style={{ fontSize: "8px" }}>Abrir/Usar</span></div>
        <div {...tapBtn(agarrar)} style={circleStyle(48)}>✋<span style={{ fontSize: "8px" }}>Agarrar</span></div>
      </div>

      <div style={{ position: "absolute", right: "16px", bottom: "16px", width: "198px", height: "198px", pointerEvents: "auto" }}>
        <button type="button" onTouchStart={(e) => { e.preventDefault(); setWheelMode((m) => (m === "spells" ? "items" : "spells")); }} onClick={() => setWheelMode((m) => (m === "spells" ? "items" : "spells"))} style={{ position: "absolute", top: "-18px", left: "0px", padding: "4px 9px", borderRadius: "12px", background: wheelMode === "spells" ? "rgba(35, 75, 145, 0.92)" : "rgba(145, 95, 25, 0.92)", border: "1.5px solid #f0c24b", color: "#fff", fontSize: "10px", fontWeight: "bold", zIndex: 10002 }}>
          {wheelMode === "spells" ? "🔮 Hechizos" : "🎒 Objetos"}
        </button>

        {slots.map((slot, idx) => {
          const imgUrl = getSlotImage(slot);
          return (
            <div
              key={slot}
              onTouchStart={(e) => { e.preventDefault(); triggerSlot(slot); }}
              onClick={() => triggerSlot(slot)}
              style={circleStyle(50, {
                position: "absolute",
                ...arcPositions[idx],
                backgroundImage: imgUrl ? `url('${imgUrl}')` : "none",
                backgroundSize: "34px 34px",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center"
              })}
            >
              {!imgUrl && <span style={{ fontSize: "9px", color: "#bbb" }}>{slot}</span>}
            </div>
          );
        })}

        <div {...tapBtn(atacar)} style={circleStyle(80, { position: "absolute", right: "14px", bottom: "14px", background: "radial-gradient(circle, rgba(165,35,25,0.9), rgba(45,12,10,0.94))", border: "3px solid #f0c24b", fontSize: "26px" })}>
          👊<span style={{ fontSize: "10px" }}>Atacar</span>
        </div>
      </div>
    </div>
  );
}
