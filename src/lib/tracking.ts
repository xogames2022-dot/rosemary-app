/**
 * Die Shop-Kasse lädt Meta Pixel und Google Ads. In der App ist das immer gesperrt,
 * deshalb braucht iOS auch keine Tracking-Abfrage.
 */

// Cookie, mit dem das Facebook-Plugin des Shops alle Pixel- und Server-Meldungen zurückhält.
const HELD = 'wc_facebook_signals_state';

// Der Cookie-Banner des Shops (Complianz) gilt in der App als mit „Ablehnen“ beantwortet.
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

/** Läuft vor den Shop-Skripten. fbq und gtag sind danach fest belegt, Skripte der Werbedienste werden entfernt. */
export const BLOCK_TRACKING = `(function(){
  var c='; path=/; max-age=31536000; secure; samesite=lax';
  document.cookie='${HELD}=held'+c;
  var d=${JSON.stringify(DENIED)}; for(var k in d)document.cookie=k+'='+d[k]+c;
  var off=function(){}; off.queue=[];
  ['fbq','_fbq','gtag'].forEach(function(n){try{Object.defineProperty(window,n,{value:off,writable:false,configurable:false})}catch(e){}});
  var ad=/^https?:\\/\\/([^/]+\\.)?(facebook\\.(net|com)|googletagmanager\\.com|googleadservices\\.com|doubleclick\\.net|google-analytics\\.com)\\//;
  var bad=function(n){return n&&(n.tagName==='SCRIPT'||n.tagName==='IMG'||n.tagName==='IFRAME')&&ad.test(n.src)};
  ['appendChild','insertBefore'].forEach(function(m){var f=Node.prototype[m]; Node.prototype[m]=function(n){return bad(n)?n:f.apply(this,arguments)}});
  new MutationObserver(function(l){l.forEach(function(r){r.addedNodes.forEach(function(n){if(bad(n)){n.type='text/plain';n.remove()}})})}).observe(document,{childList:true,subtree:true});
  try{Object.defineProperty(window,'clientParamBuilder',{value:{processAndCollectAllParams:off},writable:false,configurable:false})}catch(e){}
  var css=function(){var s=document.createElement('style'); s.textContent=${JSON.stringify(HIDE_BANNER)}; (document.head||document.documentElement).appendChild(s)};
  // Ganz am Anfang gibt es das <html>-Element evtl. noch nicht
  if(document.documentElement)css(); else document.addEventListener('DOMContentLoaded',css);
})();true;`;

/**
 * Startseite der Kasse ohne Tracking: setzt zuerst das Cookie und öffnet dann die Kasse,
 * damit schon die erste Anfrage an den Shop nichts an Facebook meldet.
 */
export const noTrackingStart = (uri: string, shopUrl: string) => ({
  html: `<script>${BLOCK_TRACKING}location.replace(${JSON.stringify(uri)})</script>`,
  baseUrl: `${shopUrl}/`,
});
