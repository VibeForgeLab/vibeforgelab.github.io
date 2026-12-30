const preview=document.querySelector('#preview')
const tabs=document.querySelectorAll('[data-show]')
for(const tab of tabs)tab.onclick=()=>{
 for(const item of tabs)item.setAttribute('aria-pressed',String(item===tab))
 preview.src='/a/'+tab.dataset.show+'.png'
 preview.alt='Mivu · '+tab.textContent
}
