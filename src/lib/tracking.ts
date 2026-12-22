import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import { Platform } from 'react-native';

/**
 * Die Shop-Kasse lädt Meta Pixel und Google Ads. Apple erlaubt das in der App nur mit Zustimmung
 * (App Tracking Transparency). iOS fragt einmal und merkt sich die Antwort.
 * Auf Android gibt es diese Abfrage nicht, dort gilt der Cookie-Banner des Shops.
 */
export async function askTrackingAllowed(): Promise<boolean> {
  if (Platform.OS !== 'ios') return true;
  try {
    return (await requestTrackingPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

// Cookie, mit dem das Facebook-Plugin des Shops alle Pixel- und Server-Meldungen zurückhält.
const HELD = 'wc_facebook_signals_state';
const MARK = 'rosemary_app_no_tracking';

// Wer in der iOS-Abfrage ablehnt, darf laut Apple (5.1.2) nicht noch einmal gefragt werden.
// Darum gilt der Cookie-Banner des Shops (Complianz) dann als mit „Ablehnen“ beantwortet.
// policy_id liegt absichtlich über der des Shops, sonst fragt der Banner nach einer Änderung dort wieder.
const DENIED: Record<string, string> = {
  cmplz_functional: 'allow',
  cmplz_preferences: 'deny',
  cmplz_statistics: 'deny',
  cmplz_marketing: 'deny',
  'cmplz_banner-status': 'dismissed',
  cmplz_policy_id: '99999',
};
const HIDE_BANNER = '#cmplz-cookiebanner-container,.cmplz-cookiebanner,#cmplz-manage-consent{display:none!important}';

/** Läuft vor den Shop-Skripten. fbq und gtag sind danach fest belegt, der Shop kann sie nicht mehr laden. */
export const BLOCK_TRACKING = `(function(){
  var c='; path=/; max-age=31536000; secure; samesite=lax';
  document.cookie='${HELD}=held'+c; document.cookie='${MARK}=1'+c;
  var d=${JSON.stringify(DENIED)}; for(var k in d)document.cookie=k+'='+d[k]+c;
  var s=document.createElement('style'); s.textContent=${JSON.stringify(HIDE_BANNER)}; (document.head||document.documentElement).appendChild(s);
  var off=function(){}; off.queue=[];
  ['fbq','_fbq','gtag'].forEach(function(n){try{Object.defineProperty(window,n,{value:off,writable:false,configurable:false})}catch(e){}});
  try{Object.defineProperty(window,'clientParamBuilder',{value:{processAndCollectAllParams:off},writable:false,configurable:false})}catch(e){}
})();true;`;

/**
 * Startseite der Kasse ohne Tracking: setzt zuerst das Cookie und öffnet dann die Kasse,
 * damit schon die erste Anfrage an den Shop nichts an Facebook meldet.
 */
export const noTrackingStart = (uri: string, shopUrl: string) => ({
  html: `<script>${BLOCK_TRACKING}location.replace(${JSON.stringify(uri)})</script>`,
  baseUrl: `${shopUrl}/`,
});

/** Hebt eine frühere Sperre auf, wenn Tracking später in den iOS-Einstellungen erlaubt wurde. */
export const UNBLOCK_TRACKING = `(function(){
  if(document.cookie.indexOf('${MARK}=1')<0)return;
  ${JSON.stringify([HELD, MARK, ...Object.keys(DENIED)])}.forEach(function(n){document.cookie=n+'=; path=/; max-age=0'});
})();true;`;
