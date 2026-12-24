export const portfolioEdgeScroll={band:112,maxSpeed:1600,maxStepTime:40} as const;

/** Pixels per second: a shallow entry nudges, the outer edge crosses rows quickly. */
export function edgeScrollVelocity(y:number,top:number,bottom:number){
 const band=Math.min(portfolioEdgeScroll.band,(bottom-top)/2);
 if(!(band>0))return 0;
 const upper=top+band-y,lower=y-(bottom-band);
 const penetration=Math.max(upper,lower);
 if(!(penetration>0))return 0;
 return (upper>lower?-1:1)*portfolioEdgeScroll.maxSpeed*Math.min(1,penetration/band)**2;
}

/** Retain subpixels across frames; integer scrollTop setters would otherwise
 * make shallow motion dependent on the display refresh rate. */
export function edgeScrollStep(velocity:number,elapsed:number,carry:number){
 if(!velocity)return {distance:0,carry:0};
 const dt=Math.max(0,Math.min(portfolioEdgeScroll.maxStepTime,elapsed));
 const delta=velocity*dt/1000+(Math.sign(carry)===Math.sign(velocity)?carry:0);
 const distance=Math.trunc(delta)||0;
 return {distance,carry:delta-distance};
}
