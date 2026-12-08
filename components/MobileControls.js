import React from "react";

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
  const up = keys[0] || 38;
  const down = keys[1] || 40;
  const left = keys[2] || 37;
  const right = keys[3] || 39;
  const usar = keys[4] || 85;
  const atacar = keys[5] || 17;
  const agarrar = keys[6] || 65;
  const meditar = 77;

  const holdBtn = (code) => ({
    onTouchStart: (e) => {
      e.preventDefault();
      dispatchKey("keydown", code);
    },
    onTouchEnd: (e) => {
      e.preventDefault();
      dispatchKey("keyup", code);
    },
    onMouseDown: () => dispatchKey("keydown", code),
    onMouseUp: () => dispatchKey("keyup", code)
  });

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
      {/* CRUCETA DIRECCIONAL IZQUIERDA */}
      <div
        style={{
          position: "absolute",
          left: "18px",
          bottom: "22px",
          width: "150px",
          height: "150px",
          pointerEvents: "auto"
        }}
      >
        <div
          {...holdBtn(up)}
          style={circleStyle(48, { position: "absolute", top: 0, left: "51px" })}
        >
          ▲
        </div>
        <div
          {...holdBtn(down)}
          style={circleStyle(48, { position: "absolute", bottom: 0, left: "51px" })}
        >
          ▼
        </div>
        <div
          {...holdBtn(left)}
          style={circleStyle(48, { position: "absolute", top: "51px", left: 0 })}
        >
          ◀
        </div>
        <div
          {...holdBtn(right)}
          style={circleStyle(48, { position: "absolute", top: "51px", right: 0 })}
        >
          ▶
        </div>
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
        {/* Arco de Hechizos / Macros 1 a 5 */}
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

        {/* Boton central grande: ATACAR */}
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
