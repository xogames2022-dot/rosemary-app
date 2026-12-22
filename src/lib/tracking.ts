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

/** Läuft vor den Shop-Skripten. fbq und gtag sind danach fest belegt, der Shop kann sie nicht mehr laden. */
export const BLOCK_TRACKING = `(function(){
  var c='; path=/; max-age=31536000; secure; samesite=lax';
  document.cookie='${HELD}=held'+c; document.cookie='${MARK}=1'+c;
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
  ['${HELD}','${MARK}'].forEach(function(n){document.cookie=n+'=; path=/; max-age=0'});
})();true;`;
