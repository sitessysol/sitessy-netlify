import * as T from "three";
export function start(button: HTMLButtonElement) {
  const fig = button.closest("figure")!;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;
  renderer.setSize(900, 900, false);
  const camera = new T.OrthographicCamera(-3.6, 3.6, 3.6, -3.6, 0.1, 100);
  camera.position.z = 12;
  const scene = new T.Scene(),
    group = new T.Group();
  const shape = new T.Shape();
  shape.moveTo(1.7, 2.65);
  shape.lineTo(-1.05, 2.65);
  shape.bezierCurveTo(-3, 2.65, -3, 0, -1.25, -0.32);
  shape.lineTo(1, -0.78);
  shape.bezierCurveTo(1.7, -0.92, 1.55, -1.65, 0.94, -1.65);
  shape.lineTo(-1.7, -1.65);
  shape.lineTo(-1.7, -2.65);
  shape.lineTo(1.05, -2.65);
  shape.bezierCurveTo(3, -2.65, 3, 0, 1.25, 0.32);
  shape.lineTo(-1, 0.78);
  shape.bezierCurveTo(-1.7, 0.92, -1.55, 1.65, -0.94, 1.65);
  shape.lineTo(1.7, 1.65);
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.015,
    bevelSize: 0.022,
    bevelThickness: 0.022,
    bevelSegments: 3,
  });
  const metal = new T.MeshPhongMaterial({
    color: 0x444548,
    specular: 0xffffff,
    shininess: 24,
  });
  const accent = new T.MeshBasicMaterial({ color: 0xc0ff00 });
  for (let i = -13; i <= 13; i++) {
    const layer = new T.Mesh(geo, Math.abs(i) < 2 ? accent : metal);
    layer.position.z = i * 0.074;
    group.add(layer);
  }
  scene.add(group, new T.AmbientLight(0xffffff, 0.48));
  for (const x of [-4, 4]) {
    const light = new T.DirectionalLight(0xffffff, 2);
    light.position.set(x, 5, x);
    scene.add(light);
  }
  group.rotation.set(0.22, -0.54, 0.16);
  function draw() {
    renderer.render(scene, camera);
  }
  draw();
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Rotate S with arrow keys or drag");
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      group.rotation.y += e.movementX * 0.015;
      group.rotation.x += e.movementY * 0.015;
      draw();
    }
  };
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      group.rotation.y += e.key === "ArrowRight" ? 0.2 : -0.2;
      draw();
    }
  };
  fig.prepend(canvas);
  fig.querySelector("img")!.hidden = true;
  button.textContent = "Close 3D ×";
  canvas.focus({ preventScroll: true });
  button.onclick = () => {
    canvas.remove();
    fig.querySelector("img")!.hidden = false;
    button.textContent = "⟳  Explore in 3D";
    geo.dispose();
    metal.dispose();
    accent.dispose();
    renderer.dispose();
    button.onclick = () => start(button);
  };
}
