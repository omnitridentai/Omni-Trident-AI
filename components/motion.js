'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function Motion(){const path=usePathname();useEffect(()=>{const media=gsap.matchMedia();const cleanups=[];
  media.add('(prefers-reduced-motion: no-preference)',()=>{const ctx=gsap.context(()=>{
    if(document.querySelector('.hero'))gsap.timeline({defaults:{ease:'power3.out'}}).fromTo('.hero-image-wrap',{autoAlpha:0,scale:1.065},{autoAlpha:1,scale:1,duration:2.1},0).fromTo('.hero-enter',{y:30,autoAlpha:0},{y:0,autoAlpha:1,duration:1.1,stagger:.12},.18).fromTo('.hero-bottom > *, .hero-object-note',{y:12,autoAlpha:0},{y:0,autoAlpha:1,duration:1,stagger:.12},1);
    document.querySelectorAll('[data-reveal]').forEach(el=>{gsap.fromTo(el,{autoAlpha:0,y:38},{autoAlpha:1,y:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 94%',toggleActions:'play none none reverse'}})});
    document.querySelectorAll('.reading-statement').forEach(el=>{gsap.fromTo(el.querySelectorAll('[data-reading-word]'),{opacity:.18},{opacity:1,stagger:.08,ease:'none',scrollTrigger:{trigger:el,start:'top 83%',end:'bottom 48%',scrub:.65}})});
    if(document.querySelector('.hero')){gsap.to('.hero-sculpture',{yPercent:7,scale:1.07,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.1}});gsap.to('.hero-copy',{y:65,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}})}
    document.querySelectorAll('.architecture-visual').forEach(el=>{gsap.fromTo(el,{autoAlpha:0,y:50},{autoAlpha:1,y:0,duration:1.2,scrollTrigger:{trigger:el,start:'top 90%'}});el.querySelectorAll('.architecture-paths path').forEach(line=>{const length=line.getTotalLength();gsap.fromTo(line,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:el,start:'top 75%',end:'bottom 65%',scrub:1}})});gsap.fromTo(el.querySelectorAll('.arch-node'),{autoAlpha:0,y:16},{autoAlpha:1,y:0,stagger:.15,duration:.9,scrollTrigger:{trigger:el,start:'top 70%'}})});
    if(document.querySelector('.process-progress')){const mobile=window.matchMedia('(max-width:700px)').matches;gsap.fromTo('.process-progress',mobile?{scaleY:0}:{scaleX:0},{...(mobile?{scaleY:1}:{scaleX:1}),ease:'none',scrollTrigger:{trigger:'.process-track',start:'top 80%',end:'bottom 60%',scrub:.8}})}
    if(document.querySelector('.section-cross'))gsap.to('.section-cross',{rotation:150,ease:'none',scrollTrigger:{trigger:'.intro',start:'top bottom',end:'bottom top',scrub:1.2}});
    document.querySelectorAll('.note-art').forEach(el=>{gsap.fromTo(el.querySelectorAll('.note-art-line'),{rotation:'-=15',y:18},{rotation:'+=15',y:0,stagger:.05,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:1.2}})});
  });
  const desktop=window.matchMedia('(pointer:fine)');if(desktop.matches){document.querySelectorAll('[data-magnetic]').forEach(el=>{function move(e){const r=el.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.12,y:(e.clientY-r.top-r.height/2)*.2,duration:.4})}function leave(){gsap.to(el,{x:0,y:0,duration:.6,ease:'elastic.out(1,.4)'})}el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);cleanups.push(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave)})})}
  const revealFocused=e=>{const el=e.target.closest('[data-reveal]');if(el)gsap.set(el,{autoAlpha:1,y:0})};document.addEventListener('focusin',revealFocused);cleanups.push(()=>document.removeEventListener('focusin',revealFocused));
  return()=>{cleanups.forEach(fn=>fn());ctx.revert()}});
  const refresh=()=>ScrollTrigger.refresh();document.fonts.ready.then(refresh);const images=[...document.images].filter(im=>!im.complete);images.forEach(im=>im.addEventListener('load',refresh));const frame=requestAnimationFrame(refresh);return()=>{cancelAnimationFrame(frame);images.forEach(im=>im.removeEventListener('load',refresh));media.revert()};
},[path]);return null}
