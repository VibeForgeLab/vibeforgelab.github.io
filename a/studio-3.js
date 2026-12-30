'use strict'
const $=s=>document.querySelector(s)
const menu=$('.menu'),nav=$('nav')
function openMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.onclick=()=>openMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){openMenu(false);menu.focus()}})
const art=$('.art'), motion=matchMedia('(prefers-reduced-motion: reduce)'), dialog=$('dialog')
let sync=()=>{}
if(art){
  const button=art.querySelector('button'),v=art.querySelector('video')
  let visible=false, paused=motion.matches||!!navigator.connection?.saveData||(navigator.hardwareConcurrency||4)<4
  button.hidden=false
  const stop=()=>{paused=true;sync()}
  sync=()=>{
    const active=visible&&!document.hidden&&!paused&&!dialog?.open
    button.setAttribute('aria-pressed',String(paused))
    art.classList.toggle('still',!active)
    if(!active){v.pause();return}
    if(!v.hasAttribute('src'))v.src=v.dataset.src
    v.play().catch(e=>{if(e.name!=='AbortError')stop()})
  }
  v.addEventListener('playing',()=>art.classList.add('playing'))
  v.addEventListener('error',()=>{art.classList.remove('playing');stop();button.hidden=true})
  button.onclick=()=>{paused=!paused;sync()}
  motion.addEventListener('change',()=>{paused=motion.matches;sync()})
  document.addEventListener('visibilitychange',sync)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art)
  sync()
}
if(dialog){
  const link=$('.watch'),movie=dialog.querySelector('video')
  if(dialog.showModal)link.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    dialog.showModal();sync()
    movie.src=link.href
    movie.play().catch(()=>{})
  }
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
  dialog.addEventListener('close',()=>{movie.pause();movie.removeAttribute('src');movie.load();sync()})
  const swatches=document.querySelectorAll('.swatches button')
  for(const item of swatches)item.onclick=()=>{
    for(const button of swatches)button.setAttribute('aria-pressed',String(button===item))
    $('.theme').src=item.dataset.src
    $('.theme').alt='Mivu · '+item.textContent
  }
  const steps=document.querySelectorAll('.steps details')
  for(const item of steps){
    item.querySelector('summary').addEventListener('click',e=>{if(item.open)e.preventDefault()})
    item.addEventListener('toggle',()=>{
      if(!item.open)return
      for(const d of steps)if(d!==item)d.open=false
      $('.preview').src=item.dataset.src
      $('.preview').alt=item.querySelector('summary').textContent.slice(2)
      $('.view').dataset.kind=item.dataset.kind
    })
  }
}
