export type NoticeGroupKind='likes'|'follows';
const paths:Record<NoticeGroupKind,string>={
 likes:'M12 21s-9.5-6.2-9.5-12.4A5.1 5.1 0 0 1 12 6a5.1 5.1 0 0 1 9.5 2.6C21.5 14.8 12 21 12 21Z',
 follows:'M12 12a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2ZM3.4 21v-1.5c0-3.3 4.1-5.7 8.6-5.7s8.6 2.4 8.6 5.7V21Z',
};
export function appendNoticeGroupIcon(icon:HTMLElement,kind:NoticeGroupKind){
 icon.dataset.noticeIcon=kind;icon.setAttribute('aria-hidden','true');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',paths[kind]);svg.append(path);icon.append(svg);
 return icon;
}
