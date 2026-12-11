import React,{useState,useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
const h=React.createElement;
const notable=['Respectful','Clear requirements','Helpful feedback','Very responsive'];
const difficulty=['Miscommunication','Language barrier','Personality mismatch','Slow to respond','Payment issues','Lack of professionalism'];
window.reviewSample={commits:[],submits:0,exiting:0};
const seeds={recommend:null,notables:[],difficulties:[],text:'',privateText:'Initial fictional private draft.',anonymous:false};
function fixture(){
 const [mode,setMode]=useState('artist');
 const [state,setState]=useState(seeds);
 const put=(key,value)=>{window.reviewSample.commits.push(key);setState(previous=>({...previous,[key]:value}))};
 useLayoutEffect(()=>{Object.assign(window.reviewSample,{state,mode,go:setMode})},[state,mode]);
 const group=(labels,key)=>{
  const mark=(e,word)=>put(key,e.target.checked?[...state[key],word]:state[key].filter(value=>value!==word));
  return h('div',{className:'checkableClientTags'},...labels.map((word,i)=>h('div',{key:word},
   h('input',{id:key+i,type:'checkbox',checked:state[key].includes(word),value:word,onChange:e=>mark(e,word)}),
   h('label',{htmlFor:key+i},h('span',{},word)))));
 };
 return h('article',{className:'vg__sc-95584d9d-1'},
  h('div',{className:'inputTitleGroup'},h('h4',{className:'inputGroupTitle'},'How was your commission with Example Client?'),
   h('p',{className:'inputGroupSubtitle'},'Example review interface with fictional content.')),
  mode==='submitted'?h('section',{className:'finishedReviewBlock'},h('pre',{className:'reviewText'},'Example submitted review')):
  h(React.Fragment,null,
   h('div',{className:'separateSection'},
    h('div',{className:'thumbsUpDownRatingContainer'},
     h('p',{className:'wouldReccHeader'},'Would you work with Example Client again?'),
     h('div',{className:'thumbsSelector'},...[true,false].flatMap(value=>[
      h('input',{key:'i'+value,className:'radioInput',id:'radio'+value,type:'radio',name:'recommend',value:String(value),checked:state.recommend===value,onChange:e=>put('recommend',e.target.value==='true')}),
      h('label',{key:'l'+value,className:'thumbsLabel'+(state.recommend===value?' active':''),htmlFor:'radio'+value},
        h('div',{className:value?'thumbs':'thumbs down'},h('div',{className:'thumbsIconContainer'},
         h('svg',{className:'thumbsIcon',width:24,height:24,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','aria-hidden':true},
          h('path',{d:'M5 11v8h3m0-7 4-8c2 0 2.5 2 2 4l-.6 2h5.1c1.4 0 1.9 1.1 1.6 2.2l-1.7 5.6c-.2.7-.8 1.2-1.6 1.2H8z'})))),
        value?'Yes':'No')
     ]))),
    h('div',{className:'tagsSection'},
     h('p',{className:'sectionHeader'},'They were great because...'),group(notable,'notables'),
     h('p',{className:'sectionHeader'},'I had difficulties with their...'),group(difficulty,'difficulties')),
    h('p',{className:'sectionHeader'},'Care to elaborate?'),
    h('div',{className:(mode==='client'?'review':'clientReview')+' vg__sc-28bad0f9-0'},h('textarea',{id:'public',className:'formField',placeholder:'Write a semi-public review (optional) ...',value:state.text,disabled:mode==='readonly',onChange:e=>put('text',e.target.value)})),
    h('div',{className:'anonymizeSwitchGroup'},
     h('p',{className:'anonymizeSwitchGroupLabel',onClick:()=>put('anonymous',!state.anonymous)},'Anonymize public review'),
     h('label',{className:'anonymizeSwitch vg__sc-91004aa2-0'},h('input',{type:'checkbox',checked:state.anonymous,onChange:()=>put('anonymous',!state.anonymous)}),h('span',{className:'slider round'})))),
   h('div',{className:'privateDisclaimerWrapper'},'Only shared with the example client'),
   h('div',{className:'separateSection'},
    h('h5',{className:'separateSectionHeading'},'Private note'),h('p',{className:'separateSectionSubtitle'},'Say thanks or offer any suggestions'),
    h('div',{className:'privateNote vg__sc-28bad0f9-0'},h('textarea',{id:'privateNote',className:'formField',placeholder:'Write a private note (optional) ...',value:state.privateText,onChange:e=>put('privateText',e.target.value)}))),
   h('button',{type:'button',className:'submitButton',onClick:()=>window.reviewSample.submits++},'Submit')
  ));
}
createRoot(document.querySelector('#fixture')).render(h(fixture));
