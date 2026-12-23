export function editableNativeText(field:HTMLTextAreaElement){
 return field.isConnected&&!field.disabled&&!field.readOnly&&!field.matches(':disabled')&&
  !field.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"]')&&field.checkVisibility({visibilityProperty:true});
}
export function fillNativeText(field:HTMLTextAreaElement,value:string){
 if(!editableNativeText(field)||(field.maxLength>=0&&value.length>field.maxLength))return false;
 if(field.value===value)return true;
 const scope=field.ownerDocument.defaultView;
 const setter=scope&&Object.getOwnPropertyDescriptor(scope.HTMLTextAreaElement.prototype,'value')?.set;
 if(!scope||!setter)return false;
 setter.call(field,value);
 // The page owns the React onChange and final commit.
 field.dispatchEvent(new scope.InputEvent('input',{bubbles:true,composed:true,inputType:'insertReplacementText'}));
 return editableNativeText(field)&&field.value===value;
}

export function editorSelection(field:HTMLTextAreaElement){
 return {field,value:field.value,start:field.selectionStart,end:field.selectionEnd};
}
export function insertNativeSelection(snapshot:ReturnType<typeof editorSelection>,text:string,current:()=>boolean){
 const {field,value,start,end}=snapshot;
 const safe=()=>current()&&editableNativeText(field)&&field.value===value&&field.selectionStart===start&&field.selectionEnd===end;
 if(!safe())return false;
 const out=value.slice(0,start)+text+value.slice(end);
 if(field.maxLength>=0&&out.length>field.maxLength)return false;
 field.focus({preventScroll:true});if(!safe())return false;
 if(!fillNativeText(field,out)||!current())return false;
 field.setSelectionRange(start+text.length,start+text.length);return true;
}
