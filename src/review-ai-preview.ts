export type ReviewAiKind='review'|'private';
export type ReviewAiRequest={kind:ReviewAiKind;action:'generate'|'revise'|'back';draft:string;note?:string;opinion?:boolean;positive?:string[];negative?:string[];variation?:number};
const samples={
  positive:[
   ['Thank you for the commission. It was a pleasure working together, and I would be happy to do so again.','感谢委托。很高兴与你合作，也愿意再次合作。'],
   ['I enjoyed working together on this commission and would be open to another project in the future.','我很享受这次合作，也愿意今后再合作。']
  ],
  negative:[
   ['Thank you for the commission. Based on this experience, I would prefer not to work together again.','感谢委托。根据这次经验，我倾向于不再合作。'],
   ['I appreciate the time spent on this commission, but I do not think another collaboration would be the right fit.','感谢对这次委托投入的时间，不过我认为我们不太适合再次合作。']
  ],
  private:[
   ['Thank you again for your commission. I appreciate the opportunity to work on this piece.','再次感谢你的委托。很高兴有机会制作这件作品。'],
   ['Thank you for choosing me for this project. I hope you enjoy the finished artwork.','谢谢你选择我来完成这个项目。希望你喜欢最终的作品。']
  ]
};
export const reviewAiExamples={
 generate(r:ReviewAiRequest){const pool=samples[r.kind==='private'?'private':r.opinion===false?'negative':'positive'];return pool[(r.variation??(r.action==='revise'?1:0))%pool.length][0]},
 translate(text:string){return Object.values(samples).flat().find(([en])=>en===text)?.[1]??''}
};

