export const aiBusinessKinds=['review','private','delivery','scope'] as const;
export type AiBusinessKind=typeof aiBusinessKinds[number];
export const isAiBusiness=(value:unknown):value is AiBusinessKind=>aiBusinessKinds.some(kind=>kind===value);
export const aiBusinessLabels={review:'合作评价',private:'私密留言',delivery:'最终交付',scope:'委托内容'} as const;
export const supportsAutoGeneration=(kind:AiBusinessKind)=>kind==='review'||kind==='private';
export type AiBusinessPrefs={enabled:boolean;autoGenerate:boolean;autoTranslate:boolean};
export type AiBusinessAvailability=AiBusinessPrefs&{translateGenerated:boolean};
export const aiBusinessDefaults=(kind:AiBusinessKind):AiBusinessPrefs=>({enabled:supportsAutoGeneration(kind),autoGenerate:supportsAutoGeneration(kind),autoTranslate:supportsAutoGeneration(kind)});
