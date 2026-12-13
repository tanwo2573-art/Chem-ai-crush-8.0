import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  inspect,
  templates,
  validGraph,
  type Graph,
  type Symbol9,
  type Bond,
} from "./models";

const colors = { H: 0xf9f7ff, O: 0xfa5167, N: 0x7465ff, C: 0x394263 };
export default function Molecule({ lang }: { lang: number }) {
  const t = (a: string, b: string) => (lang ? b : a);
  const [graph, set] = useState<Graph>(templates[3]),
    [mode, style] = useState(0),
    [a, first] = useState(0),
    [b, second] = useState(1);
  const [error, fail] = useState(false),
    [notice, msg] = useState("");
  const target = useRef<HTMLDivElement>(null);
  const analysis = inspect(graph),
    preset = templates.find((m) => m === graph);
  function replace(g: Graph) {
    set(g);
    first(0);
    second(g.atoms.length > 1 ? 1 : 0);
    msg("");
  }
  useEffect(() => {
    const el = target.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      fail(true);
      return;
    }
    el.append(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(40, 1, 0.01, 300);
    scene.background = new THREE.Color(0x211442);
    const positions = graph.atoms.map(
      ([, x, y, z]) => new THREE.Vector3(x, y, z),
    );
    const center = new THREE.Box3()
      .setFromPoints(positions)
      .getCenter(new THREE.Vector3());
    const group = new THREE.Group();
    group.position.copy(center).negate();
    scene.add(group);
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(3, 6, 5);
    scene.add(light, new THREE.HemisphereLight(0xffffff, 0xcac1ff, 1.8));
    const sphere = new THREE.SphereGeometry(1, 32, 22),
      rod = new THREE.CylinderGeometry(1, 1, 1, 12);
    const materials = new Map<number, THREE.MeshStandardMaterial>();
    function mat(color: number) {
      if (!materials.has(color))
        materials.set(
          color,
          new THREE.MeshStandardMaterial({ color, roughness: 0.28 }),
        );
      return materials.get(color)!;
    }
    graph.atoms.forEach(([s], i) => {
      const ball = new THREE.Mesh(sphere, mat(colors[s]));
      ball.position.copy(positions[i]);
      ball.scale.setScalar(
        mode === 2
          ? 0.1
          : mode === 1
            ? { C: 1.7, H: 1.2, O: 1.52, N: 1.55 }[s]
            : s === "H"
              ? 0.25
              : 0.4,
      );
      group.add(ball);
    });
    for (const [i, j, n] of graph.bonds) {
      const delta = positions[j].clone().sub(positions[i]),
        len = delta.length();
      if (!len) continue;
      const direction = delta.normalize(),
        offset = new THREE.Vector3()
          .crossVectors(
            direction,
            Math.abs(direction.z) > 0.9
              ? new THREE.Vector3(0, 1, 0)
              : new THREE.Vector3(0, 0, 1),
          )
          .normalize();
      for (let q = 0; q < n; q++) {
        const stick = new THREE.Mesh(rod, mat(0x60e4d8));
        stick.scale.set(
          mode === 2 ? 0.025 : 0.06,
          len,
          mode === 2 ? 0.025 : 0.06,
        );
        stick.position
          .copy(positions[i])
          .lerp(positions[j], 0.5)
          .addScaledVector(offset, 0.17 * (q - (n - 1) / 2));
        stick.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction,
        );
        group.add(stick);
      }
    }
    const controls = new OrbitControls(camera, renderer.domElement);
    const draw = () => renderer.render(scene, camera);
    const size = () => {
      const w = Math.max(el.clientWidth, 1),
        h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    };
    camera.position.z =
      ((Math.max(...positions.map((p) => p.distanceTo(center))) +
        (mode === 1 ? 1.8 : 0.6)) *
        3.2) /
      Math.min(1, el.clientWidth / el.clientHeight || 1);
    controls.update();
    controls.addEventListener("change", draw);
    const observer = new ResizeObserver(size);
    observer.observe(el);
    size();
    return () => {
      observer.disconnect();
      controls.dispose();
      sphere.dispose();
      rod.dispose();
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [graph, mode]);
  function bond(n: number) {
    const rest = graph.bonds.filter(
      ([x, y]) => !((x === a && y === b) || (x === b && y === a)),
    );
    set({ atoms: graph.atoms, bonds: n ? [...rest, [a, b, n]] : rest });
  }
  function remove() {
    const bonds = graph.bonds
      .filter(([x, y]) => x !== a && y !== a)
      .map(([x, y, n]): Bond => [x > a ? x - 1 : x, y > a ? y - 1 : y, n]);
    replace({ atoms: graph.atoms.filter((_, i) => i !== a), bonds });
  }
  function storage(save: boolean) {
    try {
      if (save)
        localStorage.setItem(
          "chem9-model",
          JSON.stringify({ atoms: graph.atoms, bonds: graph.bonds }),
        );
      else {
        const data = JSON.parse(localStorage.getItem("chem9-model") || "null");
        if (!validGraph(data)) throw Error();
        replace(data);
      }
      msg(
        save
          ? t("Құрылғыда сақталды", "Сохранено на устройстве")
          : t("Жүктелді", "Загружено"),
      );
    } catch {
      msg(t("Сақталған модель қолжетімсіз", "Модель недоступна"));
    }
  }
  return (
    <section>
      <h2>CHEM Molecule 3D</h2>
      {templates.map((m) => (
        <button
          key={m.label}
          aria-pressed={m === preset}
          onClick={() => replace(m)}
        >
          {m.label}
        </button>
      ))}
      <div
        ref={target}
        style={{
          height: error ? "auto" : "min(55vh,380px)",
          borderRadius: 24,
          overflow: "hidden",
          margin: "12px 0",
        }}
      />
      {error ? (
        <p>
          {t(
            "WebGL жоқ. Төменде байланыстар тізімі берілген.",
            "Нет WebGL. Ниже список связей.",
          )}
        </p>
      ) : (
        <>
          {[
            t("Шар және өзек", "Шары и стержни"),
            t("Көлемдік", "Объёмная"),
            t("Қаңқа", "Каркас"),
          ].map((m, i) => (
            <button key={m} aria-pressed={mode === i} onClick={() => style(i)}>
              {m}
            </button>
          ))}
          <button
            onClick={() => {
              const l = document.createElement("a");
              l.href = target.current!.querySelector("canvas")!.toDataURL();
              l.download = analysis.formula + ".png";
              l.click();
            }}
          >
            PNG ↓
          </button>
        </>
      )}
      <h2>
        {analysis.formula} · {analysis.mass} {t("г/моль", "г/моль")}
      </h2>
      {preset ? (
        <p>
          {lang ? preset.ru : preset.note} ·{" "}
          {t("Жалпы заряд", "Суммарный заряд")} 0
        </p>
      ) : (
        <p>
          {t(
            "Өңделген сызба. Кеңістіктік пішіні мен заряды расталмаған.",
            "Эскиз. Геометрия и заряд не подтверждены.",
          )}
        </p>
      )}
      {(!analysis.connected || analysis.incomplete.length > 0) && (
        <p role="alert">
          {t(
            "Байланыс пен валенттілікті тексеріңіз",
            "Проверьте связи и валентности",
          )}{" "}
          {analysis.incomplete.join(", ")}
        </p>
      )}
      <p>
        {graph.bonds
          .map(
            ([x, y, n]) =>
              graph.atoms[x][0] +
              (x + 1) +
              ["", "–", "=", "≡"][n] +
              graph.atoms[y][0] +
              (y + 1),
          )
          .join(" · ")}
      </p>
      <details>
        <summary>{t("Құрылымды өзгерту", "Изменить структуру")}</summary>
        {[a, b].map((v, i) => (
          <label key={i}>
            {i ? "B" : "A"}
            <select
              value={v}
              onChange={(e) => (i ? second : first)(Number(e.target.value))}
            >
              {graph.atoms.map(([s], j) => (
                <option key={j} value={j}>
                  {s}
                  {j + 1}
                </option>
              ))}
            </select>
          </label>
        ))}
        {[0, 1, 2, 3].map((n) => (
          <button key={n} disabled={a === b} onClick={() => bond(n)}>
            A {["×", "–", "=", "≡"][n]} B
          </button>
        ))}
        <div>
          {(Object.keys(colors) as Symbol9[]).map((s) => (
            <button
              key={s}
              disabled={graph.atoms.length >= 32}
              onClick={() => {
                const [, x, y, z] = graph.atoms[a];
                const angle = graph.atoms.length * 2.4;
                const next: Graph = {
                  atoms: [
                    ...graph.atoms,
                    [
                      s,
                      x + 1.3 * Math.cos(angle),
                      y + 1.3 * Math.sin(angle),
                      z,
                    ],
                  ],
                  bonds: [...graph.bonds, [a, graph.atoms.length, 1]],
                };
                if (validGraph(next)) {
                  set(next);
                  second(graph.atoms.length);
                }
              }}
            >
              A + {s}
            </button>
          ))}
          <button disabled={graph.atoms.length === 1} onClick={remove}>
            {t("A атомын өшіру", "Удалить атом A")}
          </button>
        </div>
      </details>
      <button onClick={() => storage(true)}>{t("Сақтау", "Сохранить")}</button>
      <button onClick={() => storage(false)}>
        {t("Қайта ашу", "Открыть")}
      </button>
      <span role="status">{notice}</span>
    </section>
  );
}
