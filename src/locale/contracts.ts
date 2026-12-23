import {adapters} from './adapters';

export const layoutProperties={
 inlineSize:'size',minInlineSize:'size',maxInlineSize:'size',
 blockSize:'size',minBlockSize:'size',maxBlockSize:'size',
 paddingInline:'size',paddingBlock:'size',gap:'size',
 fontScale:'scale',secondaryFontScale:'scale',lineHeight:'lineHeight',
 whiteSpace:['normal','nowrap','pre-line','pre-wrap'],
 overflowWrap:['normal','break-word','anywhere'],textAlign:['start','end','left','right','center'],
 displayMode:['auto','inline','stacked'],
} as const;
export type LayoutOptions=Partial<Record<keyof typeof layoutProperties,string|number>>;
export const layoutModes=['localized','bilingual'] as const;
export type LayoutMode=typeof layoutModes[number];
export type DisplayMode='original'|LayoutMode;
const layoutKeys=Object.keys(layoutProperties);
export function componentId(adapterId:string,slot:{componentId?:string;layout:string}){
 return slot.componentId||adapterId+'.'+slot.layout;
}
export const structuralComponents={
 'workflow.statusBar':{target:'Workflow status bar',properties:['minBlockSize','paddingBlock']},
 'workflow.newWaitlistRow':{target:'Workflow new and waitlist bar',properties:['minBlockSize']},
 'commission.summaryRow':{target:'Commission sidebar summary row',properties:['minBlockSize','paddingBlock']},
 'commission.tableDate':{target:'Commission table date column',properties:['minInlineSize']},
 'announcement.dialogHeader':{target:'Announcement dialog header',properties:['minBlockSize']},
 'chat.listFilters':{target:'Chat filter bar',properties:['minBlockSize']},
 'chat.listFilterButton':{target:'Chat filter category button',properties:['minBlockSize','paddingBlock']},
} as const;
export const componentCatalog:Record<string,{target:string;properties:readonly string[];defaults?:object}>=Object.create(null);
for(const adapter of adapters)for(const slot of adapter.slots){
 const id=componentId(adapter.id,slot);
 componentCatalog[id]??={target:adapter.id+' · '+slot.layout,properties:layoutKeys,defaults:{localized:{},bilingual:{displayMode:'auto',secondaryFontScale:slot.layout==='heading'?.58:slot.layout==='compactBadge'?.72:.76,lineHeight:1.3}}};
}
for(const [id,contract] of Object.entries(structuralComponents))componentCatalog[id]=contract;
for(const [id,target] of [
 ['showcase.richEditor.field','Showcase rich editor description label'],
 ['showcase.richEditor.plain','Showcase rich editor placeholder attribute'],
 ['showcase.richEditor.description','Showcase Slate placeholder'],
]) componentCatalog[id]={target,properties:layoutKeys,defaults:{bilingual:{displayMode:'auto'}}};
