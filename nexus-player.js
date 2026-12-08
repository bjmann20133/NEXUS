(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const SAMPLES=[
    {id:"his_girl_friday",label:"His Girl Friday"},
    {id:"gd1977-05-08.shure57.stevenson.29303.flac16",label:"Grateful Dead · Cornell '77"},
    {id:"OTRR_Dimension_X_Singles",label:"Dimension X radio"}
  ];
  let currentId="";
  let requestToken=0;
  let currentMeta=null;

  function parseId(value){
    let input=String(value||"").trim();
    const iframe=input.match(/\\bsrc\\s*=\\s*(["'])(.*?)\\1/i);
    if(iframe)input=iframe[2].trim();
    const match=input.match(/(?:https?:\\/\\/)?(?:www\\.)?archive\\.org\\/(?:details|embed|download)\\/([^/?#\\s]+)/i);
    if(match&&match[1]){try{input=decodeURIComponent(match[1]);}catch{return "";}}
    else input=input.replace(/^\\/+|\\/+$/g,"");
    return /^[A-Za-z0-9._-]+$/.test(input)?input:"";
  }
  function cleanText(value,maxLength){
    const source=Array.isArray(value)?value.map(v=>String(v)).join(", "):String(value==null?"":value);
    const div=document.createElement("div");
    div.innerHTML=source;
    return (div.textContent||div.innerText||"").replace(/\\s+/g," ").trim().slice(0,maxLength||500);
  }
  function mediaType(){
    const type=String(currentMeta&&currentMeta.mediatype||"").toLowerCase();
    return type==="audio"||type==="etree";
  }
  function renderPlayer(){
    if(!currentId)return;
    const playlist=$("nexusArchivePlaylist").checked;
    const autoplay=$("nexusArchiveAutoplay").checked;
    const params=[];
    if(playlist)params.push("playlist=1");
    if(autoplay)params.push("autoplay=1");
    const src="https://archive.org/embed/"+encodeURIComponent(currentId)+(params.length?"?"+params.join("&"):"");
    const height=mediaType()?(playlist?360:80):480;
    $("nexusArchiveFrame").src=src;
    $("nexusArchiveFrame").style.minHeight=height+"px";
    $("nexusArchiveFrame").parentElement.style.minHeight=height+"px";
    $("nexusEmbedCode").value='<iframe src="'+src+'" width="640" height="'+height+'" frameborder="0" allow="autoplay; fullscreen" allowfullscreen></iframe>';
  }
  async function loadArchive(value,fallbackTitle,fallbackDescription){
    const id=parseId(value);
    if(!id){$("nexusPlayerStatus").textContent="Enter a valid Internet Archive URL or item identifier.";return false;}
    currentId=id;
    currentMeta=null;
    const token=++requestToken;
    $("nexusArchiveInput").value=id;
    $("nexusArchiveTitle").textContent=fallbackTitle||id;
    $("nexusArchiveCreator").textContent="";
    $("nexusArchiveTags").textContent="INTERNET ARCHIVE";
    $("nexusArchiveDescription").textContent=fallbackDescription||"Loading item details…";
    $("nexusArchiveDetails").href="https://archive.org/details/"+encodeURIComponent(id);
    $("nexusPlayerStatus").textContent="Loading "+id+" from Internet Archive…";
    renderPlayer();
    try{
      const response=await fetch("https://archive.org/metadata/"+encodeURIComponent(id));
      if(!response.ok)throw new Error("Archive metadata request failed ("+response.status+").");
      const json=await response.json();
      if(token!==requestToken)return true;
      currentMeta=json&&json.metadata?json.metadata:null;
      if(!currentMeta){
        $("nexusArchiveDescription").textContent="No item metadata was returned. The embedded player may still be able to play this item.";
        $("nexusPlayerStatus").textContent="Item loaded. Metadata was not available.";
      }else{
        const title=cleanText(currentMeta.title,220);
        const creator=cleanText(currentMeta.creator,180);
        const date=cleanText(currentMeta.date,40);
        const type=cleanText(currentMeta.mediatype,40);
        const description=cleanText(currentMeta.description,280);
        $("nexusArchiveTitle").textContent=title||fallbackTitle||id;
        $("nexusArchiveCreator").textContent=creator;
        $("nexusArchiveTags").textContent=[type,date.slice(0,10)].filter(Boolean).join(" · ").toUpperCase()||"INTERNET ARCHIVE";
        $("nexusArchiveDescription").textContent=description||fallbackDescription||"No description is available for this item.";
        $("nexusPlayerStatus").textContent="Ready · "+($("nexusArchiveTitle").textContent);
        renderPlayer();
      }
    }catch(error){
      if(token!==requestToken)return true;
      $("nexusArchiveDescription").textContent=fallbackDescription||"Item details could not be loaded. The embedded player may still be able to play this item.";
      $("nexusPlayerStatus").textContent="Player loaded; item details unavailable. "+error.message;
    }
    return true;
  }

  $("nexusArchiveForm").addEventListener("submit",event=>{
    event.preventDefault();
    loadArchive($("nexusArchiveInput").value);
  });
  document.querySelectorAll("[data-archive-sample]").forEach(button=>button.addEventListener("click",()=>loadArchive(button.dataset.archiveSample)));
  $("nexusArchivePlaylist").addEventListener("change",renderPlayer);
  $("nexusArchiveAutoplay").addEventListener("change",renderPlayer);
  $("copyNexusEmbedCode").addEventListener("click",async()=>{
    const field=$("nexusEmbedCode");
    try{
      await navigator.clipboard.writeText(field.value);
      $("nexusPlayerStatus").textContent="Embed code copied.";
    }catch{
      field.focus();field.select();
      $("nexusPlayerStatus").textContent="Select the embed code above and copy it.";
    }
  });

  window.NEXUS_PLAYER={loadArchive:loadArchive,parseId:parseId};
  loadArchive(SAMPLES[0].id,SAMPLES[0].label);
})();