"use client";
import { useState, useEffect, useRef } from "react";
import * as THREE from "three";

// ─── DESIGN TOKENS ───────────────────────────────────────────────
const COLORS = {
  concrete: "#B0A898",
  concreteLight: "#D6D0C8",
  concreteDark: "#6B6560",
  blueprint: "#0A2342",
  blueprintMid: "#0D3A6E",
  steel: "#1A6FBF",
  steelLight: "#4A9FEF",
  accent: "#E8A020",
  accentHot: "#F5C842",
  white: "#F8F6F2",
  offWhite: "#EEEBE5",
  text: "#1C1A18",
  textMuted: "#6B6560",
  success: "#2A7A4B",
  danger: "#C0392B",
  bg: "#F0EDE8",
};

// ─── MOCK DATA ────────────────────────────────────────────────────
const MOCK_PROJECTS = [
  { id: 1, title: "Villa Contemporaine R+1", author: "Aïcha Kaboré", avatar: "AK", likes: 284, views: 1420, type: "Villa", surface: "180m²", software: "Revit", tags: ["BIM","Contemporain","R+1"], img: "villa", time: "il y a 2h" },
  { id: 2, title: "Immeuble Collectif R+4", author: "Sébastien Marceau", avatar: "SM", likes: 167, views: 892, type: "Collectif", surface: "1200m²", software: "ArchiCAD", tags: ["Collectif","R+4","BBC"], img: "immeuble", time: "il y a 5h" },
  { id: 3, title: "Maison Bioclimatique", author: "Fatou Diallo", avatar: "FD", likes: 341, views: 2100, type: "Maison", surface: "120m²", software: "SketchUp", tags: ["Bioclimatique","Éco","Passif"], img: "bioclim", time: "il y a 1j" },
  { id: 4, title: "Pont Piétonnier Bois", author: "Omar Traoré", avatar: "OT", likes: 521, views: 3400, type: "Ouvrage", surface: "42m linéaire", software: "Tekla", tags: ["Bois","Structure","Ouvrage d'art"], img: "pont", time: "il y a 2j" },
];

const MOCK_PLANS = [
  { id: 1, name: "Maison F4 – Plan Standard", surface: "95m²", rooms: 4, floors: 1, budget: "45 000€", style: "Moderne", free: true, downloads: 1240 },
  { id: 2, name: "Villa Méditerranéenne", surface: "220m²", rooms: 6, floors: 2, budget: "180 000€", style: "Méditerranéen", free: false, downloads: 840 },
  { id: 3, name: "Duplex Économique", surface: "70m²", rooms: 3, floors: 2, budget: "28 000€", style: "Économique", free: true, downloads: 2100 },
  { id: 4, name: "Ferme Éco-Construction", surface: "160m²", rooms: 5, floors: 1, budget: "95 000€", style: "Écologique", free: false, downloads: 560 },
];

const MOCK_JOBS = [
  { id: 1, company: "Bouygues Construction", role: "Stage Ingénieur Structure", location: "Paris, France", type: "Stage", duration: "6 mois", salary: "1 200€/mois", skills: ["Revit","Eurocode","Béton armé"], logo: "BC", hot: true },
  { id: 2, company: "Cabinet Diébédo", role: "Architecte Junior", location: "Ouagadougou, BF", type: "CDI", duration: "Permanent", salary: "Négociable", skills: ["ArchiCAD","Dessin","BIM"], logo: "CD", hot: true },
  { id: 3, company: "Vinci Energies", role: "Technicien VRD", location: "Lyon, France", type: "CDD", duration: "12 mois", salary: "2 100€/mois", skills: ["AutoCAD","VRD","Réseaux"], logo: "VE", hot: false },
  { id: 4, company: "BTP Sahel SARL", role: "Chef de Chantier", location: "Dakar, SN", type: "CDI", duration: "Permanent", salary: "À définir", skills: ["Gestion chantier","MS Project","Béton"], logo: "BS", hot: false },
];

const MOCK_QA = [
  { id: 1, q: "Quel ferraillage pour une dalle de 4x6m en zone sismique 2b ?", votes: 47, answers: 12, tags: ["Structure","Ferraillage","Séisme"], author: "K. Sawadogo", time: "3h" },
  { id: 2, q: "Comment calculer la résistance d'un poteau béton armé 30x30 ?", votes: 38, answers: 8, tags: ["Béton armé","Calcul","Eurocode 2"], author: "M. Dupont", time: "1j" },
  { id: 3, q: "Logiciel gratuit pour modélisation BIM étudiants ?", votes: 91, answers: 23, tags: ["BIM","Logiciels","Gratuit"], author: "A. Traoré", time: "2j" },
];

// ─── ICONS SVG ────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const paths = {
    home: "M3 12l9-9 9 9M5 10v9h5v-5h4v5h5v-9",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M9 7a4 4 0 100 8 4 4 0 000-8z",
    cube: "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12",
    search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
    bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
    heart: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z",
    download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",
    briefcase: "M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2",
    plus: "M12 5v14M5 12h14",
    share: "M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13",
    message: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
    tag: "M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82zM7 7h.01",
    map: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6z",
    star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    chevronR: "M9 18l6-6-6-6",
    x: "M18 6L6 18M6 6l12 12",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name] || paths.star} />
    </svg>
  );
};

// ─── PROJECT CARD ─────────────────────────────────────────────────
const ProjectCard = ({ project, onClick }) => {
  const gradients = {
    villa: `linear-gradient(135deg, #2d4a6b 0%, #4a8fa8 50%, #7fc4b8 100%)`,
    immeuble: `linear-gradient(135deg, #3d3530 0%, #6b5a4e 50%, #a08070 100%)`,
    bioclim: `linear-gradient(135deg, #1a4a2e 0%, #2d7a4a 50%, #5aaa6a 100%)`,
    pont: `linear-gradient(135deg, #4a3520 0%, #8b6030 50%, #c49050 100%)`,
  };
  return (
    <div onClick={onClick} style={{ background: "#fff", borderRadius: 12, overflow: "hidden", cursor: "pointer", border: `1px solid ${COLORS.concreteLight}`, transition: "all 0.2s", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.12)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; }}>
      <div style={{ height: 180, background: gradients[project.img] || gradients.villa, display: "flex", alignItems: "flex-end", padding: "16px", position: "relative" }}>
        {/* Grid overlay for blueprint effect */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <div style={{ position: "relative", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {project.tags.map(t => (
            <span key={t} style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", color: "#fff", fontSize: 11, padding: "3px 8px", borderRadius: 20, fontWeight: 600, letterSpacing: "0.5px" }}>{t}</span>
          ))}
        </div>
      </div>
      <div style={{ padding: "14px 16px 16px" }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, color: COLORS.text, fontFamily: "Georgia, serif", letterSpacing: "-0.3px" }}>{project.title}</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.blueprint, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{project.avatar}</div>
          <span style={{ fontSize: 13, color: COLORS.textMuted }}>{project.author}</span>
          <span style={{ marginLeft: "auto", fontSize: 11, color: COLORS.textMuted }}>{project.time}</span>
        </div>
        <div style={{ display: "flex", gap: 16, borderTop: `1px solid ${COLORS.offWhite}`, paddingTop: 12 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: COLORS.textMuted }}><Icon name="heart" size={14} /> {project.likes}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: COLORS.textMuted }}><Icon name="eye" size={14} /> {project.views}</span>
          <span style={{ marginLeft: "auto", fontSize: 12, background: COLORS.offWhite, color: COLORS.textMuted, padding: "2px 8px", borderRadius: 6, fontWeight: 600 }}>{project.surface}</span>
        </div>
      </div>
    </div>
  );
};

// ─── 3D SIMULATOR (Three.js) ──────────────────────────────────────
const Simulator3D = ({ onClose }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef({});
  const [step, setStep] = useState(0);
  const [rotating, setRotating] = useState(true);

  const steps = [
    { label: "Fondations", color: "#8B7355", desc: "Semelles filantes béton C25/30" },
    { label: "Murs RDC", color: "#A08878", desc: "Parpaings 20×20×50 + chainage BA" },
    { label: "Dalle", color: "#B0A898", desc: "Dalle béton armé 15cm, Ø8@20" },
    { label: "Murs R+1", color: "#A08878", desc: "Prolongement maçonnerie R+1" },
    { label: "Toiture", color: "#6B4E3D", desc: "Charpente bois + tuiles terre cuite" },
    { label: "Finitions", color: "#D4C8BC", desc: "Enduits + peinture + menuiseries" },
  ];

  useEffect(() => {
    if (!mountRef.current) return;
    const W = mountRef.current.clientWidth, H = mountRef.current.clientHeight;

    // Scene
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0A1929);
    scene.fog = new THREE.Fog(0x0A1929, 30, 80);

    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 200);
    camera.position.set(14, 10, 14);
    camera.lookAt(0, 3, 0);

    // Grid
    const grid = new THREE.GridHelper(30, 30, 0x1A3A5C, 0x0D2A4E);
    scene.add(grid);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffe0b2, 1.2);
    sun.position.set(12, 18, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x4499ff, 0.3);
    fill.position.set(-8, 5, -8);
    scene.add(fill);

    // Build house progressively
    const parts = [];

    const makeMesh = (geo, color, y = 0, wireframe = false) => {
      const mat = wireframe
        ? new THREE.MeshBasicMaterial({ color: 0x4499ff, wireframe: true, transparent: true, opacity: 0.3 })
        : new THREE.MeshLambertMaterial({ color });
      const m = new THREE.Mesh(geo, mat);
      m.receiveShadow = true;
      m.castShadow = true;
      return m;
    };

    // Foundation slab
    const found = makeMesh(new THREE.BoxGeometry(10, 0.4, 8), 0x8B7355);
    found.position.set(0, 0.2, 0);
    parts.push(found);

    // Walls ground floor (4 walls)
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xC4A882 });
    const wallGeo = new THREE.BoxGeometry(10, 3, 0.3);
    const wallGeoS = new THREE.BoxGeometry(0.3, 3, 8);
    [[-3.85, 1.9, 0], [3.85, 1.9, 0]].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wallGeoS, wallMat); w.position.set(x, y, z); w.castShadow = true; parts.push(w);
    });
    [0, 4.15].forEach((x, i) => {
      const w = new THREE.Mesh(wallGeo, wallMat);
      const zOff = i === 0 ? -3.85 : 3.85;
      w.position.set(0, 1.9, zOff); w.castShadow = true; parts.push(w);
    });

    // Door opening (front wall modification via small box to simulate)
    const doorFrame = makeMesh(new THREE.BoxGeometry(1.2, 2.4, 0.4), 0x6B4E3D);
    doorFrame.position.set(-1, 1.6, -3.85);
    parts.push(doorFrame);

    // Ceiling slab
    const ceil = makeMesh(new THREE.BoxGeometry(10, 0.3, 8), 0xB0A898);
    ceil.position.set(0, 3.35, 0);
    parts.push(ceil);

    // Second floor walls
    [[-3.85, 5.2, 0], [3.85, 5.2, 0]].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wallGeoS, wallMat); w.position.set(x, y, z); parts.push(w);
    });
    [0, 4.15].forEach((x, i) => {
      const w = new THREE.Mesh(wallGeo, wallMat);
      w.position.set(0, 5.2, i === 0 ? -3.85 : 3.85); parts.push(w);
    });

    // Roof (pyramid-like using ConeGeometry)
    const roofGeo = new THREE.ConeGeometry(7.5, 2.5, 4);
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x7A4030 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 8.85, 0);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    parts.push(roof);

    // Windows (blue tinted boxes)
    const winMat = new THREE.MeshLambertMaterial({ color: 0x88AACC, transparent: true, opacity: 0.6 });
    const winGeo = new THREE.BoxGeometry(1.4, 1.2, 0.1);
    [[2, 1.8, -3.9], [-2, 5.2, -3.9], [2, 5.2, 3.9]].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(winGeo, winMat); w.position.set(x, y, z); scene.add(w);
    });

    // Show parts based on step
    const showUpTo = (s) => {
      const counts = [1, 5, 6, 10, 11, parts.length];
      parts.forEach((p, i) => {
        scene.add(p);
        p.visible = i < (counts[s] || parts.length);
      });
    };
    showUpTo(step);
    sceneRef.current = { renderer, scene, camera, showUpTo, parts };

    let angle = 0;
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (sceneRef.current.rotating) {
        angle += 0.005;
        camera.position.x = Math.sin(angle) * 18;
        camera.position.z = Math.cos(angle) * 18;
        camera.lookAt(0, 3, 0);
      }
      renderer.render(scene, camera);
    };
    sceneRef.current.rotating = rotating;
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (sceneRef.current.showUpTo) sceneRef.current.showUpTo(step);
  }, [step]);

  useEffect(() => {
    sceneRef.current.rotating = rotating;
  }, [rotating]);

  const progress = Math.round(((step + 1) / steps.length) * 100);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: COLORS.blueprint, display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(10px)", padding: "14px 24px", display: "flex", alignItems: "center", gap: 16, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ color: COLORS.accent, fontWeight: 800, fontSize: 14, letterSpacing: "2px", textTransform: "uppercase" }}>SIMULATEUR 3D</span>
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Villa Contemporaine R+1</span>
          </div>
          {/* Progress steps */}
          <div style={{ display: "flex", gap: 6 }}>
            {steps.map((s, i) => (
              <button key={i} onClick={() => setStep(i)} style={{ flex: 1, height: 32, borderRadius: 6, border: "none", cursor: "pointer", background: i <= step ? COLORS.accent : "rgba(255,255,255,0.1)", color: i <= step ? COLORS.blueprint : "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700, transition: "all 0.2s", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", padding: "0 6px" }}>
                {i + 1}. {s.label}
              </button>
            ))}
          </div>
        </div>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", width: 36, height: 36, borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="x" size={18} color="#fff" />
        </button>
      </div>

      {/* 3D Viewport */}
      <div style={{ flex: 1, position: "relative" }}>
        <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
        {/* Info overlay */}
        <div style={{ position: "absolute", bottom: 24, left: 24, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(12px)", borderRadius: 12, padding: "16px 20px", border: "1px solid rgba(255,255,255,0.1)", maxWidth: 280 }}>
          <div style={{ color: COLORS.accent, fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 6 }}>ÉTAPE {step + 1}/{steps.length}</div>
          <div style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginBottom: 4, fontFamily: "Georgia, serif" }}>{steps[step].label}</div>
          <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>{steps[step].desc}</div>
          <div style={{ marginTop: 12, height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 2 }}>
            <div style={{ height: "100%", width: `${progress}%`, background: `linear-gradient(90deg, ${COLORS.steel}, ${COLORS.accent})`, borderRadius: 2, transition: "width 0.5s" }} />
          </div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginTop: 4 }}>Progression : {progress}%</div>
        </div>
        {/* Controls */}
        <div style={{ position: "absolute", bottom: 24, right: 24, display: "flex", gap: 8 }}>
          <button onClick={() => setRotating(r => !r)} style={{ background: rotating ? COLORS.accent : "rgba(255,255,255,0.1)", border: "none", color: rotating ? COLORS.blueprint : "#fff", padding: "10px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
            {rotating ? "⏸ PAUSE" : "▶ ROTATE"}
          </button>
          {step < steps.length - 1 && (
            <button onClick={() => setStep(s => s + 1)} style={{ background: COLORS.steel, border: "none", color: "#fff", padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
              Étape suivante →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── PLANS PAGE ───────────────────────────────────────────────────
const PlansPage = ({ onSimulate }) => {
  const [filter, setFilter] = useState("tous");
  const filters = ["tous", "gratuit", "premium", "R+1", "écologique"];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: COLORS.text, margin: "0 0 4px", fontFamily: "Georgia, serif" }}>Bibliothèque de Plans</h2>
        <p style={{ color: COLORS.textMuted, margin: 0, fontSize: 14 }}>5 000+ plans DWG/PDF prêts à télécharger et simuler</p>
      </div>
      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "8px 18px", borderRadius: 24, border: `2px solid ${filter === f ? COLORS.steel : COLORS.concreteLight}`, background: filter === f ? COLORS.steel : "transparent", color: filter === f ? "#fff" : COLORS.textMuted, fontSize: 13, fontWeight: 600, cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s" }}>
            {f}
          </button>
        ))}
      </div>
      {/* Plans grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {MOCK_PLANS.map(plan => (
          <div key={plan.id} style={{ background: "#fff", borderRadius: 12, border: `1px solid ${COLORS.concreteLight}`, overflow: "hidden" }}>
            {/* Blueprint thumbnail */}
            <div style={{ height: 160, background: COLORS.blueprint, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(74,159,239,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(74,159,239,0.15) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {/* Simple floor plan SVG */}
                <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
                  <rect x="5" y="5" width="110" height="80" stroke="#4A9FEF" strokeWidth="2"/>
                  <line x1="55" y1="5" x2="55" y2="85" stroke="#4A9FEF" strokeWidth="1.5"/>
                  <line x1="5" y1="45" x2="55" y2="45" stroke="#4A9FEF" strokeWidth="1.5"/>
                  <rect x="10" y="10" width="18" height="14" stroke="#4A9FEF" strokeWidth="1" fill="rgba(74,159,239,0.1)"/>
                  <text x="62" y="28" fill="#4A9FEF" fontSize="8" fontFamily="monospace">SALON</text>
                  <text x="18" y="22" fill="#4A9FEF" fontSize="6" fontFamily="monospace">CH1</text>
                  <path d="M5 65 Q5 85 25 85" stroke="#E8A020" strokeWidth="1.5" fill="none"/>
                </svg>
              </div>
              {!plan.free && (
                <div style={{ position: "absolute", top: 10, right: 10, background: COLORS.accent, color: COLORS.blueprint, fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 4, letterSpacing: "1px" }}>PREMIUM</div>
              )}
              {plan.free && (
                <div style={{ position: "absolute", top: 10, right: 10, background: COLORS.success, color: "#fff", fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 4, letterSpacing: "1px" }}>GRATUIT</div>
              )}
            </div>
            <div style={{ padding: "16px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700, color: COLORS.text, fontFamily: "Georgia, serif" }}>{plan.name}</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 12 }}>
                {[["Surface", plan.surface], ["Pièces", plan.rooms], ["Étages", `R+${plan.floors - 1}`], ["Budget", plan.budget]].map(([k, v]) => (
                  <div key={k} style={{ background: COLORS.offWhite, borderRadius: 6, padding: "6px 10px" }}>
                    <div style={{ fontSize: 10, color: COLORS.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ flex: 1, padding: "9px", borderRadius: 8, border: `2px solid ${COLORS.concreteLight}`, background: "transparent", color: COLORS.textMuted, fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <Icon name="download" size={14} /> Télécharger
                </button>
                <button onClick={onSimulate} style={{ flex: 1, padding: "9px", borderRadius: 8, border: "none", background: COLORS.blueprint, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <Icon name="cube" size={14} color="#fff" /> Simuler 3D
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── JOBS PAGE ────────────────────────────────────────────────────
const JobsPage = () => (
  <div>
    <div style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: 26, fontWeight: 800, color: COLORS.text, margin: "0 0 4px", fontFamily: "Georgia, serif" }}>Opportunités BTP</h2>
      <p style={{ color: COLORS.textMuted, margin: 0, fontSize: 14 }}>Stages, CDI, CDD pour étudiants et pros BTP</p>
    </div>
    {/* Stats bar */}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
      {[["847", "Offres actives"], ["234", "Entreprises"], ["12k", "Candidatures/mois"], ["78%", "Taux de matching"]].map(([n, l]) => (
        <div key={l} style={{ background: "#fff", border: `1px solid ${COLORS.concreteLight}`, borderRadius: 10, padding: "16px", textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.steel, fontFamily: "Georgia, serif" }}>{n}</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{l}</div>
        </div>
      ))}
    </div>
    {/* Job cards */}
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {MOCK_JOBS.map(job => (
        <div key={job.id} style={{ background: "#fff", border: `1px solid ${job.hot ? COLORS.steel : COLORS.concreteLight}`, borderRadius: 12, padding: "20px", display: "flex", gap: 16, alignItems: "flex-start", position: "relative", overflow: "hidden" }}>
          {job.hot && <div style={{ position: "absolute", top: 0, right: 0, background: COLORS.accent, color: COLORS.blueprint, fontSize: 10, fontWeight: 800, padding: "4px 12px", borderBottomLeftRadius: 8, letterSpacing: "1px" }}>🔥 HOT</div>}
          <div style={{ width: 52, height: 52, borderRadius: 12, background: COLORS.blueprint, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, flexShrink: 0 }}>{job.logo}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text, marginBottom: 2, fontFamily: "Georgia, serif" }}>{job.role}</div>
            <div style={{ fontSize: 13, color: COLORS.steel, fontWeight: 600, marginBottom: 8 }}>{job.company}</div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
              {[[COLORS.blueprint, job.type], ["#555", job.location], [COLORS.success, job.salary]].map(([c, v]) => (
                <span key={v} style={{ fontSize: 12, color: c, fontWeight: 600, background: `${c}15`, padding: "3px 10px", borderRadius: 20 }}>{v}</span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {job.skills.map(s => (
                <span key={s} style={{ fontSize: 11, color: COLORS.textMuted, background: COLORS.offWhite, padding: "2px 8px", borderRadius: 4, fontWeight: 500 }}>{s}</span>
              ))}
            </div>
          </div>
          <button style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: COLORS.steel, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
            Postuler →
          </button>
        </div>
      ))}
    </div>
  </div>
);

// ─── Q&A PAGE ─────────────────────────────────────────────────────
const QAPage = () => {
  const [question, setQuestion] = useState("");
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: COLORS.text, margin: "0 0 4px", fontFamily: "Georgia, serif" }}>Forum Technique BTP</h2>
        <p style={{ color: COLORS.textMuted, margin: 0, fontSize: 14 }}>Posez vos questions, obtenez des réponses d'experts</p>
      </div>
      {/* Ask question box */}
      <div style={{ background: `linear-gradient(135deg, ${COLORS.blueprint}, ${COLORS.blueprintMid})`, borderRadius: 12, padding: "24px", marginBottom: 24 }}>
        <div style={{ color: "#fff", fontWeight: 700, marginBottom: 12, fontSize: 15 }}>💬 Poser une question</div>
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ex: Comment calculer la résistance d'une poutre béton 20x40 cm sous 15kN/m ?" style={{ width: "100%", padding: "12px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          {["Matériaux", "Calcul", "Logiciels", "Normes", "Chantier"].map(t => (
            <span key={t} style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.1)", padding: "4px 10px", borderRadius: 20, cursor: "pointer" }}>{t}</span>
          ))}
          <button style={{ marginLeft: "auto", background: COLORS.accent, border: "none", color: COLORS.blueprint, padding: "8px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Publier</button>
        </div>
      </div>
      {/* Questions list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {MOCK_QA.map(q => (
          <div key={q.id} style={{ background: "#fff", border: `1px solid ${COLORS.concreteLight}`, borderRadius: 12, padding: "18px 20px", display: "flex", gap: 16, cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.steel}
            onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.concreteLight}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 52 }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.steel, fontFamily: "Georgia, serif" }}>{q.votes}</div>
              <div style={{ fontSize: 10, color: COLORS.textMuted, fontWeight: 600 }}>votes</div>
              <div style={{ background: COLORS.offWhite, borderRadius: 6, padding: "3px 8px", marginTop: 4 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.text }}>{q.answers}</div>
                <div style={{ fontSize: 9, color: COLORS.textMuted }}>rép.</div>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 8, fontFamily: "Georgia, serif", lineHeight: 1.4 }}>{q.q}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {q.tags.map(t => <span key={t} style={{ fontSize: 11, color: COLORS.steel, background: `${COLORS.steel}15`, padding: "2px 8px", borderRadius: 4, fontWeight: 600 }}>{t}</span>)}
              </div>
              <div style={{ marginTop: 8, fontSize: 12, color: COLORS.textMuted }}>par <strong>{q.author}</strong> · il y a {q.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PROFILE PAGE ─────────────────────────────────────────────────
const ProfilePage = () => {
  const skills = [
    { name: "AutoCAD", level: 4, color: COLORS.danger },
    { name: "Revit / BIM", level: 3, color: COLORS.steel },
    { name: "SketchUp", level: 5, color: COLORS.success },
    { name: "ArchiCAD", level: 2, color: COLORS.accent },
    { name: "Eurocode 2", level: 3, color: COLORS.blueprintMid },
  ];
  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {/* Cover */}
      <div style={{ height: 160, background: `linear-gradient(135deg, ${COLORS.blueprint} 0%, ${COLORS.steel} 100%)`, borderRadius: "16px 16px 0 0", position: "relative", backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "30px 30px" }}>
        <div style={{ position: "absolute", bottom: -36, left: 24, width: 72, height: 72, borderRadius: "50%", background: COLORS.accent, border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: COLORS.blueprint }}>AK</div>
      </div>
      {/* Info */}
      <div style={{ background: "#fff", border: `1px solid ${COLORS.concreteLight}`, borderTop: "none", borderRadius: "0 0 16px 16px", padding: "50px 24px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: COLORS.text, fontFamily: "Georgia, serif" }}>Aïcha Kaboré</h2>
            <div style={{ color: COLORS.steel, fontWeight: 600, fontSize: 14, marginTop: 2 }}>Étudiante Génie Civil – ENSTP Ouagadougou, Promo 2026</div>
            <div style={{ color: COLORS.textMuted, fontSize: 13, marginTop: 4 }}>📍 Ouagadougou, Burkina Faso · 342 connexions</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ padding: "9px 20px", borderRadius: 8, border: `2px solid ${COLORS.steel}`, background: "transparent", color: COLORS.steel, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Message</button>
            <button style={{ padding: "9px 20px", borderRadius: 8, border: "none", background: COLORS.steel, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+ Connecter</button>
          </div>
        </div>
        {/* Score */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginTop: 20, padding: "16px", background: COLORS.offWhite, borderRadius: 10 }}>
          {[["🏆", "1 240", "BuildScore"], ["📁", "12", "Projets"], ["❤️", "1.8k", "Likes reçus"], ["⭐", "Top 5%", "Promo ENSTP"]].map(([e, v, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 18 }}>{e}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.steel, fontFamily: "Georgia, serif" }}>{v}</div>
              <div style={{ fontSize: 11, color: COLORS.textMuted }}>{l}</div>
            </div>
          ))}
        </div>
        {/* Skills */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 12 }}>Compétences techniques</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {skills.map(sk => (
              <div key={sk.name}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{sk.name}</span>
                  <span style={{ fontSize: 11, color: COLORS.textMuted }}>Niveau {sk.level}/5</span>
                </div>
                <div style={{ height: 6, background: COLORS.offWhite, borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${sk.level * 20}%`, background: sk.color, borderRadius: 3, transition: "width 1s" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Specialties */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 10 }}>Spécialités</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["Génie Civil", "Béton Armé", "Fondations", "Structure", "VRD", "Éco-construction", "BIM Débutant"].map(s => (
              <span key={s} style={{ fontSize: 12, padding: "6px 14px", borderRadius: 24, border: `2px solid ${COLORS.concreteLight}`, color: COLORS.textMuted, fontWeight: 600 }}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────
export default function BuildNetPro() {
  const [page, setPage] = useState("feed");
  const [showSim, setShowSim] = useState(false);
  const [notifs] = useState(7);

  const navItems = [
    { id: "feed", icon: "home", label: "Fil d'actu" },
    { id: "projects", icon: "grid", label: "Projets" },
    { id: "plans", icon: "cube", label: "Plans" },
    { id: "jobs", icon: "briefcase", label: "Opportunités" },
    { id: "qa", icon: "message", label: "Q&A Forum" },
    { id: "profile", icon: "users", label: "Mon profil" },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: COLORS.bg, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {showSim && <Simulator3D onClose={() => setShowSim(false)} />}

      {/* Top Header */}
      <header style={{ background: COLORS.blueprint, padding: "0 24px", height: 60, display: "flex", alignItems: "center", gap: 20, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M3 21V7l9-4 9 4v14H3z" fill={COLORS.blueprint} />
              <rect x="9" y="14" width="6" height="7" fill={COLORS.blueprint} />
              <rect x="6" y="10" width="4" height="3" fill={COLORS.blueprint} />
              <rect x="14" y="10" width="4" height="3" fill={COLORS.blueprint} />
            </svg>
          </div>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: 17, letterSpacing: "-0.5px" }}>BuildNet<span style={{ color: COLORS.accent }}>Pro</span></span>
        </div>
        {/* Search */}
        <div style={{ flex: 1, maxWidth: 460, display: "flex", alignItems: "center", background: "rgba(255,255,255,0.1)", borderRadius: 8, padding: "0 14px", gap: 8, height: 38 }}>
          <Icon name="search" size={16} color="rgba(255,255,255,0.5)" />
          <input placeholder="Rechercher projets, plans, stages, pros..." style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#fff", fontSize: 13 }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>⌘K</span>
        </div>
        {/* Right actions */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => setShowSim(true)} style={{ background: COLORS.accent, border: "none", color: COLORS.blueprint, padding: "8px 16px", borderRadius: 8, fontWeight: 800, fontSize: 12, cursor: "pointer", letterSpacing: "0.5px", display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="cube" size={14} color={COLORS.blueprint} /> SIMULER 3D
          </button>
          <div style={{ position: "relative", cursor: "pointer" }}>
            <Icon name="bell" size={20} color="rgba(255,255,255,0.7)" />
            {notifs > 0 && <div style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: "50%", background: COLORS.danger, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifs}</div>}
          </div>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: COLORS.blueprint, cursor: "pointer" }}>AK</div>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        {/* Sidebar */}
        <nav style={{ width: 220, background: "#fff", borderRight: `1px solid ${COLORS.concreteLight}`, padding: "20px 12px", position: "sticky", top: 60, height: "calc(100vh - 60px)", overflowY: "auto" }}>
          <div style={{ marginBottom: 8, padding: "0 8px", fontSize: 10, fontWeight: 700, color: COLORS.concrete, letterSpacing: "2px", textTransform: "uppercase" }}>Navigation</div>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", background: page === item.id ? `${COLORS.steel}18` : "transparent", color: page === item.id ? COLORS.steel : COLORS.textMuted, fontWeight: page === item.id ? 700 : 500, fontSize: 14, marginBottom: 2, textAlign: "left", transition: "all 0.15s" }}
              onMouseEnter={e => { if (page !== item.id) e.currentTarget.style.background = COLORS.offWhite; }}
              onMouseLeave={e => { if (page !== item.id) e.currentTarget.style.background = "transparent"; }}>
              <Icon name={item.icon} size={18} color={page === item.id ? COLORS.steel : COLORS.textMuted} />
              {item.label}
            </button>
          ))}

          {/* Premium CTA */}
          <div style={{ marginTop: 24, background: `linear-gradient(135deg, ${COLORS.blueprint}, ${COLORS.blueprintMid})`, borderRadius: 10, padding: "16px 14px" }}>
            <div style={{ color: COLORS.accent, fontSize: 12, fontWeight: 800, letterSpacing: "1px", marginBottom: 4 }}>⚡ PREMIUM</div>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Plans DWG natifs + Simu avancée</div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginBottom: 12 }}>9,99€/mois · Annuler à tout moment</div>
            <button style={{ width: "100%", background: COLORS.accent, border: "none", color: COLORS.blueprint, padding: "8px", borderRadius: 6, fontWeight: 800, fontSize: 12, cursor: "pointer" }}>Essai 14j gratuit</button>
          </div>

          {/* Online users */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.concrete, letterSpacing: "2px", textTransform: "uppercase", padding: "0 8px", marginBottom: 8 }}>En ligne (12)</div>
            {["K. Sawadogo", "M. Ben Ali", "S. Ouédraogo"].map(u => (
              <div key={u} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 6 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.steel, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#fff", position: "relative" }}>
                  {u.charAt(0)}{u.split(" ")[1]?.charAt(0)}
                  <div style={{ position: "absolute", bottom: 0, right: 0, width: 8, height: 8, borderRadius: "50%", background: COLORS.success, border: "2px solid #fff" }} />
                </div>
                <span style={{ fontSize: 12, color: COLORS.textMuted }}>{u}</span>
              </div>
            ))}
          </div>
        </nav>

        {/* Main Content */}
        <main style={{ flex: 1, padding: 28, maxWidth: "100%", overflow: "auto" }}>
          {/* FEED */}
          {page === "feed" && (
            <div>
              {/* Welcome banner */}
              <div style={{ background: `linear-gradient(135deg, ${COLORS.blueprint} 0%, ${COLORS.blueprintMid} 60%, ${COLORS.steel} 100%)`, borderRadius: 16, padding: "28px 32px", marginBottom: 28, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "40%", backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "25px 25px" }} />
                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 6 }}>BIENVENUE, AÏCHA 👋</div>
                <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 800, margin: "0 0 8px", fontFamily: "Georgia, serif" }}>Construis ton réseau,<br/>tes plans, ta carrière BTP.</h1>
                <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 20 }}>12 nouvelles opportunités correspondent à ton profil · 3 réponses à tes questions</div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setPage("projects")} style={{ background: "#fff", border: "none", color: COLORS.blueprint, padding: "10px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Voir les projets</button>
                  <button onClick={() => setShowSim(true)} style={{ background: COLORS.accent, border: "none", color: COLORS.blueprint, padding: "10px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Lancer le simulateur 3D ✨</button>
                </div>
              </div>
              {/* Trending */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: COLORS.text, fontFamily: "Georgia, serif" }}>Projets Tendance</h2>
                <button style={{ background: "transparent", border: "none", color: COLORS.steel, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Voir tout →</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                {MOCK_PROJECTS.map(p => <ProjectCard key={p.id} project={p} onClick={() => setPage("projects")} />)}
              </div>
              {/* Quick stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginTop: 24 }}>
                {[
                  { icon: "🌍", val: "47k", label: "Membres actifs", sub: "+12% ce mois" },
                  { icon: "📐", val: "5 200", label: "Plans disponibles", sub: "DWG/PDF/3D" },
                  { icon: "💼", val: "847", label: "Offres actives", sub: "Stages & Emplois" },
                ].map(s => (
                  <div key={s.label} style={{ background: "#fff", border: `1px solid ${COLORS.concreteLight}`, borderRadius: 12, padding: "20px 20px" }}>
                    <div style={{ fontSize: 26, marginBottom: 4 }}>{s.icon}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.text, fontFamily: "Georgia, serif" }}>{s.val}</div>
                    <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 600 }}>{s.label}</div>
                    <div style={{ fontSize: 11, color: COLORS.success, fontWeight: 600, marginTop: 2 }}>{s.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === "projects" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 26, fontWeight: 800, color: COLORS.text, margin: "0 0 4px", fontFamily: "Georgia, serif" }}>Projets de la communauté</h2>
                  <p style={{ color: COLORS.textMuted, margin: 0, fontSize: 14 }}>12 480 projets partagés · Filtrer par logiciel, type, pays</p>
                </div>
                <button style={{ background: COLORS.steel, border: "none", color: "#fff", padding: "10px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon name="plus" size={16} color="#fff" /> Publier un projet
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                {MOCK_PROJECTS.map(p => <ProjectCard key={p.id} project={p} onClick={() => {}} />)}
              </div>
            </div>
          )}

          {page === "plans" && <PlansPage onSimulate={() => setShowSim(true)} />}
          {page === "jobs" && <JobsPage />}
          {page === "qa" && <QAPage />}
          {page === "profile" && <ProfilePage />}
        </main>

        {/* Right sidebar (feed only) */}
        {page === "feed" && (
          <aside style={{ width: 260, padding: "20px 16px", borderLeft: `1px solid ${COLORS.concreteLight}`, background: "#fff", position: "sticky", top: 60, height: "calc(100vh - 60px)", overflowY: "auto" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.concrete, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 14 }}>Questions récentes</div>
            {MOCK_QA.slice(0, 2).map(q => (
              <div key={q.id} onClick={() => setPage("qa")} style={{ marginBottom: 12, padding: "12px", background: COLORS.offWhite, borderRadius: 8, cursor: "pointer" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, lineHeight: 1.4, marginBottom: 6 }}>{q.q.slice(0, 70)}…</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontSize: 11, color: COLORS.steel }}>👍 {q.votes}</span>
                  <span style={{ fontSize: 11, color: COLORS.textMuted }}>💬 {q.answers}</span>
                </div>
              </div>
            ))}
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.concrete, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 14, marginTop: 20 }}>Stages Hot 🔥</div>
            {MOCK_JOBS.filter(j => j.hot).map(j => (
              <div key={j.id} onClick={() => setPage("jobs")} style={{ marginBottom: 10, padding: "10px 12px", background: COLORS.offWhite, borderRadius: 8, cursor: "pointer" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{j.role}</div>
                <div style={{ fontSize: 11, color: COLORS.steel }}>{j.company} · {j.location}</div>
              </div>
            ))}
          </aside>
        )}
      </div>

      {/* Footer */}
      <footer style={{ background: COLORS.blueprint, padding: "16px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>© 2026 BuildNet Pro · Plateforme BTP mondiale</span>
        <div style={{ display: "flex", gap: 20 }}>
          {["À propos", "Confidentialité", "RGPD", "API", "Contact"].map(l => (
            <span key={l} style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer" }}>{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}