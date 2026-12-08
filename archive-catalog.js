(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const DEFAULT_SHOWS=[{title:"The Office",description:"Internet Archive series playlist",identifier:"the-office-us_202611",image:""},{title:"Lanterns",description:"Internet Archive series playlist",identifier:"lanterns_202612",image:""}];
  let movies=[],shows=[];
  function escapeHtml(value){return String(value==null?"":value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
  function safeImage(value){try{const parsed=new URL(String(value||""));return ["http:","https:"].includes(parsed.protocol)?parsed.href:"";}catch{return "";}}
  function parseArchiveId(value){
    let input=String(value||"").trim();
    const iframeSrc=input.match(/\bsrc\s*=\s*(["'])(.*?)\1/i);
    if(iframeSrc)input=iframeSrc[2].trim();
    if(/^https?:\/\//i.test(input)){
      try{
        const parsed=new URL(input);
        if(!["archive.org","www.archive.org"].includes(parsed.hostname.toLowerCase()))return "";
        const parts=parsed.pathname.split("/").filter(Boolean);
        if(parts.length>=2&&["details","embed"].includes(parts[0].toLowerCase()))return decodeURIComponent(parts[1]);
        return "";
      }catch{return "";}
    }
    return /^[A-Za-z0-9._-]+$/.test(input)?input:"";
  }
  function loadCollection(key,fallback){
    try{const value=localStorage.getItem(key);const parsed=value?JSON.parse(value):fallback;return Array.isArray(parsed)?parsed:fallback;}
    catch{return fallback;}
  }
  function saveCollection(){
    localStorage.setItem("nexus.movies",JSON.stringify(movies));
    localStorage.setItem("nexus.shows",JSON.stringify(shows));
  }
  function cardMarkup(item,index,type){
    const image=safeImage(item.image);
    const artwork=image?' style="background-image:linear-gradient(#08081222,#08081299),url(\''+escapeHtml(image)+'\');background-size:cover;background-position:center"':"";
    const label=type==="movies"?"MOVIE":"SERIES";
    return '<article class="show-card"><div class="show-art"'+artwork+'><span>▶</span><small>INTERNET ARCHIVE</small></div><div class="game-info"><h3>'+escapeHtml(item.title)+'</h3><p>'+escapeHtml(item.description||(type==="movies"?"Watch this film using the Internet Archive player.":"Watch this series using the Internet Archive player."))+'</p><div class="archive-card-actions"><span class="tag">'+label+'</span><button class="text-button" data-send-player-type="'+type+'" data-send-player-index="'+index+'">Copy to Player</button><button class="text-button" data-archive-type="'+type+'" data-archive-index="'+index+'">Archive player ↗</button></div></div></article>';
  }
  function render(){
    const showCards=shows.map((item,index)=>cardMarkup(item,index,"shows")).join("");
    const movieCards=movies.map((item,index)=>cardMarkup(item,index,"movies")).join("");
    $("featuredShows").innerHTML=showCards;
    $("allShows").innerHTML=showCards;
    $("featuredMovies").innerHTML=movieCards;
    $("allMovies").innerHTML=movieCards;
    $("showsEmpty").classList.toggle("hidden",shows.length>0);
    $("moviesEmpty").classList.toggle("hidden",movies.length>0);
    document.querySelectorAll("[data-archive-type]").forEach(button=>button.addEventListener("click",()=>open(button.dataset.archiveType,Number(button.dataset.archiveIndex))));
    document.querySelectorAll("[data-send-player-type]").forEach(button=>button.addEventListener("click",()=>sendToPlayer(button.dataset.sendPlayerType,Number(button.dataset.sendPlayerIndex))));
  }
  function open(type,index){
    const list=type==="movies"?movies:shows;
    const item=list[index];
    if(!item)return;
    if(typeof window.setView==="function")window.setView(type);
    const prefix=type==="movies"?"movie":"show";
    $(prefix+"PlayerTitle").textContent=item.title;
    $(prefix+"PlayerDescription").textContent=item.description||"Playing from Internet Archive";
    const archivePage="https://archive.org/details/"+encodeURIComponent(item.identifier);
    $(prefix+"Player").src="https://archive.org/embed/"+encodeURIComponent(item.identifier);
    const externalLink=$(type==="movies"?"openMovieArchive":"openShowArchive");
    if(externalLink)externalLink.href=archivePage;
    $(prefix+"PlayerSection").classList.remove("hidden");
    $(prefix+"PlayerSection").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function sendToPlayer(type,index){
    const list=type==="movies"?movies:shows;
    const item=list[index];
    if(!item)return;
    const link="https://archive.org/embed/"+encodeURIComponent(item.identifier);
    const input=$("currentArchiveLink");
    if(input)input.value=link;
    if(typeof window.setView==="function")window.setView("player");
    const status=$("playerLinkStatus");
    try{
      await navigator.clipboard.writeText(link);
      if(status)status.textContent="Link copied. Paste it into the player below.";
    }catch{
      if(input){input.focus();input.select();}
      if(status)status.textContent="Automatic copy was blocked. Copy the selected link above, then paste it into the player.";
    }
  }
  function closePlayer(type){
    const prefix=type==="movies"?"movie":"show";
    $(prefix+"Player").src="about:blank";
    $(prefix+"PlayerSection").classList.add("hidden");
  }
  function addItem(type){
    const prefix=type==="movies"?"movie":"show";
    const title=$(prefix+"Title").value.trim();
    const identifier=parseArchiveId($(prefix+"ArchiveUrl").value);
    if(!title||!identifier){
      window.alert("Enter a title and a valid archive.org item link, embed link, iframe code, or item identifier.");
      return;
    }
    const list=type==="movies"?movies:shows;
    if(list.some(item=>item.identifier===identifier)){
      window.alert("That Internet Archive item is already in this section.");
      return;
    }
    list.push({title:title,identifier:identifier,description:$(prefix+"Description").value.trim(),image:$(prefix+"Image").value.trim()});
    saveCollection();
    render();
    [prefix+"Title",prefix+"ArchiveUrl",prefix+"Description",prefix+"Image"].forEach(id=>$(id).value="");
    $(prefix+"Modal").classList.add("hidden");
  }
  $("addMovie").addEventListener("click",()=> $("movieModal").classList.remove("hidden"));
  $("addShow").addEventListener("click",()=> $("showModal").classList.remove("hidden"));
  $("saveMovie").addEventListener("click",()=>addItem("movies"));
  $("saveShow").addEventListener("click",()=>addItem("shows"));
  $("closeMoviePlayer").addEventListener("click",()=>closePlayer("movies"));
  $("closeShowPlayer").addEventListener("click",()=>closePlayer("shows"));
  movies=loadCollection("nexus.movies",[]);
  shows=loadCollection("nexus.shows",[]);
  const savedIds=new Set(shows.map(item=>item.identifier));
  DEFAULT_SHOWS.forEach(item=>{if(!savedIds.has(item.identifier))shows.push(item);});
  render();
  window.NEXUS_ARCHIVE={
    open:open,
    sendToPlayer:sendToPlayer,
    searchItems:function(){
      return [
        ...movies.map((item,index)=>({title:item.title,kind:"Movie",type:"movies",index:index})),
        ...shows.map((item,index)=>({title:item.title,kind:"Show",type:"shows",index:index}))
      ];
    }
  };
})();