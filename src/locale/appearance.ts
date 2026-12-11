/** Neutral secondary tones follow the native surface; dimmed primary text must not dim the translation twice. */
export function styleSecondary(hint:HTMLElement,primary:Element){
 const rgb=(value:string)=>value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/);const luminance=(m:RegExpMatchArray)=>Number(m[1])*.299+Number(m[2])*.587+Number(m[3])*.114;const foreground=rgb(getComputedStyle(primary).color),lightText=!!foreground&&luminance(foreground)>150;let darkSurface:boolean|undefined;
 for(let e:Element=primary;e;e=e.parentElement){const style=getComputedStyle(e),background=rgb(style.backgroundColor);if(style.backgroundImage!=='none'){const painted=rgb(style.backgroundImage);darkSurface=painted?luminance(painted)<130:lightText;break}if(background&&Number(background[4]??1)>.85){darkSurface=luminance(background)<130;break}}
 const brightSuccess=primary.matches('.notistack-MuiContent-success[role="alert"] > [id="notistack-snackbar"][data-nya-localized]');
 const color=brightSuccess&&darkSurface===false?[45,50,40]:(darkSurface??lightText)?[164,173,187]:[92,100,112];hint.style.color=`rgb(${color.join(',')})`;hint.style.webkitTextFillColor=hint.style.color;hint.style.backgroundImage='none';
}
