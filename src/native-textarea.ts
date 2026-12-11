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
 return true;
}
