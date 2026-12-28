"use client";
import { useState } from "react";
import { RequestForm } from "./RequestForm";
import s from "./PergolaStudio.module.css";

const MODELS = [
 {id:"origen",name:"Origen",tag:"AUTOPORTANTE",desc:"Un espacio independiente, abierto al jardín.",detail:"Cuatro apoyos en el esquema de referencia."},
 {id:"adosada",name:"Adosada",tag:"JUNTO A TU VIVIENDA",desc:"Una extensión natural de la casa hacia el exterior.",detail:"Encuentro con fachada sujeto a estudio técnico."},
 {id:"modular",name:"Modular",tag:"AMPLIABLE",desc:"Combina módulos para cubrir espacios más amplios.",detail:"Módulos esquemáticos con apoyos intermedios."}
] as const;
type Model = typeof MODELS[number]["id"];
const ROOFS = [
 {id:"open",name:"Sin cubierta",desc:"Estructura abierta",color:"#c29b6e"},
 {id:"slats",name:"Listones de pino",desc:"Sombra filtrada",color:"#bc8b56"},
 {id:"chestnut",name:"Listones de castaño",desc:"Carácter natural",color:"#927044"},
 {id:"reed",name:"Cañizo",desc:"Sombra mediterránea",color:"#b7a16b"},
 {id:"fabric",name:"Toldo corredero",desc:"Sombra textil",color:"#e2d5b9"},
 {id:"poly",name:"Policarbonato",desc:"Protección de lluvia a estudiar",color:"#a8c6c8"},
 {id:"panel",name:"Panel sándwich",desc:"Cubierta a estudiar",color:"#8c9690"}
] as const;
type Roof = typeof ROOFS[number]["id"];
const FINISHES = [{name:"Natural",color:"#c39a66"},{name:"Miel",color:"#aa7845"},{name:"Nogal",color:"#76543d"},{name:"Gris",color:"#96958a"}];
const ADDONS = ["Celosía lateral", "Iluminación", "Canalización de agua", "Protección y tratamiento"];
const SERVICES = ["Suministro + instalación", "Diseño y asesoramiento"];
type P = [number,number,number];
type Face = {p:P[];fill:string;depth:number};
function tone(hex:string,f:number){const n=parseInt(hex.slice(1),16);return `rgb(${[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(",")})`;}
function Diagram({model,w,d,h,roof,wood,angle=35,compact=false}:{model:Model;w:number;d:number;h:number;roof:Roof;wood:string;angle?:number;compact?:boolean}){
 const rad=angle*Math.PI/180, ca=Math.cos(rad),sa=Math.sin(rad);const faces:Face[]=[];
 const project=([x,y,z]:P):[number,number]=>[x*ca-y*sa,(x*sa+y*ca)*.44-z];
 const face=(p:P[],fill:string)=>faces.push({p,fill,depth:p.reduce((sum,[x,y,z])=>sum+x*sa+y*ca+z*.44,0)/p.length});
 function beam(x:number,y:number,z:number,a:number,b:number,c:number,color=wood){
  const A:P=[x,y,z], B:P=[x+a,y,z], C:P=[x+a,y+b,z], D:P=[x,y+b,z], E:P=[x,y,z+c], F:P=[x+a,y,z+c], G:P=[x+a,y+b,z+c], H:P=[x,y+b,z+c];
  face([A,D,H,E],tone(color,.79));face([B,C,G,F],tone(color,.86));face([A,B,F,E],tone(color,.91));face([D,C,G,H],tone(color,.72));face([E,F,G,H],tone(color,1.14));
 }
 const p=.14,b=.19; // illustrative only, not a sizing specification
 if(model==="adosada")beam(-.12,-.2,0,w+.24,.15,h+.45,"#d1c9b9");
 const xs=model==="modular"?[0,w/2-p/2,w-p]:[0,w-p];
 xs.forEach(x=>{beam(x,d-p,0,p,p,h-b);if(model!=="adosada")beam(x,0,0,p,p,h-b);});
 beam(0,0,h-b,w,p,b);beam(0,d-p,h-b,w,p,b);
 xs.forEach(x=>beam(x,0,h-b,p,d,b));
 const n=Math.max(5,Math.round(w/.48));
 for(let i=0;i<n;i++)beam(i*(w-p)/(n-1),0,h,.08,d,.11);
 if(roof==="slats"||roof==="chestnut"||roof==="reed"){
 const pitch=roof==="reed"?.13:.22;const count=Math.ceil(d/pitch);for(let i=0;i<count;i++)beam(0,i*d/count,h+.11,w,roof==="reed"?.085:.115,.035,roof==="chestnut"?"#a78354":roof==="reed"?"#c3ac77":wood);
 }else if(roof==="fabric"||roof==="poly"||roof==="panel"){
 const color=ROOFS.find(r=>r.id===roof)!.color;for(let i=0;i<4;i++)beam(i*w/4,0,h+.11,w/4-.016,d,.04,color);
 }
 const ground:P[]=[[-.38,-.38,0],[w+.38,-.38,0],[w+.38,d+.38,0],[-.38,d+.38,0]];
 const all=faces.flatMap(f=>f.p).concat(ground).map(project);const minX=Math.min(...all.map(a=>a[0])),maxX=Math.max(...all.map(a=>a[0])),minY=Math.min(...all.map(a=>a[1])),maxY=Math.max(...all.map(a=>a[1]));
 const W=640,H=390,k=Math.min(560/(maxX-minX),290/(maxY-minY));
 const screen=(p:P):[number,number]=>{const [x,y]=project(p);return [320+(x-(minX+maxX)/2)*k,185+(y-(minY+maxY)/2)*k]};
 const points=(ps:P[])=>ps.map(v=>screen(v).join(",")).join(" ");
 const dim=(a:P,b:P,t:string)=>{const [x1,y1]=screen(a),[x2,y2]=screen(b);return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#62644c" strokeWidth="1.2" strokeDasharray="4 3"/><circle cx={x1} cy={y1} r="2" fill="#62644c"/><circle cx={x2} cy={y2} r="2" fill="#62644c"/><text x={(x1+x2)/2} y={(y1+y2)/2-9} textAnchor="middle" fontSize="12" fontWeight="600" fill="#414125" stroke="#f7f4ec" strokeWidth="4" paintOrder="stroke">{t}</text></g>};
 return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Esquema de pérgola ${model}, ${w} por ${d} metros`}><polygon points={points(ground)} fill="#e2dece" stroke="#d7d0bc" strokeWidth="1"/>{faces.sort((a,b)=>a.depth-b.depth).map((f,i)=><polygon key={i} points={points(f.p)} fill={f.fill} stroke={tone(f.fill.startsWith("#")?f.fill:wood,.73)} strokeWidth=".32" strokeLinejoin="round"/>)}{!compact&&<>{dim([0,d+.45,0],[w,d+.45,0],`${w.toFixed(2)} m`)}{dim([w+.5,0,0],[w+.5,d,0],`${d.toFixed(2)} m`)}{dim([-.45,0,0],[-.45,0,h],`${h.toFixed(2)} m`)}</>}</svg>;
}
function Meter({label,value,min,max,onChange}:{label:string;value:number;min:number;max:number;onChange:(n:number)=>void}){return <label className={s.meter}><span>{label}</span><strong>{value.toFixed(2).replace(".",",")} m</strong><input type="range" aria-label={label} min={min} max={max} step=".1" value={value} onChange={e=>onChange(Number(e.target.value))}/><small>{min} m <span>{max} m</span></small></label>}
export function PergolaStudio({initialModel="origen"}:{initialModel?:Model}){
 const [model,setModel]=useState<Model>(initialModel),[w,setW]=useState(initialModel==="modular"?6:4),[d,setD]=useState(3),[h,setH]=useState(2.5),[roof,setRoof]=useState<Roof>("slats"),[finish,setFinish]=useState(0),[angle,setAngle]=useState(35),[extras,setExtras]=useState<string[]>([]),[service,setService]=useState(SERVICES[0]),[form,setForm]=useState(false);
 const current=MODELS.find(m=>m.id===model)!;const area=(w*d).toLocaleString("es-ES",{maximumFractionDigits:2});const cover=ROOFS.find(r=>r.id===roof)!;
 const summary=`Proyecto de pérgola ${current.name}\nDimensiones orientativas: ${w} × ${d} × ${h} m. Superficie: ${area} m².\nMaterial propuesto: madera laminada de pino, pendiente de confirmación.\nAcabado: ${FINISHES[finish].name}\nCubierta: ${cover.name}\nComplementos: ${extras.join(", ")||"Por definir"}\nServicio: ${service}\nConfiguración conceptual, pendiente de visita y validación técnica.`;
 function choose(id:Model){setModel(id);setW(id==="modular"?6:4);setD(3);}
 return <div className={s.root}>
 <div className={s.crumb}><a href="/">Inicio</a> / <a href="/categorias">Soluciones</a> / Pérgolas</div>
 <section className={s.hero}><div className={s.heroCopy}><span className={s.eyebrow}>WOOD ORIGEN / ESTRUCTURAS EXTERIORES</span><h1>Un lugar para<br/>vivir <em>al aire libre.</em></h1><p>Pérgolas de madera a medida. Diseñamos el espacio contigo: desde una sombra natural hasta una terraza protegida.</p><div className={s.actions}><a className={s.primary} href="#estudio">Diseña tu pérgola ↗</a><a className={s.secondary} href="#modelos">Explora los modelos</a></div><div className={s.heroMeta}>Diseño · Suministro · Instalación<br/>Barcelona y Maresme</div></div><div className={s.heroImage}><img src="/images/wo-pergolas/concept.webp" alt="Pérgola de madera en un jardín mediterráneo, referencia conceptual"/><small>Imagen conceptual · no es una obra realizada</small></div></section>
 <section className={s.section} id="modelos"><div className={s.sectionHead}><div><span className={s.eyebrow}>01 / COLECCIÓN</span><h2>Tres formas de habitar el exterior.</h2></div><p>Elige la tipología que mejor encaja con tu espacio. La solución constructiva se define a medida.</p></div><div className={s.models}>{MODELS.map(m=><button type="button" className={`${s.modelCard} ${model===m.id?s.selected:""}`} key={m.id} onClick={()=>choose(m.id)} aria-pressed={model===m.id}><div className={s.modelArt}><Diagram model={m.id} w={m.id==="modular"?6:4} d={3} h={2.5} roof="slats" wood={FINISHES[0].color} compact/></div><div className={s.modelText}><small>{m.tag}</small><h3>{m.name}</h3><p>{m.desc}</p><span>{model===m.id?"✓ Seleccionada":"Elegir modelo →"}</span></div></button>)}</div></section>
 <section id="estudio" className={s.studio}><div className={s.sectionHead}><div><span className={s.eyebrow}>02 / ESTUDIO INTERACTIVO</span><h2>¿Dónde quieres la sombra?</h2></div><p>Elige modelo, dimensiones y cubierta. Consulta el esquema antes de confirmar el alcance.</p></div><div className={s.workbench}><div className={s.visual}><div className={s.visualHead}><div><small>MODELO SELECCIONADO</small><h3>{current.name}</h3></div><span>{area} m²</span></div><Diagram model={model} w={w} d={d} h={h} roof={roof} wood={FINISHES[finish].color} angle={angle}/><div className={s.rotation}><label>Girar vista <input type="range" aria-label="Girar vista" min="15" max="75" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label><button type="button" onClick={()=>setAngle(35)}>Restablecer</button></div><div className={s.metrics}><div><small>ANCHO</small><strong>{w.toFixed(2)} m</strong></div><div><small>FONDO</small><strong>{d.toFixed(2)} m</strong></div><div><small>ALTURA</small><strong>{h.toFixed(2)} m</strong></div></div><p className={s.note}>Vista axonométrica interactiva orientativa. No representa secciones, anclajes ni dimensionado estructural definitivos.</p></div><div className={s.options}><fieldset><legend>01 · Modelo y dimensiones</legend><div className={s.segment}>{MODELS.map(m=><button type="button" key={m.id} aria-pressed={model===m.id} className={model===m.id?s.active:""} onClick={()=>choose(m.id)}>{m.name}</button>)}</div><p className={s.note}>{current.detail}</p><div className={s.meters}><Meter label="Ancho" min={2} max={8} value={w} onChange={setW}/><Meter label="Profundidad" min={2} max={6} value={d} onChange={setD}/><Meter label="Altura" min={2.2} max={3.5} value={h} onChange={setH}/></div></fieldset><fieldset><legend>02 · Acabado de la madera</legend><div className={s.swatches}>{FINISHES.map((f,i)=><button type="button" key={f.name} aria-pressed={finish===i} className={finish===i?s.active:""} onClick={()=>setFinish(i)}><span style={{background:f.color}}/>{f.name}</button>)}</div><p className={s.note}>Tonos orientativos, no muestras reales.</p></fieldset><fieldset><legend>03 · Cubierta</legend><div className={s.roofs}>{ROOFS.map(r=><button type="button" aria-pressed={roof===r.id} key={r.id} className={roof===r.id?s.active:""} onClick={()=>setRoof(r.id)}><span className={s.roofSample} style={{background:r.color}}/><span><strong>{r.name}</strong><small>{r.desc}</small></span></button>)}</div></fieldset><fieldset><legend>04 · Personaliza tu espacio</legend><div className={s.extras}>{ADDONS.map(a=><label key={a}><input type="checkbox" checked={extras.includes(a)} onChange={e=>setExtras(old=>e.target.checked?[...old,a]:old.filter(v=>v!==a))}/>{a}</label>)}</div></fieldset><fieldset><legend>05 · Servicio</legend>{SERVICES.map(v=><label className={s.radio} key={v}><input type="radio" name="pg-service" checked={service===v} onChange={()=>setService(v)}/>{v}</label>)}</fieldset><div className={s.total}><div><small>SUPERFICIE ORIENTATIVA</small><strong>{area} m²</strong></div><button type="button" className={s.primary} onClick={()=>{setForm(true);requestAnimationFrame(()=>document.getElementById("consulta-pergola")?.scrollIntoView({behavior:"smooth"}));}}>Preparar presupuesto →</button><small>Precio y disponibilidad sujetos a estudio.</small></div></div></div></section>
 <section className={s.section}><div className={s.sectionHead}><div><span className={s.eyebrow}>03 / DEL DISEÑO A LA OBRA</span><h2>Los detalles importan.</h2></div><p>Una estructura exterior debe responder a su entorno, al uso y a las condiciones de instalación.</p></div><div className={s.details}>{[["01","Estructura","Madera laminada de pino como línea de diseño. Secciones y uniones según cálculo."],["02","Cubierta","Sombra natural, confort textil o protección de lluvia según la solución elegida."],["03","Anclajes y protección","Revisión del soporte, evacuación de agua y mantenimiento de la madera."]].map(([n,t,p])=><article key={n}><small>{n}</small><h3>{t}</h3><p>{p}</p></article>)}</div></section>
 {form&&<section className={s.quote} id="consulta-pergola"><div><span className={s.eyebrow}>04 / TU PROYECTO</span><h2>Hablemos de tu pérgola.</h2><p>Tu configuración se incluirá en la consulta. Revisaremos las medidas, la viabilidad y el presupuesto.</p><pre>{summary}</pre><button type="button" className={s.secondary} onClick={()=>{setForm(false);document.getElementById("estudio")?.scrollIntoView({behavior:"smooth"});}}>Editar configuración</button></div><RequestForm type="contact" messagePrefix={summary} submitLabel="Enviar consulta de pérgola" messagePlaceholder="Ubicación, terreno, plazos y otras necesidades…"/></section>}
 </div>;
}
