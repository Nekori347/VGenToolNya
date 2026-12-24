import {el} from '../../src/ui';

export function appendSettingCopy(parent:HTMLElement,label:string,description:string){
 const box=el('div','',parent);box.className='sf-setting-copy';
 const title=el('span',label,box);title.className='sf-setting-name';
 const desc=el('small',description,box);desc.className='sf-setting-description';
 desc.hidden=!description;
 return {title,desc};
}

let controlID=0;
export function appendSettingsSwitch(parent:HTMLElement,label:string,description=''){
 const row=el('label','',parent);row.className='sf-switch-row';
 const {title,desc}=appendSettingCopy(row,label,description),id='sf-switch-'+(++controlID);
 title.id=id+'-title';desc.id=id+'-desc';
 const input=el('input','',row) as HTMLInputElement;input.type='checkbox';input.setAttribute('role','switch');
 input.setAttribute('aria-labelledby',title.id);if(description)input.setAttribute('aria-describedby',desc.id);
 return {row,input,title};
}
