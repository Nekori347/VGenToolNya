import type {TrustedWorkWrite,NativeWorkResult} from './trusted-native-work';
import type {applyNativeProfileOpen} from './trusted-native-profile-runner';

// In the installed MV3 build Vite replaces this module with static imports of
// closed functions, including their helpers. Source-only tests cannot inject.
export const trustedNativeWork=async (_:TrustedWorkWrite):Promise<NativeWorkResult>=>{throw Error('Build required')};
export const trustedNativeProfile:typeof applyNativeProfileOpen=async ()=>{throw Error('Build required')};
