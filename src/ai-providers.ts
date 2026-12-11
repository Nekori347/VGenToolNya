export const aiProviders={
 deepseek:{label:'DeepSeek',base:'https://api.deepseek.com',model:'deepseek-flash'},
 openai:{label:'OpenAI',base:'https://api.openai.com/v1',model:''},
 xai:{label:'xAI',base:'https://api.x.ai/v1',model:''},
 qwen:{label:'通义千问',base:'https://dashscope.aliyuncs.com/compatible-mode/v1',model:''},
} as const;
export type AiProvider=keyof typeof aiProviders;
export const isAiProvider=(v:unknown):v is AiProvider=>typeof v==='string'&&Object.hasOwn(aiProviders,v);
export const aiProviderIds=Object.keys(aiProviders).filter(isAiProvider);
export function providerBase(provider:AiProvider){
 if(!isAiProvider(provider))throw Error('请选择插件支持的服务商');
 return aiProviders[provider].base;
}
export const providerOrigin=(p:AiProvider)=>new URL(providerBase(p)).origin+'/*';
export const providerPath=(p:AiProvider)=>providerBase(p)+'/chat/completions';
