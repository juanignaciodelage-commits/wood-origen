"use client";
import {useState} from "react";
import type {PublicProduct,PublicImage} from "@/core/application/public/dto";
import {MediaGallery} from "./MediaGallery";
import {ProductPanel} from "./ProductPanel";
import styles from "./page.module.css";
import master from "./Master.module.css";
export function ProductExperience({product}:{product:PublicProduct}){
 const [variantId,setVariantId]=useState<string|null>(product.variants[0]?.id ?? null);
 const variant=product.variants.find(v=>v.id===variantId);
 const images=[variant?.image,product.image,...product.gallery].filter((i):i is PublicImage=>!!i);const unique=[...new Map(images.map(i=>[i.url,i])).values()];
 return <div className={styles.two}><div>{unique.length?<MediaGallery key={variantId??product.id} images={unique} label={product.name}/>:<div className={master.empty} style={{aspectRatio:"4/3",borderRadius:10}}>Fotografías de este material pendientes de incorporar.</div>}<p className={styles.notice} style={{marginTop:12}}>Las imágenes, cuando estén disponibles, corresponden a los recursos publicados en el catálogo.</p></div><div><ProductPanel key={product.id} product={product} variantId={variantId} onVariantChange={setVariantId}/></div></div>;
}
