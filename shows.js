(function(){
  "use strict";
  const DEFAULT_SHOWS=[{title:"The Office",description:"Independent series collection · Internet Archive playlist player",identifier:"the-office-us_202611",image:""}];
  let shows=[];
  const byId=id=>document.getElementById(id);
  function escapeHtml(value){return String(value==null?"":value).replace(/[&<>\"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;","'":"&#39;"}[ch]));}
  function httpUrl(value){try{const parsed=new URL(String(value||""));return ["http:","https:"].includes(parsed.protocol)?parsed.href:"";}catch{return "";}}
  function parseArchiveId(value){
    const input=String(value||"").trim();
    if(/^https?:\/\//i.test(input)){
      try{const parsed=new URL(input);if(!["archive.org","www.archive.org"].includes(parsed.hostname.toLowerCase()))return "";const parts=parsed.pathname.split("/").filter(Boolean);if(parts.length>=2&&(parts[0]==="details"||parts[0]==="embed"))return decodeURIComponent(parts[1]);return "";}catch{return "";}
    }
    return /^[A-Za-z0-9._-]+$/.test(input)?input:"";
  }
  function renderShows(){
    const html=shows.map((show,index)=>{
      const image=httpUrl(show.image);
      const art=image?' style="background-image:linear-gradient(#08081222,#08081299),url(&quot;'+escapeHtml(image)+'&quot;);background-size:cover;background-position:center"':'';
      return '<article class="show-card"><div class="show-art"'+art+'><span>▶</span><small>INTERNET ARCHIVE</small></div><div class="game-info"><h3>'+escapeHtml(show.title)+'</h3><p>'+escapeHtml(show.description||"Watch this series using the Internet Archive player.")+'</p><div class="card-meta"><span class="tag">SERIES</span><button class="text-button" data-show-index="'+index+'">Watch now →</button></div></div></article>';
    }).join("");
    byId("featuredShows").innerHTML=html;
    byId("allShows").innerHTML=html;
    byId("showsEmpty").classList.toggle("hidden",shows.length>0);
    document.querySelectorAll("[data-show-index]").forEach(button=>button.addEventListener("click",()=>openShow(Number(button.dataset.showIndex))));
  }
  function openShow(index){
    const show=shows[index];if(!show)return;
    if(typeof window.setView==="function")window.setView("shows");
    byId("showPlayerTitle").textContent=show.title;
    byId("showPlayerDescription").textContent=show.description||"Playing from Internet Archive";
    byId("showPlayer").src="https://archive.org/embed/"+encodeURIComponent(show.identifier);
    byId("showPlayerSection").classList.remove("hidden");
    byId("showPlayerSection").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function loadShows(){
    try{const saved=localStorage.getItem("nexus.shows");shows=saved?JSON.parse(saved):DEFAULT_SHOWS;if(!Array.isArray(shows))shows=DEFAULT_SHOWS;}catch{shows=DEFAULT_SHOWS;}
    renderShows();
  }
  function saveShows(){localStorage.setItem("nexus.shows",JSON.stringify(shows));}
  byId("addShow").addEventListener("click",()=>byId("showModal").classList.remove("hidden"));
  byId("closeShowPlayer").addEventListener("click",()=>{byId("showPlayer").src="about:blank";byId("showPlayerSection").classList.add("hidden");});
  byId("saveShow").addEventListener("click",()=>{
    const title=byId("showTitle").value.trim();
    const identifier=parseArchiveId(byId("showArchiveUrl").value);
    if(!title||!identifier){if(typeof window.alert==="function")window.alert("Enter a title and a valid archive.org /details/ or /embed/ link (or item ID).");return;}
    if(shows.some(show=>show.identifier===identifier)){if(typeof window.alert==="function")window.alert("That Archive item is already in your shows.");return;}
    shows.push({title:title,identifier:identifier,description:byId("showDescription").value.trim(),image:byId("showImage").value.trim()});
    saveShows();renderShows();
    ["showTitle","showArchiveUrl","showDescription","showImage"].forEach(id=>byId(id).value="");
    document.querySelectorAll(".modal-backdrop").forEach(modal=>modal.classList.add("hidden"));
  });
  loadShows();
})();