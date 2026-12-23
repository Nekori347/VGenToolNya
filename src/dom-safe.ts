// Old plugin elements have an unusual named-property interceptor in Blink.
// Do not ask them even for .tagName in general-purpose DOM observers.
export function isPagePluginNode(node:Node):boolean{
 if((typeof HTMLObjectElement!=='undefined'&&node instanceof HTMLObjectElement)||
    (typeof HTMLEmbedElement!=='undefined'&&node instanceof HTMLEmbedElement))return true;
 const getter=Object.getOwnPropertyDescriptor(Node.prototype,'nodeName')?.get;
 return getter?.call(node)==='APPLET';
}
