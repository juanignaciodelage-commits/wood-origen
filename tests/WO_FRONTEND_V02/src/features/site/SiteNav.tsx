"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import type { PublicCategory } from "@/core/application/public/dto";
import styles from "./SiteChrome.module.css";
export function SiteNav({categories}:{categories:PublicCategory[]}){
 const [open,setOpen]=useState(false);const root=useRef<HTMLDivElement>(null);const trigger=useRef<HTMLButtonElement>(null);const pathname=usePathname();
 useEffect(()=>{setOpen(false)},[pathname]);
 useEffect(()=>{if(!open)return;function outside(e:PointerEvent){if(!root.current?.contains(e.target as Node))setOpen(false)}function key(e:KeyboardEvent){if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}}document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key)}},[open]);
 return <div className={styles.navRoot} ref={root}><button ref={trigger} className={styles.menuButton} type="button" aria-expanded={open} aria-controls="wood-solutions" onClick={()=>setOpen(!open)}><span className={styles.desktopLabel}>Soluciones</span><span className={styles.mobileLabel}>Menú</span> <span aria-hidden="true">▾</span></button><nav className={styles.nav} aria-label="Principal"><Link href="/servicios">Servicios</Link><Link href="/mantenimiento">Mantenimiento</Link><Link href="/proyectos">Proyectos</Link></nav>{open&&<div id="wood-solutions" className={styles.mega}><div><p className={styles.megaLabel}>Materiales y estructuras</p><div className={styles.megaLinks}>{categories.map(c=><Link key={c.id} href={`/categorias/${c.slug}`} onClick={()=>setOpen(false)}><strong>{c.name}</strong><span>{c.description}</span></Link>)}</div></div><div><p className={styles.megaLabel}>Explorar y asesorarse</p><div className={styles.megaLinks}>{[["Todo el catálogo","/productos"],["Servicios","/servicios"],["Mantenimiento","/mantenimiento"],["Proyectos","/proyectos"],["Contacto y presupuesto","/contacto"]].map(([a,b])=><Link key={b} href={b} onClick={()=>setOpen(false)}><strong>{a}</strong></Link>)}</div></div></div>}</div>;
}
