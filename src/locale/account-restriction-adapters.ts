import type {Adapter} from './adapters';

const title='Your account has been restricted';
const caption=':is(h1,h2,h3,h4,p,div,span,strong,[role="heading"])';
const action=':is(button,a,[role="button"])';

export const accountRestrictionAdapters:Adapter[]=[
  {
    id:'native-error-snackbar',
    roots:'.notistack-MuiContent-error[role="alert"] > [id="notistack-snackbar"]',
    source:'Native Notistack service status restriction only; ignore arbitrary server text.',
    slots:[{selector:':scope',expected:'Cannot open/waitlist services when restricted.',messageId:'commission.restricted.serviceStatus',layout:'action'}],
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
