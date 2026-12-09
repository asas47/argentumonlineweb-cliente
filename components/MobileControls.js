import React, { useState, useEffect, useRef } from "react";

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

export default function MobileControls({ keys = {} }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoPot, setAutoPot] = useState(false);
  const [autoGrab, setAutoGrab] = useState(false);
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
  const meditar = 77;

  // Auto-Poteo: usa la pocion seleccionada en el inventario cada 220ms
  useEffect(() => {
    if (!autoPot) return;
    const interval = setInterval(() => {
      dispatchKey("keydown", usar);
      dispatchKey("keyup", usar);
    }, 220);
    return () => clearInterval(interval);
  }, [autoPot, usar]);

  // Auto-Agarrar: levanta oro/items del suelo automaticamente cada 350ms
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
    if (activeDirRef.current !== null) {
      dispatchKey("keyup", activeDirRef.current);
    }
    if (newDir !== null) {
      dispatchKey("keydown", newDir);
    }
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
    background: "rgba(15, 20, 28, 0.72)",
    border: "2px solid rgba(212, 175, 55, 0.75)",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "11px",
    fontWeight: "bold",
    userSelect: "none",
    touchAction: "none",
    boxShadow: "0 2px 8px rgba(0,0,0,0.65)",
    ...extra
  });

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999
      }}
    >
      {/* BARRA SUPERIOR IZQUIERDA: PANTALLA COMPLETA + AUTO-POT + AUTO-AGARRAR */}
      <div
        style={{
          position: "absolute",
          top: "10px",
          left: "12px",
          display: "flex",
          gap: "8px",
          pointerEvents: "auto",
          zIndex: 10000
        }}
      >
        <button
          type="button"
          onClick={toggleFullscreen}
          style={{
            padding: "6px 10px",
            borderRadius: "16px",
            background: "rgba(15, 20, 28, 0.82)",
            border: "1.5px solid rgba(212, 175, 55, 0.8)",
            color: "#f5d77f",
            fontSize: "11px",
            fontWeight: "bold"
          }}
        >
          {isFullscreen ? "✕ Salir" : "⛶ Full"}
        </button>

        <button
          type="button"
          onClick={() => setAutoPot((prev) => !prev)}
          style={{
            padding: "6px 10px",
            borderRadius: "16px",
            background: autoPot
              ? "rgba(180, 30, 30, 0.9)"
              : "rgba(15, 20, 28, 0.82)",
            border: autoPot
              ? "1.5px solid #ff8a8a"
              : "1.5px solid rgba(212, 175, 55, 0.6)",
            color: "#fff",
            fontSize: "11px",
            fontWeight: "bold"
          }}
        >
          🧪 Auto-Pot: {autoPot ? "ON" : "OFF"}
        </button>

        <button
          type="button"
          onClick={() => setAutoGrab((prev) => !prev)}
          style={{
            padding: "6px 10px",
            borderRadius: "16px",
            background: autoGrab
              ? "rgba(30, 135, 65, 0.9)"
              : "rgba(15, 20, 28, 0.82)",
            border: autoGrab
              ? "1.5px solid #8affb2"
              : "1.5px solid rgba(212, 175, 55, 0.6)",
            color: "#fff",
            fontSize: "11px",
            fontWeight: "bold"
          }}
        >
          🧲 Auto-Agarrar: {autoGrab ? "ON" : "OFF"}
        </button>
      </div>

      {/* JOYSTICK ANALOGICO IZQUIERDO */}
      <div
        ref={baseRef}
        onTouchStart={onJoyTouchStart}
        onTouchMove={onJoyTouchMove}
        onTouchEnd={onJoyTouchEnd}
        onTouchCancel={resetJoystick}
        style={{
          position: "absolute",
          left: "24px",
          bottom: "24px",
          width: "130px",
          height: "130px",
          borderRadius: "50%",
          background: "rgba(15, 20, 28, 0.52)",
          border: "2px solid rgba(212, 175, 55, 0.65)",
          boxShadow: "inset 0 0 18px rgba(0,0,0,0.65)",
          pointerEvents: "auto",
          touchAction: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <div
          style={{
            width: "54px",
            height: "54px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(240,194,75,0.9), rgba(145,105,25,0.85))",
            border: "2px solid #fff3c4",
            boxShadow: "0 3px 10px rgba(0,0,0,0.75)",
            transform: `translate(${stickPos.x}px, ${stickPos.y}px)`,
            transition: touchIdRef.current === null ? "transform 0.1s ease-out" : "none"
          }}
        />
      </div>

      {/* BOTONES INFERIORES CENTRALES: MEDITAR / USAR / AGARRAR */}
      <div
        style={{
          position: "absolute",
          right: "225px",
          bottom: "20px",
          display: "flex",
          gap: "12px",
          pointerEvents: "auto"
        }}
      >
        <div {...tapBtn(meditar)} style={circleStyle(52)}>
          🧘
          <span style={{ fontSize: "9px" }}>Meditar</span>
        </div>
        <div {...tapBtn(usar)} style={circleStyle(52)}>
          🧪
          <span style={{ fontSize: "9px" }}>Usar</span>
        </div>
        <div {...tapBtn(agarrar)} style={circleStyle(52)}>
          ✋
          <span style={{ fontSize: "9px" }}>Agarrar</span>
        </div>
      </div>

      {/* RUEDA DE ACCION DERECHA ESTILO AO MOBILE */}
      <div
        style={{
          position: "absolute",
          right: "18px",
          bottom: "18px",
          width: "195px",
          height: "195px",
          pointerEvents: "auto"
        }}
      >
        <div
          {...tapBtn(49)}
          style={circleStyle(48, { position: "absolute", bottom: "6px", left: "10px" })}
        >
          🔥
          <span style={{ fontSize: "9px" }}>1</span>
        </div>
        <div
          {...tapBtn(50)}
          style={circleStyle(48, { position: "absolute", bottom: "62px", left: "0px" })}
        >
          ⚡
          <span style={{ fontSize: "9px" }}>2</span>
        </div>
                <div
          {...tapBtn(51)}
          style={circleStyle(48, { position: "absolute", top: "18px", left: "34px" })}
        >
          ❄️
          <span style={{ fontSize: "9px" }}>3</span>
        </div>
        <div
          {...tapBtn(52)}
          style={circleStyle(48, { position: "absolute", top: "0px", left: "92px" })}
        >
          👻
          <span style={{ fontSize: "9px" }}>4</span>
        </div>
        <div
          {...tapBtn(53)}
          style={circleStyle(48, { position: "absolute", top: "24px", right: "4px" })}
        >
          👁️
          <span style={{ fontSize: "9px" }}>5</span>
        </div>
        <div
          {...tapBtn(atacar)}
          style={circleStyle(82, {
            position: "absolute",
            right: "16px",
            bottom: "16px",
            background: "radial-gradient(circle, rgba(165,35,25,0.88), rgba(45,12,10,0.92))",
            border: "3px solid #f0c24b",
            fontSize: "28px"
          })}
        >
          👊
          <span style={{ fontSize: "10px" }}>Atacar</span>
        </div>
      </div>
    </div>
  );
}
