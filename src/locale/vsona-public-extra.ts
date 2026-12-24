import type {Adapter,Slot} from './adapters';

const fixed=(selector:string,messageId:string,expected:string,layout:Slot['layout']='plain'):Slot=>({selector,messageId,expected,layout});
const auth='[class*="AuthModal__Container"] [class*="SignInScreen__Container"]';
export const vsonaPublicExtraAdapters:Adapter[]=[
 {id:'vsona-discovery-navbar',roots:'[class*="CharacterDiscoveryNavbar__Header"],header.characterProfileNavbar',source:'Dev.34 screenshot 01: dedicated character navbar, sign-up inside div.hideOnMobile.',slots:[
  fixed('a.forArtistsButton .text','home.nav.artist',"I'm an artist+",'action'),
  fixed('.hideOnMobile button .text','home.nav.signup','Sign up','action'),
 ]},
 {id:'vsona-adoption-toolbar',roots:'[class*="AdoptMeHeaderSection__Container"],[class*="AdoptMeSection__FooterContainer"]',source:'Dev.34 screenshot 04: adoption uses its own toolbar, outside CharacterDiscoveryTagSelector.',slots:[
  fixed('[class*="AdoptMeHeaderSection__DesktopFilterOuterContainer"] button .text','vsona.searchTag','Search tag','action'),
  {...fixed('[class*="ExpandableSearchBar__StyledInputField"] input.formField','vsona.searchTag','Search tag','field'),attributes:['placeholder']},
  fixed(':scope > a button .text','vsona.adoption.artist','Become a VGen Artist+','action'),
 ]},
 {id:'vsona-discovery-card-badge',roots:'[class*="CharacterAssetCard__Sidebar"]',source:'Dev.34 screenshot 05: native ownership role beside character credits; author names remain in their native slots.',slots:[
  fixed(':scope > p:first-child','vsona.ownerCreator','Owner & Creator'),
 ]},
 {id:'vsona-character-visibility-warning',roots:'[class*="MatureContentWarning__MatureContentOuterContainer"]:has(.matureCharacterListing)',source:'Dev.34 screenshots 05/06: visibility warning within actual character thumbnails; no visibility action touched.',slots:[
  fixed('[class*="MatureContentWarning__MatureContentHeading"]','settings.content.mature','Mature content','heading'),
  fixed('.actionButton button .text','vsona.warning.confirm',"Show me, I'm 18+",'action'),
  {selector:'[class*="MatureContentWarning__MatureContentDescription"]',state:'vsona-warning-categories',layout:'description'},
 ]},
 {id:'vsona-login',roots:'body:has([class*="vsona__Container"], [class*="CharacterProfileScreen__Container"]) '+auth,source:'Dev.34 screenshot 06: the signed-out Following tab opens native AuthModal; display strings only.',slots:[
  fixed('h2.forEmailSignIn','vsona.auth.welcome','Welcome back','heading'),
  {...fixed('input.formField','vsona.auth.username','Username or email','field'),attributes:['placeholder']},
  {...fixed('input.formField','settings.auth.password','Password','field'),attributes:['placeholder']},
  fixed('form :is(button,a),form button .text','vsona.auth.forgot','Forgot password?','action'),
  fixed('button.loginButton .text','vsona.auth.login','Log in','action'),
  fixed('.orContainer span','vsona.auth.or','Or'),
  fixed('.switchIntent p > span:not(.switchIntentAction)','vsona.auth.needAccount',"Don't have an account yet?"),
  fixed('.switchIntentAction','home.nav.signup','Sign up','action'),
 ]},
];
export const vsonaWarningCategoryIds:Readonly<Record<string,string>>={
 'sexually suggestive content':'vsona.warning.suggestive',
 'sexual nudity':'vsona.warning.sexual',
 'gore / heavy violence':'vsona.warning.violence',
 'revealing clothes':'vsona.warning.revealing',
 'artistic nudity':'vsona.warning.artistic',
 'blood':'vsona.warning.blood',
};
