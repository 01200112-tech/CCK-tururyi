// =========================================================
// 本家リスペクト：ジャック＆サリー Canvas 描画関数
// =========================================================
function drawJackFace(ctx, r) {
  ctx.fillStyle = "#f8f9fa";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#212529";
  ctx.stroke();

  ctx.fillStyle = "#111";
  ctx.save();
  ctx.translate(-r * 0.36, -r * 0.14);
  ctx.rotate(0.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.22, r * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(r * 0.36, -r * 0.14);
  ctx.rotate(-0.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.22, r * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.ellipse(-r * 0.08, r * 0.16, r * 0.045, r * 0.075, -0.2, 0, Math.PI * 2);
  ctx.ellipse(r * 0.08, r * 0.16, r * 0.045, r * 0.075, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#111";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, r * 0.05, r * 0.56, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  for (let a = 0.3; a <= 0.71; a += 0.1) {
    const px = Math.cos(a * Math.PI) * r * 0.56;
    const py = r * 0.05 + Math.sin(a * Math.PI) * r * 0.56;
    ctx.beginPath();
    ctx.moveTo(px - 2, py - 3);
    ctx.lineTo(px + 2, py + 3);
    ctx.stroke();
  }

  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.moveTo(0, r * 0.78);
  ctx.lineTo(-r * 0.36, r * 0.64);
  ctx.lineTo(-r * 0.26, r * 0.94);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, r * 0.78);
  ctx.lineTo(r * 0.36, r * 0.64);
  ctx.lineTo(r * 0.26, r * 0.94);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, r * 0.78, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawSallyFace(ctx, r) {
  ctx.fillStyle = "#90e0ef";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#c1121f";
  ctx.beginPath();
  ctx.arc(0, -r * 0.1, r * 0.98, Math.PI * 0.92, Math.PI * 2.08);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.32, 0, -r * 0.55);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.32, -r * 0.96, -r * 0.05);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#780000";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-r * 0.34, r * 0.06, r * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.34, r * 0.06, r * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(-r * 0.32, r * 0.07, r * 0.1, 0, Math.PI * 2);
  ctx.arc(r * 0.32, r * 0.07, r * 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#111";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, -r * 0.28);
  ctx.lineTo(r * 0.5, -r * 0.28);
  ctx.stroke();
  for (let x = -0.36; x <= 0.37; x += 0.24) {
    ctx.beginPath();
    ctx.moveTo(r * x, -r * 0.35);
    ctx.lineTo(r * x, -r * 0.21);
    ctx.stroke();
  }

  ctx.strokeStyle = "#9b2226";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, r * 0.22, r * 0.34, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.22, r * 0.45);
  ctx.lineTo(-r * 0.28, r * 0.54);
  ctx.moveTo(r * 0.22, r * 0.45);
  ctx.lineTo(r * 0.28, r * 0.54);
  ctx.stroke();
}
