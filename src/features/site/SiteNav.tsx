"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import type { PublicCategory } from "@/core/application/public/dto";
import { visualLibrary } from "@/core/application/public/visual-library";
import styles from "./SiteChrome.module.css";

const solutionLinks = [
  { label: "Pérgolas", description: "Sombra y arquitectura exterior.", href: "/pergolas", image: visualLibrary.find((item)=>item.family==="Pérgolas" && item.id !== "WO-INS-PER-001")?.src ?? "/images/wo-master/pergola.webp" },
  { label: "Tarimas", description: "Terrazas, jardines y piscinas.", href: "/tarimas", image: visualLibrary.find((item)=>item.family==="Tarimas")?.src ?? "/images/wo-master/deck.webp" },
  { label: "Vallas", description: "Privacidad y límites naturales.", href: "/vallas", image: visualLibrary.find((item)=>item.family==="Vallas")?.src ?? "/images/wo-studios/fence.webp" },
  { label: "Celosías", description: "Luz, sombra y separación.", href: "/celosias", image: visualLibrary.find((item)=>item.family==="Celosías")?.src ?? "/images/wo-studios/lattice.webp" },
  { label: "Revestimientos", description: "Fachadas y superficies exteriores.", href: "/revestimientos", image: visualLibrary.find((item)=>item.family==="Revestimientos")?.src ?? "/images/wo-master/cladding.webp" },
  { label: "Mantenimiento", description: "Recuperar y proteger la madera.", href: "/mantenimiento", image: visualLibrary.find((item)=>item.family==="Mantenimiento")?.src ?? "/images/wo-master/restore.webp" },
] as const;

export function SiteNav({categories}:{categories:PublicCategory[]}){
 void categories;
 const [solutionsOpen,setSolutionsOpen]=useState(false);
 const [mobileOpen,setMobileOpen]=useState(false);
 const [mobileSolutionsOpen,setMobileSolutionsOpen]=useState(false);
 const [activeSolution,setActiveSolution]=useState(0);
 const root=useRef<HTMLDivElement>(null);
 const solutionsTrigger=useRef<HTMLButtonElement>(null);
 const mobileTrigger=useRef<HTMLButtonElement>(null);
 const pathname=usePathname();

 useEffect(()=>{
  setSolutionsOpen(false);
  setMobileOpen(false);
  setMobileSolutionsOpen(false);
 },[pathname]);

 useEffect(()=>{
  if(!solutionsOpen&&!mobileOpen)return;
  function outside(e:PointerEvent){
   if(!root.current?.contains(e.target as Node)){
    setSolutionsOpen(false);
    setMobileOpen(false);
   }
  }
  function key(e:KeyboardEvent){
   if(e.key==="Escape"){
    if(mobileOpen){
     setMobileOpen(false);
     setMobileSolutionsOpen(false);
     mobileTrigger.current?.focus();
    }else if(solutionsOpen){
     setSolutionsOpen(false);
     solutionsTrigger.current?.focus();
    }
   }
  }
  document.addEventListener("pointerdown",outside);
  document.addEventListener("keydown",key);
  return()=>{
   document.removeEventListener("pointerdown",outside);
   document.removeEventListener("keydown",key);
  }
 },[solutionsOpen,mobileOpen]);

 const closeDesktop=()=>{
  setSolutionsOpen(false);
 };

 return (
  <div className={styles.navRoot} ref={root}>
   <nav className={styles.nav} aria-label="Principal">
    <button
     ref={solutionsTrigger}
     className={`${styles.navButton} ${pathname.startsWith("/pergolas")||pathname.startsWith("/tarimas")||pathname.startsWith("/vallas")||pathname.startsWith("/cerramientos")||pathname.startsWith("/celosias")||pathname.startsWith("/revestimientos")||pathname.startsWith("/mantenimiento")?styles.navActive:""}`}
     type="button"
     aria-expanded={solutionsOpen}
     aria-controls="solutions-menu"
     onClick={()=>{
      setSolutionsOpen(!solutionsOpen);
     }}
    >
     Soluciones <span aria-hidden="true">▾</span>
    </button>
    <Link href="/productos">Materiales</Link>
    <Link className={pathname.startsWith("/inspiracion")||pathname.startsWith("/proyectos")?styles.navActive:undefined} href="/inspiracion">Inspiración</Link>
    <Link className={pathname.startsWith("/profesionales")?styles.navActive:undefined} href="/profesionales">Profesionales</Link>
   </nav>

   {solutionsOpen&&(
    <div id="solutions-menu" className={styles.solutionsMenu}>
     <div className={styles.solutionsList}>
      {solutionLinks.map((link,index)=>(
       <Link
        key={link.href}
        href={link.href}
        onMouseEnter={()=>setActiveSolution(index)}
        onFocus={()=>setActiveSolution(index)}
        className={pathname===link.href||pathname.startsWith(`${link.href}/`)?styles.menuLinkActive:undefined}
        aria-current={pathname===link.href||pathname.startsWith(`${link.href}/`)?"page":undefined}
        onClick={closeDesktop}
       >
        <strong>{link.label}</strong>
        <span>{link.description}</span>
       </Link>
      ))}
     </div>
     <div className={styles.solutionPreview} aria-hidden="true">
      <img src={solutionLinks[activeSolution].image} alt="" />
      <Link href="/#soluciones" onClick={closeDesktop}>Ver todas las soluciones →</Link>
     </div>
    </div>
   )}

   <button
    ref={mobileTrigger}
    className={styles.menuButton}
    type="button"
    aria-expanded={mobileOpen}
    aria-controls="mobile-navigation"
    onClick={()=>{
     setMobileOpen(!mobileOpen);
     setSolutionsOpen(false);
    }}
   >
    <span className={styles.mobileLabel}>Menú</span>
    <span aria-hidden="true">▾</span>
   </button>

   {mobileOpen&&(
    <div id="mobile-navigation" className={styles.mobileMenu}>
     <Link className={styles.mobileCta} href="/contacto" onClick={()=>setMobileOpen(false)}>Contacto</Link>
     <button
      className={styles.mobileSolutionsButton}
      type="button"
      aria-expanded={mobileSolutionsOpen}
      aria-controls="mobile-solutions"
      onClick={()=>setMobileSolutionsOpen(!mobileSolutionsOpen)}
     >
      Soluciones <span aria-hidden="true">▾</span>
     </button>
     {mobileSolutionsOpen&&(
      <div id="mobile-solutions" className={styles.mobileSolutions}>
       {solutionLinks.map((link)=>(
        <Link key={link.href} href={link.href} onClick={()=>setMobileOpen(false)} aria-current={pathname===link.href?"page":undefined}>
         {link.label}
        </Link>
       ))}
      </div>
     )}
     <Link href="/productos" onClick={()=>setMobileOpen(false)}>Materiales</Link>
     <Link href="/inspiracion" onClick={()=>setMobileOpen(false)}>Inspiración</Link>
     <Link href="/profesionales" onClick={()=>setMobileOpen(false)}>Profesionales</Link>
     <Link href="/servicios" onClick={()=>setMobileOpen(false)}>Servicios</Link>
    </div>
   )}
  </div>
 );
}
