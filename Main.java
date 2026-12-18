package fit.forge.logbook;
import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import org.json.JSONObject;

public class Main extends Activity {
 WebView web;
 String pending;
 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  setContentView(web);
  web.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;
  });
  web.setBackgroundColor(0xff101213);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setBlockNetworkLoads(true);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  web.addJavascriptInterface(new Files(),"Device");
  web.loadUrl("file:///android_asset/index.html");
 }
 public class Files {
  @JavascriptInterface public void save(String data,boolean csv){
   runOnUiThread(()->{
    pending=data;
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
      .setType(csv?"text/csv":"application/json").putExtra(Intent.EXTRA_TITLE,csv?"Forge.csv":"Forge-backup.json"),1);
   });
  }
  @JavascriptInterface public void open(){
   runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),2));
  }
 }
 protected void onActivityResult(int request,int result,Intent data){
  super.onActivityResult(request,result,data);
  if(result!=RESULT_OK||data==null)return;
  try{
   if(request==1){
    try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
     out.write(pending.getBytes("UTF-8"));
    }
    Toast.makeText(this,"Saved",Toast.LENGTH_SHORT).show();
   }else{
    try(InputStream in=getContentResolver().openInputStream(data.getData())){
     ByteArrayOutputStream buf=new ByteArrayOutputStream();
     byte[] block=new byte[8192];int n;
     while((n=in.read(block))!=-1){
      if(buf.size()+n>5000000)throw new IOException();
      buf.write(block,0,n);
     }
     web.evaluateJavascript("restore("+JSONObject.quote(buf.toString("UTF-8"))+")",null);
    }
   }
  }catch(Exception e){Toast.makeText(this,"File operation failed. Restore limit is 5 MB.",Toast.LENGTH_LONG).show();}
 }
}
