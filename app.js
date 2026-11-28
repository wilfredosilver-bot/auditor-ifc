(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const input = $('file-input');
  const drop = $('drop-zone');
  const audit = $('audit-button');
  const message = $('message');
  let selectedFile = null;
  let currentObservations = [];
  $('level-filter').addEventListener('change', renderIssues);
  $('issue-filter').addEventListener('change', renderIssues);
  $('export-csv').addEventListener('click', exportCsv);
  const categories = ['IFCWALL','IFCWALLSTANDARDCASE','IFCSLAB','IFCCOLUMN','IFCBEAM','IFCDOOR','IFCWINDOW','IFCSTAIR','IFCSTAIRFLIGHT','IFCROOF','IFCFOOTING','IFCMEMBER','IFCPLATE','IFCCURTAINWALL','IFCRAILING','IFCFURNISHINGELEMENT','IFCBUILDINGELEMENTPROXY','IFCBUILDINGELEMENTPART','IFCCOVERING','IFCPILE','IFCCHIMNEY','IFCCHIMNEYSEGMENT','IFCDISCRETEACCESSORY','IFCDISTRIBUTIONELEMENT','IFCELEMENTASSEMBLY','IFCENERGYCONVERSIONDEVICE','IFCFASTENER','IFCMECHANICALFASTENER','IFCPROJECTIONELEMENT','IFCSHADINGDEVICE','IFCTRANSPORTELEMENT','IFCVIRTUALELEMENT','IFCANNOTATION','IFCSPACE','IFCFLOWSEGMENT','IFCFLOWFITTING','IFCFLOWCONTROLLER','IFCFLOWTERMINAL','IFCFLOWMOVINGDEVICE','IFCFLOWSTORAGEDEVICE','IFCFLOWTREATMENTDEVICE','IFCDUCTSEGMENT','IFCDUCTFITTING','IFCPIPESEGMENT','IFCPIPEFITTING','IFCCABLECARRIERSEGMENT','IFCCABLECARRIERFITTING','IFCELECTRICDISTRIBUTIONBOARD','IFCLIGHTFIXTURE','IFCSANITARYTERMINAL','IFCVALVE','IFCPUMP','IFCFAN','IFCCHILLER','IFCBOILER','IFCUNITARYEQUIPMENT'];
  const labels = {IFCWALL:'IfcWall',IFCWALLSTANDARDCASE:'IfcWallStandardCase',IFCSLAB:'IfcSlab',IFCCOLUMN:'IfcColumn',IFCBEAM:'IfcBeam',IFCDOOR:'IfcDoor',IFCWINDOW:'IfcWindow',IFCSTAIR:'IfcStair',IFCSTAIRFLIGHT:'IfcStairFlight',IFCROOF:'IfcRoof',IFCFOOTING:'IfcFooting',IFCMEMBER:'IfcMember',IFCPLATE:'IfcPlate',IFCCURTAINWALL:'IfcCurtainWall',IFCRAILING:'IfcRailing',IFCFURNISHINGELEMENT:'IfcFurnishingElement',IFCBUILDINGELEMENTPROXY:'IfcBuildingElementProxy',IFCBUILDINGELEMENTPART:'IfcBuildingElementPart',IFCCOVERING:'IfcCovering',IFCPILE:'IfcPile',IFCSPACE:'IfcSpace',IFCFLOWTERMINAL:'IfcFlowTerminal',IFCFLOWSEGMENT:'IfcFlowSegment',IFCFLOWFITTING:'IfcFlowFitting',IFCFLOWCONTROLLER:'IfcFlowController',IFCFLOWMOVINGDEVICE:'IfcFlowMovingDevice',IFCFLOWSTORAGEDEVICE:'IfcFlowStorageDevice',IFCFLOWTREATMENTDEVICE:'IfcFlowTreatmentDevice',IFCDUCTSEGMENT:'IfcDuctSegment',IFCDUCTFITTING:'IfcDuctFitting',IFCPIPESEGMENT:'IfcPipeSegment',IFCPIPEFITTING:'IfcPipeFitting',IFCELECTRICDISTRIBUTIONBOARD:'IfcElectricDistributionBoard',IFCLIGHTFIXTURE:'IfcLightFixture',IFCSANITARYTERMINAL:'IfcSanitaryTerminal',IFCCABLECARRIERSEGMENT:'IfcCableCarrierSegment',IFCCABLECARRIERFITTING:'IfcCableCarrierFitting',IFCVALVE:'IfcValve',IFCPUMP:'IfcPump',IFCFAN:'IfcFan',IFCCHILLER:'IfcChiller',IFCBOILER:'IfcBoiler',IFCUNITARYEQUIPMENT:'IfcUnitaryEquipment'};

  function showMessage(text, kind='error') { message.textContent=text; message.className=`message ${kind}`; message.hidden=false; }
  function clearMessage() { message.hidden=true; message.textContent=''; }
  function setFile(file) {
    clearMessage();
    if (!file) { selectedFile=null; $('file-status').textContent='Ningún archivo seleccionado · IFC2X3 / IFC4'; audit.disabled=true; return; }
    if (!file.name.toLowerCase().endsWith('.ifc')) { selectedFile=null; $('file-status').textContent='Ningún archivo seleccionado · IFC2X3 / IFC4'; audit.disabled=true; showMessage('El archivo debe tener la extensión .ifc.'); return; }
    if (file.size===0) { selectedFile=null; $('file-status').textContent='Ningún archivo seleccionado · IFC2X3 / IFC4'; audit.disabled=true; showMessage('El archivo está vacío. Selecciona un IFC con contenido.'); return; }
    selectedFile=file; $('file-status').textContent=`${file.name} · ${formatSize(file.size)}`; audit.disabled=false;
  }
  function formatSize(n) { return n<1024?`${n} B`:`${(n/1024).toFixed(1)} KB`; }
  $('browse').addEventListener('click', e=>{e.stopPropagation();input.click();});
  drop.addEventListener('click', e=>{if(e.target!==$('browse')) input.click();});
  drop.addEventListener('keydown', e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click();}});
  input.addEventListener('change',()=>setFile(input.files[0]));
  for(const ev of ['dragenter','dragover']) drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('dragover');});
  for(const ev of ['dragleave','drop']) drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('dragover');});
  drop.addEventListener('drop',e=>setFile(e.dataTransfer.files[0]));
  $('new-audit').addEventListener('click',()=>{ $('results').hidden=true; window.scrollTo({top:0,behavior:'smooth'}); });
  audit.addEventListener('click', runAudit);

  function apiConstant(api, name) { return api[name] ?? window.WebIFC?.[name]; }
  function valueOf(v) { if(v==null)return ''; if(typeof v==='object')return v.value ?? v.Name?.value ?? v.name?.value ?? ''; return String(v); }
  function asArray(value) {
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.value)) return value.value;
    return [];
  }
  function referenceId(value) { const id=value?.value??value;return Number.isInteger(id)?id:null; }
  function safeName(v, fallback='Sin nombre') { return valueOf(v).trim() || fallback; }
  async function runAudit() {
    if(!selectedFile) { showMessage('Selecciona un archivo IFC antes de iniciar la auditoría.'); return; }
    clearMessage(); audit.disabled=true; audit.textContent='Analizando…';
    try {
      if(!window.WebIFC?.IfcAPI) throw new Error('LIBRARY_LOAD: No se pudo cargar la librería web-ifc. Comprueba tu conexión a internet y vuelve a intentarlo.');
      const api=new WebIFC.IfcAPI();
      api.SetWasmPath('https://cdn.jsdelivr.net/npm/web-ifc@0.0.78/', true);
      try { await api.Init(); }
      catch(err) { throw new Error('LIBRARY_LOAD: No se pudo cargar web-ifc o su módulo WebAssembly. Comprueba tu conexión a internet y vuelve a intentarlo.', {cause:err}); }
      const bytes=new Uint8Array(await selectedFile.arrayBuffer());
      const model=api.OpenModel(bytes);
      if(model<0) throw new Error('IFC_READ: El archivo IFC no se pudo leer.');
      try { const headerText=new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 12000))); const result=await inspectModel(api,model,selectedFile.name,headerText); render(result); $('results').hidden=false; $('results').scrollIntoView({behavior:'smooth',block:'start'}); }
      finally { api.CloseModel(model); }
    } catch(err) {
      console.error(err);
      if(err.message?.startsWith('LIBRARY_LOAD:')) showMessage('No se pudo cargar la librería web-ifc o su módulo WebAssembly. Comprueba tu conexión a internet y vuelve a intentarlo.');
      else showMessage('No se pudo leer el archivo IFC. Puede estar corrupto o ilegible; verifica el archivo e inténtalo de nuevo.');
    } finally { audit.disabled=!selectedFile; audit.innerHTML='Auditar modelo <span>→</span>'; }
  }
  async function inspectModel(api, model, filename, headerText) {
    const lineIds=(type)=>{try{return api.GetLineIDsWithType(model,type);}catch{return null;}};
    const rows=(id)=>{const arr=lineIds(id), out=[]; if(!arr)return out; for(let i=0;i<arr.size();i++){const express=arr.get(i); try {const line=api.GetLine(model,express); if(line)out.push({id:express,line});}catch{}} return out;};
    const findType=name=>{try{const id=api.GetTypeCodeFromName(name);return id||null;}catch{return null;}};
    const projects=rows(findType('IFCPROJECT'));
    const storeys=rows(findType('IFCBUILDINGSTOREY'));
    const storeyName=new Map(storeys.map(x=>[x.id,safeName(x.line.Name,'Nivel sin nombre')]));
    const contained=new Map();
    for(const {line} of rows(findType('IFCRELCONTAINEDINSPATIALSTRUCTURE'))){const sid=line.RelatingStructure?.value;const refs=asArray(line.RelatedElements);for(const r of refs)contained.set(r.value,sid);}
    const parentOf=new Map();
    for(const {line} of rows(findType('IFCRELAGGREGATES'))){const parent=line.RelatingObject?.value;for(const child of asArray(line.RelatedObjects))parentOf.set(child.value,parent);}
    const typeOf=new Map();
    for(const {line} of rows(findType('IFCRELDEFINESBYTYPE'))){const typeId=line.RelatingType?.value;for(const element of asArray(line.RelatedObjects))typeOf.set(element.value,typeId);}
    const materialAssignments=new Map();
    const addMaterials=(map,id,refs)=>{if(!id)return;let set=map.get(id);if(!set){set=new Set();map.set(id,set);}for(const ref of refs)if(ref)set.add(ref);};
    for(const {line} of rows(findType('IFCRELASSOCIATESMATERIAL'))){const materialId=referenceId(line.RelatingMaterial);for(const element of asArray(line.RelatedObjects))addMaterials(materialAssignments,referenceId(element),[materialId]);}
    const effectiveMaterials=new Map();
    for(const [id,refs] of materialAssignments)addMaterials(effectiveMaterials,id,refs);
    for(const [id,typeId] of typeOf)addMaterials(effectiveMaterials,id,materialAssignments.get(typeId)||[]);
    for(const [id,refs] of [...effectiveMaterials]){let parent=parentOf.get(id);const seen=new Set();while(parent&&!seen.has(parent)){seen.add(parent);addMaterials(effectiveMaterials,parent,refs);parent=parentOf.get(parent);}}
    const psetSet=new Set();
    for(const {line} of rows(findType('IFCRELDEFINESBYPROPERTIES')))for(const r of asArray(line.RelatedObjects))psetSet.add(r.value);
    const hasPropertiesOnType=(id)=>{const typeId=typeOf.get(id);if(!typeId)return false;if(psetSet.has(typeId))return true;try{return asArray(api.GetLine(model,typeId)?.HasPropertySets).length>0;}catch{return false;}};
    const materialNameCache=new Map();
    const materialNamesFor=(materialId)=>{
      if(materialNameCache.has(materialId))return materialNameCache.get(materialId);
      const names=[];const seen=new Set();
      const collect=(id)=>{if(!id||seen.has(id))return;seen.add(id);let line;try{line=api.GetLine(model,id);}catch{return;}let typeName='';try{typeName=api.GetNameFromTypeCode(line?.type)||'';}catch{}
        if(String(typeName).toUpperCase()==='IFCMATERIAL'){names.push(safeName(line.Name,''));return;}
        const findRefs=(value)=>{const found=[];const walk=(item)=>{if(Array.isArray(item)){for(const child of item)walk(child);return;}if(item&&typeof item==='object'){if(Number.isInteger(item.value)&&item.type===5){found.push(item.value);return;}for(const child of Object.values(item))walk(child);}};walk(value);return found;};
        for(const value of Object.values(line||{}))for(const childId of findRefs(value)){let childName='';try{childName=api.GetNameFromTypeCode(api.GetLine(model,childId)?.type)||'';}catch{}if(String(childName).toUpperCase().startsWith('IFCMATERIAL'))collect(childId);}
      };
      collect(materialId);materialNameCache.set(materialId,names);return names;
    };
    const elements=[];
    for(const category of categories){const type=findType(category);if(type==null)continue;const label=labels[category]||`Ifc${category.slice(3).toLowerCase()}`;for(const item of rows(type))elements.push({...item,category:label});}
    const unique=new Map(elements.map(e=>[e.id,e])); const all=[...unique.values()];
    for(const element of all) element.level=resolveLevel(element.id,contained,parentOf,storeyName);
    const observations=all.map(({id,line,category,level})=>{const missing=[];if(level==='Sin nivel asignado')missing.push('Sin nivel asignado');if(!safeName(line.Name,''))missing.push('Sin nombre');const assignedMaterials=[...(effectiveMaterials.get(id)||[])];if(!assignedMaterials.length)missing.push('Sin material');else{const names=assignedMaterials.flatMap(materialNamesFor);if(names.length&&names.every(name=>!name.trim()||name.trim().toLowerCase()==='<unnamed>'))missing.push('Material sin nombre');}if(!psetSet.has(id)&&!hasPropertiesOnType(id))missing.push('Sin conjuntos de propiedades');return {id,name:safeName(line.Name,category),category,level,missing};}).filter(e=>e.missing.length);
    const groups=new Map(); for(const e of all){const key=`${e.category}\u0000${e.level}`;groups.set(key,(groups.get(key)||0)+1);}
    const schemaMatch=headerText.match(/FILE_SCHEMA\s*\(\s*\(\s*'([^']+)'/i); const schema=schemaMatch?.[1]||'No identificado';
    return {project:projects.length?safeName(projects[0].line.Name,filename):filename,schema,total:all.length,groups:[...groups].map(([key,count])=>{const [category,level]=key.split('\u0000');return{category,level,count};}).sort((a,b)=>a.category.localeCompare(b.category)||a.level.localeCompare(b.level)),observations};
  }
  function resolveLevel(id,contained,parentOf,storeyName){let current=id;const seen=new Set();while(current&&!seen.has(current)){seen.add(current);const container=contained.get(current);if(storeyName.has(container))return storeyName.get(container);current=parentOf.get(current);}return 'Sin nivel asignado';}
  function render(data) {
    $('summary').innerHTML=[['Proyecto',data.project],['Esquema IFC',data.schema],['Total de elementos',data.total]].map(([label,value])=>`<div class="summary-card"><div class="label">${escapeHtml(label)}</div><div class="value">${escapeHtml(String(value))}</div></div>`).join('');
    const reviewed=data.total-data.observations.length; const score=data.total?Math.round(reviewed/data.total*100):100; const qualityClass=score>=90?'good':score>=70?'medium':'low';
    $('quality').className=`quality-card ${qualityClass}`; $('quality').innerHTML=`<div><span class="quality-label">CALIDAD DEL MODELO</span><strong>${score}%</strong><span class="quality-caption">de los elementos no presentan observaciones</span></div><div class="quality-track"><span style="width:${score}%"></span></div>`;
    $('category-count').textContent=`${data.groups.length} filas`;
    $('category-table').querySelector('tbody').innerHTML=data.groups.length?data.groups.map(r=>`<tr><td><span class="type-tag">${escapeHtml(r.category)}</span></td><td><span class="level-tag">${escapeHtml(r.level)}</span></td><td>${r.count}</td></tr>`).join(''):'<tr><td colspan="3">No se encontraron elementos de construcción.</td></tr>';
    currentObservations=data.observations;
    const levels=[...new Set(data.observations.map(e=>e.level))].sort((a,b)=>a.localeCompare(b,'es'));
    $('level-filter').innerHTML='<option value="">Todos los niveles</option>'+levels.map(level=>`<option value="${escapeHtml(level)}">${escapeHtml(level)}</option>`).join('');
    $('level-filter').value=''; $('issue-filter').value=''; renderIssues();
  }
  function getVisibleObservations(){const level=$('level-filter').value;const issue=$('issue-filter').value;return currentObservations.filter(e=>(!level||e.level===level)&&(!issue||e.missing.includes(issue))).map(e=>({...e,visibleMissing:issue?[issue]:e.missing}));}
  function renderIssues(){const visible=getVisibleObservations();$('issue-count').textContent=`${visible.length} visibles`;$('issues').innerHTML=visible.length?visible.map(e=>`<article class="issue"><span class="issue-icon">!</span><div><strong>${escapeHtml(e.name)}</strong><p>${escapeHtml(e.category)} · ID ${e.id} · ${escapeHtml(e.level)}</p></div><span class="missing">${escapeHtml(e.visibleMissing.join(' · '))}</span></article>`).join(''):(currentObservations.length?'<div class="empty-issues">No hay observaciones que coincidan con los filtros seleccionados.</div>':'<div class="empty-issues">✓ No se encontraron observaciones en las validaciones disponibles.</div>');}
  function exportCsv(){const rows=getVisibleObservations();const fields=['ID','Nombre','Categoría','Nivel','Observaciones'];const quote=value=>`"${String(value??'').replace(/"/g,'""')}"`;const csv=[fields,...rows.map(e=>[e.id,e.name,e.category,e.level,e.visibleMissing.join(', ')])].map(row=>row.map(quote).join(';')).join('\r\n');const blob=new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='auditoria-ifc-observaciones.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);}
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
})();
