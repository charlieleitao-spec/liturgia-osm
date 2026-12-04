import fs from 'node:fs';
const root='android/app/src/main';
const target=root+'/java/com/liturgia_osm/app/';
fs.mkdirSync(target,{recursive:true});
for(const name of ['LibraryDownloads','LocalPdfStore','LocalPdfPlugin','LocalPdfActivity','LocalPdfPrintAdapter'])fs.copyFileSync('scripts/android-pdf/'+name+'.java',target+name+'.java');
fs.copyFileSync('scripts/android/MainActivity.java',target+'MainActivity.java');
const manifest=root+'/AndroidManifest.xml';let xml=fs.readFileSync(manifest,'utf8');
if(!xml.includes('android:scheme="liturgia-osm"')){
  const launcher=/(<activity\b[^>]*android:name="\.MainActivity"[^>]*>[\s\S]*?)(<\/activity>)/;
  if(!launcher.test(xml))throw new Error('MainActivity ausente no manifesto');
  xml=xml.replace(launcher,`$1    <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="liturgia-osm" android:host="celebracao" />
            </intent-filter>
        $2`);
}
if(!xml.includes('.LocalPdfActivity'))xml=xml.replace('</application>','<activity android:name=".LocalPdfActivity" android:exported="false" />\n</application>');
fs.writeFileSync(manifest,xml);
fs.appendFileSync('android/app/proguard-rules.pro','\n-keep class com.liturgia_osm.app.LocalPdfActivity { *; }\n-keep class com.liturgia_osm.app.LocalPdfStore { *; }\n-keep class com.liturgia_osm.app.LocalPdfPrintAdapter { *; }\n');
console.log('Leitor PDF Android local: downloads da Biblioteca com SHA-256, sem permissão de armazenamento externo.');
