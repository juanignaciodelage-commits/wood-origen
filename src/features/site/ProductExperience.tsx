"use client";
import {useState} from "react";
import type {PublicProduct,PublicImage} from "@/core/application/public/dto";
import {MediaGallery} from "./MediaGallery";
import {ProductPanel} from "./ProductPanel";
import {publicImageAlt} from "./public-image-alt";
import styles from "./page.module.css";
import master from "./Master.module.css";
export function ProductExperience({product,preview=false}:{product:PublicProduct;preview?:boolean}){
 const [variantId,setVariantId]=useState<string|null>(product.variants[0]?.id ?? null);
 const variant=product.variants.find(v=>v.id===variantId);
 const irokoFallback = /iroko/i.test(`${product.id} ${product.slug} ${product.name}`)
   ? [
       {url:"/images/v8/realismo/tarimas/WO-ED-04-02.webp",alt:"Visualización conceptual de una aplicación de Iroko"},
       {url:"/images/v8/realismo/detalles/WO-ED-04-14.webp",alt:"Visualización conceptual de detalle de tarima"},
     ]
   : [];
 const images=[variant?.image,product.image,...irokoFallback,...product.gallery].filter((i):i is PublicImage=>!!i);const unique=[...new Map(images.map(i=>[i.url,{...i,alt:publicImageAlt(i.alt,product.name)}])).values()];
 return <div className={styles.two}><div>{unique.length?<MediaGallery key={variantId??product.id} images={unique} label={product.name}/>:<div className={master.empty} style={{aspectRatio:"4/3",borderRadius:6}}>Vista visual disponible próximamente.</div>}</div><div><ProductPanel key={product.id} product={product} variantId={variantId} onVariantChange={setVariantId} preview={preview}/></div></div>;
}
