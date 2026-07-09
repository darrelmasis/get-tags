const art = `
███   ██████    ██     ██   ███
██    ██   ██   ███   ███    ██
██    ██   ██   ████ ████    ██
██    ██   ██   ██ ███ ██    ██
██    ██   ██   ██  █  ██    ██
███   ██████    ██     ██   ███
`;

export function printSignature() {
  const titleStyle = [
    "color: #2563eb",
    "font-family: monospace",
    "font-size: 12px",
    "font-weight: bold",
    "line-height: 1.2",
  ].join(";");

  const tagStyle = [
    "color: #ffffff",
    "background: #2563eb",
    "padding: 2px 8px",
    "border-radius: 6px",
    "font-weight: bold",
  ].join(";");

  console.log(`%c${art}`, titleStyle);
  console.log("%c[DM] · Fichas", tagStyle);
}
