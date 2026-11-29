"use strict";
(() => {
 const pending=new Set();let scheduled=false;
 function label(table){
  if(!table.isConnected)return;
  table.classList.add('responsive-table');
  table.closest('.table-wrap,.scroll')?.classList.add('mobile-table-wrap');
  if(!table.hasAttribute('role'))table.setAttribute('role','table');
  const headers=[...(table.tHead?.rows[table.tHead.rows.length-1]?.cells||[])].flatMap(cell=>Array(Math.max(1,cell.colSpan)).fill(cell.textContent.trim()));
  if(table.tHead){table.tHead.setAttribute('role','rowgroup');for(const row of table.tHead.rows){row.setAttribute('role','row');for(const cell of row.cells)cell.setAttribute('role','columnheader');}}
  for(const body of [...table.tBodies,...(table.tFoot?[table.tFoot]:[])]){
   body.setAttribute('role','rowgroup');
   for(const row of body.rows){
    row.setAttribute('role','row');let column=0;
    for(const cell of row.cells){
     const span=Math.max(1,cell.colSpan),name=headers.slice(column,column+span).join(' / ');column+=span;
     if(name&&cell.dataset.label!==name)cell.dataset.label=name;
     cell.setAttribute('role',cell.tagName==='TH'?'rowheader':'cell');
     cell.classList.toggle('table-wide-cell',span>1);
    }
   }
  }
 }
 function queue(table){if(!table)return;pending.add(table);if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;for(const item of pending)label(item);pending.clear();});}
 function scan(root){if(root.nodeType!==1)return;if(root.matches('table'))queue(root);for(const table of root.querySelectorAll('table'))queue(table);}
 scan(document.documentElement);
 new MutationObserver(records=>{for(const record of records){queue(record.target.closest?.('table'));for(const node of record.addedNodes)scan(node);}}).observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('paini-language-change',()=>scan(document.documentElement));
})();
