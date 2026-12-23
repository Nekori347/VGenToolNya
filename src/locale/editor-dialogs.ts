import type {Adapter} from './adapters';

export const editorDialogAdapters:Adapter[]=[
 // File metadata and editable values never belong to a localization adapter.
 {id:'delivery-add-file-dialog',roots:':is(.vg__sc-6700f3ff-0,[class*="AddFileModal__Container"])',source:'ReferenceUploader native AddFileModal 421909: modal header and InputField.labelText only',slots:[
  {selector:'p.bold',messageId:'delivery.addFile.title',expected:'Add file',layout:'heading'},
  {selector:'button .text',messageId:'actions.save',expected:'Save',layout:'action'},
  {selector:'button .text',messageId:'delivery.addFile.uploading',expected:'Uploading',layout:'action'},
  {selector:'.mainModalContent .inputField .labelText',messageId:'delivery.addFile.file',expected:'File',layout:'field'},
  {selector:'.mainModalContent .inputField .labelText',messageId:'delivery.addFile.name',expected:'Name',layout:'field'},
  {selector:'.mainModalContent .inputField input',messageId:'uploader.nameExample',expected:'Ex. Twitch',attributes:['placeholder'],layout:'field',bilingualAttribute:'append'}
 ]},
 {id:'delivery-add-link-dialog',roots:':is(.vg__sc-e46f3fec-0,[class*="AddLinkModal__Container"])',source:'421909 AddLinkModal distinct portal; fixed fields and validation error, never URL/name values',slots:[
  {selector:'p.bold',messageId:'editor.media.link',expected:'Add link',layout:'heading'},
  {selector:'button .text',messageId:'actions.save',expected:'Save',layout:'action'},
  {selector:'.mainModalContent .inputField .labelText',messageId:'delivery.addFile.name',expected:'Name',layout:'field'},
  {selector:'.mainModalContent .inputField input',messageId:'uploader.nameExample',expected:'Ex. Twitch',attributes:['placeholder'],layout:'field',bilingualAttribute:'append'},
  {selector:':is(.vg__sc-e18d11e1-0,[class*="Alert__Container"]) .message',messageId:'uploader.invalidURL',expected:'Invalid URL.',layout:'description'}
 ]},
 {id:'reference-attachment-menu',roots:'ul:is(.vg__sc-a9ab873b-3,[class*="Dropdown__DropdownMenu"])',source:'421909 attachment row -> 293553 desktop Dropdown -> portal; current React item + choices',slots:[
  {selector:':is(.vg__sc-a9ab873b-4,[class*="Dropdown__DropdownMenuItem"]).dropdownMenuItem',state:'reference-uploader-menu',layout:'menu'}
 ]},
 {id:'reference-attachment-mobile-menu',roots:'ul:is(.vg__sc-dad9a6a3-2,[class*="ExpandedMenu__ExpandedMenuItemGroup"])',source:'421909 Dropdown -> 402474 mobile overlay itemGroups; current React item + choices',slots:[
  {selector:':is(.vg__sc-cac0585c-1,[class*="ExpandedMenuItem__Label"])',state:'reference-uploader-menu',layout:'menu'}
 ]},
 {id:'reference-archive-confirm',roots:':is(.vg__sc-249d7c51-0,[class*="ConfirmModalContent__Container"])',source:'421909 versioned attachment archive -> shared ConfirmModalContent, exact owner Fragment and action',slots:[
  {selector:'h2',state:'reference-uploader-archive',layout:'modal-title'},
  {selector:'.subHeading > span',state:'reference-uploader-archive',layout:'description'},
  {selector:'.lowerControls button .text',state:'reference-uploader-archive',layout:'action'}
 ]}
];
