import {VGenUploadAdapter,walkAncestorProps,committedDiscoveryProps} from './upload-adapter';
import {gatedWarnings,normalizeSchema,normalizeWork,sameCharacter,sameDraftField,type NativeDraftKey,warningKeys,type PresetContext,type WorkValues} from './work-presets';
import type {workPresetResources} from './work-preset-resources';
import {sameWorkEditor,workEditorContext} from './work-editor-context';

// A verified commission link is immutable. The separate promotion switch
// is optional and belongs to the native sidebar, not to commissionID.
function serviceEditable(surface:HTMLElement){
 for(const marker of surface.querySelectorAll<HTMLElement>('.serviceSideColumn .commissionMarker')){
  const toggle=walkAncestorProps(marker,(candidate,fiber)=>{
   if(candidate?.title!=='Link commission service')return;
   const p=committedDiscoveryProps(fiber);
   if(p?.title==='Link commission service')return p.content?.props;
  });
  if(toggle)return typeof toggle.onChange==='function'&&typeof toggle.checked==='boolean'&&!toggle.disabled&&!toggle.readOnly&&
   !marker.closest('[inert],[aria-disabled=true],fieldset:disabled')&&!marker.querySelector(':disabled,[aria-disabled=true],[readonly]');
 }
 return false;
}

/** Production ShowcaseModal state, separate from presentational field anchors. */
export class WorkUploadAdapter extends VGenUploadAdapter {
 read({includeDiscovery=false,includeDiscoverySchema=false,includeProperties=false}={}){
  const content=super.read({includeDiscovery,includeDiscoverySchema});
  if(!includeProperties)return content;
  const current=this.store()?.getState?.(),body=current?.showcase?.body;
  const context=workEditorContext(this,current);
  if(!context)return content;
  const {account}=context,values:WorkValues={};
  if(typeof account==='string'&&typeof body.isAvailableAsService==='boolean'&&serviceEditable(this.surface)) values.linkedService={enabled:body.isAvailableAsService,id:String(body.linkedServiceID||''),account};
  if(typeof account==='string'&&body.isFromVerifiedCommission===false&&typeof body.hasTaggedCharacterProfiles==='boolean')
   values.characters={enabled:body.hasTaggedCharacterProfiles,refs:(body.taggedCharacterProfiles??[]).map(({characterID,characterConceptID})=>({characterID,characterConceptID})),account};
  if(typeof body.containsMatureContent==='boolean')
   values.sensitive={enabled:body.containsMatureContent,warnings:Object.fromEntries([...warningKeys,'otherLabel'].flatMap(key=>Object.hasOwn(body.contentWarnings??{},key)?[[key,body.contentWarnings[key]]]:[]))};
  if(this.surface.querySelector('.draftSelect')&&typeof body.isDraft==='boolean')values.visibility=body.isDraft?'draft':'public';
  return {...content,...values};
 }
 metadata(){
  const data=this.read({includeDiscoverySchema:true,includeProperties:true}) as WorkValues&{tagLimit:number};
  return {tagLimit:data.tagLimit,titleLimit:250,discoverySchema:normalizeSchema(data.discoverySchema),
   canTagCharacters:!!data.characters,warningKeys:data.sensitive?Object.keys(data.sensitive.warnings).filter(key=>key!=='otherLabel'):undefined,
   visibility:!!data.visibility};
 }
 async applyCombination(raw:unknown,loadCatalog?:ReturnType<typeof workPresetResources>,fieldWritable?:(kind:string)=>boolean){
  const preset=normalizeWork(raw),store=this.store(),old=store?.getState?.(),effects:{key:string;run:()=>unknown}[]=[],skipped:{field:string;reason:string}[]=[];
  const context=workEditorContext(this,old);
  if(!context)throw Error('unavailable');
  const owner=context.account;
  const metadataKinds=['linkedService','characters','sensitive','visibility'] as const;
  const readFor=(key?:NativeDraftKey)=>this.read({includeDiscovery:key?key==='discoveryValues':Object.hasOwn(preset,'discoveryValues'),includeProperties:key?metadataKinds.some(k=>k===key):metadataKinds.some(k=>Object.hasOwn(preset,k))}) as WorkValues;
  // Snapshot before catalog resolution or any field mutation; a concurrent native edit is not ours to replace.
  const initial=readFor();
  const stays=()=>{
   if(!this.isOpen()||!this.bridge()||this.store()!==store)throw Error('unavailable');
   if(!sameWorkEditor(workEditorContext(this,store.getState()),context))throw Error('unavailable');
  };
  const add=(key:string,run:()=>unknown)=>effects.push({key,run});
  const skip=(field:string,reason='unavailable')=>skipped.push({field,reason});
  if(Object.hasOwn(preset,'title'))add('title',()=>this.applyText('title',preset.title));
  if(Object.hasOwn(preset,'description'))add('description',()=>this.applyText('description',preset.description));
  if(Object.hasOwn(preset,'discoveryValues'))add('discovery',()=>this.applyDiscovery({values:preset.discoveryValues}));
  if(Object.hasOwn(preset,'tags'))add('tags',()=>this.setTags(preset.tags));
  const extra=(['linkedService','characters','sensitive','visibility'] as const).filter(key=>Object.hasOwn(preset,key));
  if(extra.length){
   const linked=Boolean(preset.linkedService?.enabled&&serviceEditable(this.surface)||preset.characters?.enabled&&old.showcase.body.isFromVerifiedCommission===false);
   const catalog:PresetContext=loadCatalog&&(linked||preset.sensitive)?await loadCatalog(store,this.metadata(),true,linked):{};
   stays();
   const body=store?.getState?.()?.showcase?.body;
   // Native SensitiveContentTagging receives the editor's dirty-state-aware
   // dispatch wrapper. Invoke only the proven local field actions here.
   const sidebar=this.surface.querySelector('.serviceSideColumn');
   const dispatch=Array.from(sidebar?.querySelectorAll('.commissionMarker')??[]).map(node=>walkAncestorProps(node,p=>
    p?.context==='showcase'&&typeof p.dispatchWithChanges==='function'?p.dispatchWithChanges:null)).find(Boolean);
   for(const key of extra){
    if(!body||!dispatch){skip(key);continue}
    if(key==='linkedService'){
     if(!serviceEditable(this.surface)){skip(key);continue}
     const item=preset.linkedService;
     if(item.enabled&&(!catalog.services||!owner||catalog.account!==owner||item.account&&item.account!==owner||
      !catalog.services.some(service=>service.id===item.id))){
      skip(key,catalog.services?'invalidService':'unavailable');continue;
     }
     add(key,()=>{
      if(!serviceEditable(this.surface))throw Error('unavailable');
      dispatch({type:'SHOWCASE/UPDATE-IS-AVAILABLE-AS-SERVICE',isAvailableAsService:item.enabled});
      if(item.enabled)dispatch({type:'SHOWCASE/UPDATE-LINKED-SERVICE-ID',linkedServiceID:item.id});
     });
    }else if(key==='characters'){
     const item=preset.characters;
     if(body.isFromVerifiedCommission!==false){skip(key,'lockedCharacters');continue}
     if(item.enabled&&(!catalog.characters||!owner||catalog.account!==owner||item.account&&item.account!==owner||
      !item.refs.length||item.refs.some(ref=>!catalog.characters.some(c=>sameCharacter(ref,c))))) {
      skip(key,catalog.characters?'invalidCharacters':'unavailable');continue
     }
     add(key,()=>{
      dispatch({type:'SHOWCASE/UPDATE-HAS-TAGGED-CHARACTER-PROFILES',hasTaggedCharacterProfiles:item.enabled});
      const saved=store.getState().showcase.body.taggedCharacterProfiles;
      for(let i=(saved?.length??0)-1;i>=0;i--)dispatch({type:'SHOWCASE/REMOVE-TAGGED-CHARACTER-PROFILE',index:i});
      if(item.enabled)for(const ref of item.refs)dispatch({type:'SHOWCASE/ADD-TAGGED-CHARACTER-PROFILE',...ref});
     });
    }else if(key==='sensitive'){
     const item=preset.sensitive;
     const warnings={...item.warnings};
     for(const flag of gatedWarnings)if(catalog.adultWarningsAllowed!==true&&Object.hasOwn(warnings,flag)){
      if(warnings[flag]===true&&body.contentWarnings?.[flag]!==true&&!skipped.some(x=>x.reason==='lockedWarnings'))skip(key,'lockedWarnings');
      delete warnings[flag];
     }
     if(item.enabled&&!Object.values(warnings).some(Boolean)&&!gatedWarnings.some(flag=>body.contentWarnings?.[flag]===true&&catalog.adultWarningsAllowed!==true)) {skip(key,'chooseWarning');continue}
     add(key,()=>{
      dispatch({type:'SHOWCASE/UPDATE-CONTAINS-MATURE-CONTENT',containsMatureContent:item.enabled});
      if(Object.keys(warnings).length)dispatch({type:'SHOWCASE/UPDATE-CONTENT-WARNINGS',...warnings});
     });
    }else{
     if(!this.surface.querySelector('.draftSelect')){skip(key);continue}
     add(key,()=>dispatch({type:'SHOWCASE/UPDATE-DRAFT-STATUS',isDraft:preset.visibility==='draft'}));
    }
   }
  }
  const applied:string[]=[];
  for(const {key,run} of effects){
   const prop=(key==='discovery'?'discoveryValues':key) as NativeDraftKey;
   stays();if(fieldWritable&&!fieldWritable(key)){skip(key);continue}
   try{
    const current=readFor(prop);
    if(!sameDraftField(prop,preset,current)){
     if(!sameDraftField(prop,initial,current)){skip(key,'fieldChanged');continue}
     await run();await new Promise(resolve=>setTimeout(resolve,0));stays();
     if(!sameDraftField(prop,preset,readFor(prop))){if(!skipped.some(x=>x.field===key))skip(key,'unavailable');continue}
    }
    if(!skipped.some(x=>x.field===key))applied.push(key);
   }catch(error){skip(key,error instanceof Error?error.message:'unavailable')}
  }
  return {applied,skipped};
 }
}
