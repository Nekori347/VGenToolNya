import type {Adapter} from './adapters';

const title='Your account has been restricted';
const caption=':is(h1,h2,h3,h4,p,div,span,strong,[role="heading"])';
const action=':is(button,a,[role="button"])';


const serviceErrors=new Map<string,string>([
 ["Your service must have a name.","service.alert.name"],
 ["Your service must have a base price.","service.alert.basePrice"],
 ["Your service must have a type.","service.alert.type"],
 ["Your service must have a communication style.","service.alert.communication"],
 ["Your service must have an associated request form.","service.alert.requestForm"],
 ["Your service must have an associated search category.","service.alert.category"],
 ["Your service must have an associated terms of service policy.","service.alert.terms"],
 ["Your service must have an associated workflow.","service.alert.workflow"],
 ["You must specify what type of sensitive content this is.","service.alert.sensitive"],
 ["You must include at least one media sample to represent this service.","service.alert.media"],
 ["You must specify the estimated start and guaranteed delivery dates.","service.alert.dates"],
 ["The guaranteed delivery date must be the same or after the estimated start date.","service.alert.dateOrder"],
 ["An unknown error occurred","service.alert.unknown"],
 ["Failed to load. Please try again later.","service.alert.load"],
 ["Cannot open/waitlist services when restricted.","commission.restricted.serviceStatus"],
 ["Failed to save service category, please try again later.","service.alert.folderSave"],
 ["Failed to delete service category, please try again later.","service.alert.folderDelete"],
]);
// ServiceModal and ServicesScreen render server errors in Alert (718474).
// Only the native primary label participates; never inspect details, inputs or actions.
export function serviceAlert(original:string){
 const text=original.trim();
 const key=serviceErrors.get(text);
 if(key)return {messageId:key,expected:text};
 const price=/^Your service price must be more than ([^\s\d]{0,4}\d[\d,.]{0,23}) ([A-Z]{3})\.$/.exec(text);
 if(price)return {messageId:'service.alert.minimum',expected:text,values:{amount:price[1],currency:price[2]}};
 const term=/^Your service name contains a prohibited term: "([^"\r\n]{1,128})"\. To prevent being flagged by payment processors, change it to something like "Spicy"\.$/.exec(text);
 return term?{messageId:'service.alert.term',expected:text,values:{term:term[1]}}:null;
}

export const accountRestrictionAdapters:Adapter[]=[
  {
    id:'service-inline-alert',
    roots:':is([class*="ServiceModal__Container"],.vg__sc-a3d4c988-0) .serviceSideColumn > :is([class*="Alert__Container"],.vg__sc-e18d11e1-0),:is([class*="ServicesScreen__Container"],.vg__sc-c07a4859-0) > :is([class*="Alert__Container"],.vg__sc-e18d11e1-0)',
    source:'ServiceModal service.error and ServicesScreen services.error; shared native Alert slot only.',
    slots:[{selector:':scope > .topContents > .contentContainer > .messageContainer > .message',state:'native-service-error',layout:'description'}],
  },

  {
    id:'native-error-snackbar',
    roots:'.notistack-MuiContent-error[role="alert"] > [id="notistack-snackbar"]',
    source:'Native Notistack service messages; only exact status and validation templates.',
    slots:[{selector:':scope',state:'native-service-error',layout:'action'},{selector:':scope',state:'native-snackbar-showcase-already-liked',layout:'plain'}],
  },
  {
    id:'commission-account-restriction-banner',
    roots:':is([class*="ArtistDashboardRestrictionsBanner__Container"],.vg__sc-5e853589-1) > .overdueAlertBar',
    source:'ArtistDashboardRestrictionsBanner renders an AlertBar with its fixed native title outside the commission board.',
    slots:[
      {selector:':scope > .bar > span',expected:'Your account is currently restricted',messageId:'commission.restricted.banner',layout:'status'},
    ],
  },
  {
    id:'account-restriction-dialog',
    roots:'.ReactModal__Content,[role="dialog"]',
    source:'Native account restriction dialog. Require the fixed heading before translating shared actions.',
    signature:{selector:caption,expected:title},
    slots:[
      {selector:caption,expected:title,messageId:'commission.restricted.title',layout:'modal-title'},
      {selector:caption,expected:'All your services have been forced closed and you have been removed from Discovery until all your overdue commissions have been completed.',messageId:'commission.restricted.description',layout:'description'},
      {selector:action+','+action+' '+caption,expected:'Go to Commissions',messageId:'commission.restricted.go',layout:'action'},
      {selector:action+','+action+' '+caption,expected:'Close',messageId:'commission.restricted.close',layout:'action'},
      {selector:action,attributes:['aria-label','title'],expected:'Close',messageId:'commission.restricted.close',layout:'action'},
    ],
  },
];
