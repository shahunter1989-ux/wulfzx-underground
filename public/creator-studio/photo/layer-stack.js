export function mountLayerStack(container, handlers) {
  let dragged;
  return (layers,chosen) => {
    const focus=document.activeElement;
    const previous=container.contains(focus) ? [focus.dataset.layer,focus.dataset.action] : null;
    const list=document.createElement('ol');
    list.className='ps-layer-list';
    [...layers].reverse().forEach(item=>{
      const row=document.createElement('li');
      row.className='ps-layer-row';
      const isSelected=chosen.has(item.id);
      row.classList.toggle('is-selected',isSelected);
      row.classList.toggle('is-hidden',Boolean(item.hidden));
      const control=(action,text,label,callback,pressed)=>{
        const button=document.createElement('button');
        button.type='button';
        button.dataset.layer=item.id;
        button.dataset.action=action;
        button.textContent=text;
        if (label) { button.setAttribute('aria-label',label); button.title=label; }
        if (pressed != null) button.setAttribute('aria-pressed',String(pressed));
        button.addEventListener('click',callback);
        return button;
      };
      const choose=control('select',item.name,null,event=>handlers.select(item.id,event.shiftKey),isSelected);
      choose.className='ps-layer-name';
      choose.draggable=!item.locked;
      choose.addEventListener('dragstart',event=>{
        dragged=item.id;
        event.dataTransfer.effectAllowed='move';
        event.dataTransfer.setData('text/plain',item.id);
      });
      choose.addEventListener('dragend',()=>{
        dragged=undefined;
        container.querySelectorAll('.ps-layer-drop').forEach(node=>node.classList.remove('ps-layer-drop'));
      });
      row.addEventListener('dragover',event=>{
        if (!dragged || dragged===item.id) return;
        event.preventDefault();
        event.dataTransfer.dropEffect='move';
        row.classList.add('ps-layer-drop');
      });
      row.addEventListener('dragleave',event=>{
        if (!row.contains(event.relatedTarget)) row.classList.remove('ps-layer-drop');
      });
      row.addEventListener('drop',event=>{
        if (!dragged || dragged===item.id) return;
        event.preventDefault();
        const rect=row.getBoundingClientRect();
        handlers.reorder(dragged,item.id,event.clientY<rect.top+rect.height/2);
        dragged=undefined;
      });
      const pick=control('toggle',isSelected ? '✓' : '+','Toggle selection for '+item.name,()=>handlers.select(item.id,true),isSelected);
      const visible=control('visibility',item.hidden ? '◌' : '◉',(item.hidden?'Show ':'Hide ')+item.name,()=>handlers.flag(item.id,'hidden'));
      const lock=control('lock',item.locked ? '🔒' : '🔓',(item.locked?'Unlock ':'Lock ')+item.name,()=>handlers.flag(item.id,'locked'));
      row.append(pick,choose,visible,lock);
      if (item.groupId) {
        const group=control('group',item.groupName || 'Group','Select group '+(item.groupName || 'Group'),()=>handlers.group(item.groupId));
        group.className='ps-layer-group-link';
        row.append(group);
      }
      list.append(row);
    });
    container.replaceChildren(list);
    if (previous) {
      const match=[...container.querySelectorAll('button')].find(button=>
        button.dataset.layer===previous[0] && button.dataset.action===previous[1]);
      match?.focus({preventScroll:true});
    }
  };
}
