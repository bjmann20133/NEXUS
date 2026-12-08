(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const state={games:[],downloads:[]};
  const demoGames=[
    {title:"Into the Unknown",description:"Explore strange worlds and uncover what lies beyond.",type:"browser",image:"",url:"",symbol:"✧"},
    {title:"Neon Drift",description:"A high-speed arcade racer built for quick sessions.",type:"browser",image:"",url:"",symbol:"◈"},
    {title:"Shadow Protocol",description:"A tactical stealth adventure in a world of secrets.",type:"windows",image:"",url:"",symbol:"⌁"},
    {title:"Wild Frontier",description:"Build, explore, and survive beyond the frontier.",type:"windows",image:"",url:"",symbol:"✺"}
  ];
  function escapeHtml(value){return String(value==null?"":value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
  function safeUrl(value){try{const parsed=new URL(String(value||""));return ["http:","https:"].includes(parsed.protocol)?parsed.href:"";}catch{return "";}}
  function toast(message){const el=$("toast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600);}
  function closeModals(){document.querySelectorAll(".modal-backdrop").forEach(modal=>modal.classList.add("hidden"));}
  function showModal(id){$(id).classList.remove("hidden");}
  function persist(){localStorage.setItem("nexus.games",JSON.stringify(state.games));localStorage.setItem("nexus.downloads",JSON.stringify(state.downloads));}
  function renderGames(){
    const cards=state.games.map((game,index)=>{
      const image=safeUrl(game.image);
      const art=image?' style="background-image:linear-gradient(#08081255,#08081288),url(\''+escapeHtml(image)+'\');background-size:cover;background-position:center"':"";
      return '<article class="game-card"><div class="game-art"'+art+'><span>'+escapeHtml(game.symbol||"✧")+'</span></div><div class="game-info"><h3>'+escapeHtml(game.title)+'</h3><p>'+escapeHtml(game.description||"Added to your NEXUS catalog.")+'</p><div class="card-meta"><span class="tag">'+(game.type==="browser"?"BROWSER GAME":"WINDOWS GAME")+'</span><button class="text-button" data-game-index="'+index+'">Details →</button></div></div></article>';
    }).join("");
    $("featuredGames").innerHTML=cards;$("allGames").innerHTML=cards;
    $("gameCount").textContent=state.games.length+" titles in catalog";
    document.querySelectorAll("[data-game-index]").forEach(button=>button.addEventListener("click",()=>{
      const game=state.games[Number(button.dataset.gameIndex)];
      if(game&&safeUrl(game.url))window.open(safeUrl(game.url),"_blank","noopener");
      else toast(game&&game.type==="browser"?"Add a hosted HTML5 game URL to launch it.":"Add an authorized download URL to this game.");
    }));
  }
  function renderDownloads(){
    const target=$("downloadList");
    if(!state.downloads.length){target.innerHTML='<div class="media-empty"><div class="empty-symbol">⇩</div><div><h3>No downloads added yet</h3><p>Add links to installers and archives you own or are authorized to access.</p></div></div>';return;}
    target.innerHTML=state.downloads.map(item=>{
      const url=safeUrl(item.url);
      return '<div class="download-row"><span class="file-badge">'+escapeHtml(item.type)+'</span><div><strong>'+escapeHtml(item.title)+'</strong><small>'+escapeHtml(item.notes||"Personal download link")+'</small></div>'+(url?'<a href="'+escapeHtml(url)+'" target="_blank" rel="noopener">Download ↗</a>':'<span class="optional">No valid link</span>')+'</div>';
    }).join("");
  }
  function setView(view){
    document.querySelectorAll(".nav-link").forEach(button=>button.classList.toggle("active",button.dataset.view===view));
    $("homePage").classList.toggle("hidden",view!=="home");
    ["viewGames","viewMovies","viewShows","viewPlayer","viewDownloads"].forEach(id=>$(id).classList.add("hidden"));
    if(view==="games")$("viewGames").classList.remove("hidden");
    if(view==="movies")$("viewMovies").classList.remove("hidden");
    if(view==="shows")$("viewShows").classList.remove("hidden");
    if(view==="player")$("viewPlayer").classList.remove("hidden");
    if(view==="downloads")$("viewDownloads").classList.remove("hidden");
    if(view!=="home")document.querySelector("main").scrollIntoView({behavior:"smooth",block:"start"});
  }
  window.setView=setView;
  function load(){
    try{
      state.games=JSON.parse(localStorage.getItem("nexus.games")||"null")||demoGames;
      state.downloads=JSON.parse(localStorage.getItem("nexus.downloads")||"[]");
    }catch{state.games=demoGames;state.downloads=[];}
    renderGames();renderDownloads();
  }
  document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>setView(button.dataset.view)));
  document.querySelectorAll("[data-close]").forEach(button=>button.addEventListener("click",closeModals));
  document.querySelectorAll(".modal-backdrop").forEach(modal=>modal.addEventListener("click",event=>{if(event.target===modal)closeModals();}));
  $("addGame").addEventListener("click",()=>showModal("gameModal"));
  $("addDownload").addEventListener("click",()=>showModal("downloadModal"));
  $("addDownload2").addEventListener("click",()=>showModal("downloadModal"));
  $("saveGame").addEventListener("click",()=>{
    const title=$("gameTitle").value.trim();
    if(!title){toast("Enter a game title.");return;}
    state.games.push({title,description:$("gameDesc").value.trim(),image:$("gameImage").value.trim(),type:$("gameType").value,url:$("gameUrl").value.trim(),symbol:"✧"});
    persist();renderGames();closeModals();
    ["gameTitle","gameDesc","gameImage","gameUrl"].forEach(id=>$(id).value="");
    toast("Game added in this browser.");
  });
  $("saveDownload").addEventListener("click",()=>{
    const title=$("downloadTitle").value.trim(),url=safeUrl($("downloadUrl").value);
    if(!title||!url){toast("Enter a title and valid download URL.");return;}
    state.downloads.push({title,type:$("downloadType").value,url,notes:$("downloadNotes").value.trim()});
    persist();renderDownloads();closeModals();
    ["downloadTitle","downloadUrl","downloadNotes"].forEach(id=>$(id).value="");
    toast("Download saved in this browser.");
  });
  $("searchToggle").addEventListener("click",()=>{$("searchPanel").classList.remove("hidden");$("searchInput").focus();});
  $("searchClose").addEventListener("click",()=>$("searchPanel").classList.add("hidden"));
  $("searchInput").addEventListener("input",()=>{
    const query=$("searchInput").value.trim().toLowerCase();
    const items=[
      ...state.games.map((item,index)=>({title:item.title,kind:"Game",type:"games",index})),
      ...state.downloads.map((item,index)=>({title:item.title,kind:"Download",type:"downloads",index})),
      ...(window.NEXUS_ARCHIVE?window.NEXUS_ARCHIVE.searchItems():[])
    ].filter(item=>item.title.toLowerCase().includes(query));
    $("searchResults").innerHTML=query?(items.map(item=>'<button class="search-result" data-search-type="'+escapeHtml(item.type)+'" data-search-index="'+item.index+'">'+escapeHtml(item.title)+' <span class="optional">· '+escapeHtml(item.kind)+'</span></button>').join("")||'<div class="search-result">No matches found.</div>'):"";
  });
  $("copyCurrentArchiveLink").addEventListener("click",async()=>{
    const input=$("currentArchiveLink");
    if(!input.value){toast("Choose a movie or show first.");return;}
    try{await navigator.clipboard.writeText(input.value);$("playerLinkStatus").textContent="Link copied. Paste it into the embedded player below.";toast("Embed link copied.");}
    catch{input.focus();input.select();$("playerLinkStatus").textContent="Automatic copy was blocked. Copy the selected link above, then paste it into the player.";toast("Link selected. Copy it, then paste it into the player.");}
  });
  $("searchResults").addEventListener("click",event=>{
    const button=event.target.closest("[data-search-type]");
    if(!button)return;
    const type=button.dataset.searchType,index=Number(button.dataset.searchIndex);
    if(type==="movies"||type==="shows"){
      if(window.NEXUS_ARCHIVE)window.NEXUS_ARCHIVE.sendToPlayer(type,index);
    }else if(type==="games"){setView("games");}
    else if(type==="downloads"){setView("downloads");}
    $("searchPanel").classList.add("hidden");
  });
  load();
})();