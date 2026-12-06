const $ = (id) => document.getElementById(id);
const state = { games: [], downloads: [], media: [], settings: {} };
const demoGames = [
  {title:"Into the Unknown",description:"Explore strange worlds and uncover what lies beyond.",type:"browser",image:"",url:"",symbol:"✧",featured:true},
  {title:"Neon Drift",description:"A high-speed arcade racer built for quick sessions.",type:"browser",image:"",url:"",symbol:"◈",featured:true},
  {title:"Shadow Protocol",description:"A tactical stealth adventure in a world of secrets.",type:"windows",image:"",url:"",symbol:"⌁",featured:true},
  {title:"Wild Frontier",description:"Build, explore, and survive beyond the frontier.",type:"windows",image:"",url:"",symbol:"✺",featured:true}
];
function load(){
  try{state.games=JSON.parse(localStorage.getItem("nexus.games")||"null")||demoGames;state.downloads=JSON.parse(localStorage.getItem("nexus.downloads")||"[]");state.settings=JSON.parse(localStorage.getItem("nexus.settings")||"{}");}catch{state.games=demoGames;state.downloads=[];state.settings={};}
  $("gameCount").textContent=state.games.length+" titles in catalog";
  $("serverUrl").value=state.settings.url||"";$("apiKey").value=state.settings.key||"";$("userId").value=state.settings.userId||"";
  renderGames();renderDownloads();if(state.settings.url&&state.settings.key)connectJellyfin(false);
}
function persist(){localStorage.setItem("nexus.games",JSON.stringify(state.games));localStorage.setItem("nexus.downloads",JSON.stringify(state.downloads));}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600);}
function safeUrl(value){try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:"";}catch{return "";}}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderGames(){
  const cards=state.games.map((g,i)=>`<article class="game-card"><div class="game-art" ${g.image&&safeUrl(g.image)?`style="background-image:linear-gradient(#08081255,#08081288),url('${escapeHtml(safeUrl(g.image))}');background-size:cover;background-position:center"`:""}><span>${escapeHtml(g.symbol||"✧")}</span></div><div class="game-info"><h3>${escapeHtml(g.title)}</h3><p>${escapeHtml(g.description||"Added to your NEXUS catalog.")}</p><div class="card-meta"><span class="tag">${g.type==="browser"?"BROWSER GAME":"WINDOWS GAME"}</span><button class="text-button" data-game="${i}">Details →</button></div></div></article>`).join("");
  $("featuredGames").innerHTML=cards;$("allGames").innerHTML=cards;
  document.querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>{const g=state.games[Number(b.dataset.game)];if(g.url&&safeUrl(g.url)){if(g.type==="browser")window.open(safeUrl(g.url),"_blank","noopener");else window.open(safeUrl(g.url),"_blank","noopener");}else toast(g.type==="browser"?"Add a hosted HTML5 game URL to launch it.":"Add an authorized download URL to this game.");}));
}
function renderDownloads(){
  const target=$("downloadList");if(!state.downloads.length){target.innerHTML='<div class="media-empty"><div class="empty-symbol">⇩</div><div><h3>No downloads added yet</h3><p>Add links to installers or archives you own or are authorized to access.</p></div></div>';return;}
  target.innerHTML=state.downloads.map(d=>`<div class="download-row"><span class="file-badge">${escapeHtml(d.type)}</span><div><strong>${escapeHtml(d.title)}</strong><small>${escapeHtml(d.notes||"Personal download link")}</small></div>${safeUrl(d.url)?`<a href="${escapeHtml(safeUrl(d.url))}" target="_blank" rel="noopener">Download ↗</a>`:'<span class="optional">No valid link</span>'}</div>`).join("");
}
function showModal(id){$(id).classList.remove("hidden");}
function closeModals(){document.querySelectorAll(".modal-backdrop").forEach(m=>m.classList.add("hidden"));}
function openSettings(){$("settingsModal").classList.remove("hidden");}
async function connectJellyfin(showFeedback=true){
  const url=(state.settings.url||"").replace(/\/+$/,"");const key=state.settings.key||"";
  if(!url||!key){$("serverStatus").textContent="Not connected";if(showFeedback)toast("Enter your Jellyfin URL and API key first.");return;}
  $("serverStatus").textContent="Connecting…";
  try{
    const headers={ "Authorization": `MediaBrowser Token="${key}", Client="NEXUS", Device="Web Browser", DeviceId="nexus-web", Version="0.1.1"` };
    const response=await fetch(url+"/Users",{headers});
    if(!response.ok)throw new Error("Jellyfin returned "+response.status);
    const users=await response.json();const user=state.settings.userId?users.find(u=>u.Id===state.settings.userId):users[0];
    if(!user)throw new Error("User ID not found");
    state.settings.userId=user.Id;localStorage.setItem("nexus.settings",JSON.stringify(state.settings));
    const mediaResponse=await fetch(url+"/Users/"+encodeURIComponent(user.Id)+"/Items?Recursive=true&IncludeItemTypes=Movie,Series&SortBy=SortName&Limit=40",{headers});
    if(!mediaResponse.ok)throw new Error("Could not load media items");
    const data=await mediaResponse.json();state.media=data.Items||[];
    $("serverStatus").textContent="Connected · "+state.media.length+" items";
    renderMedia();if(showFeedback)toast("Jellyfin connected.");
  }catch(err){$("serverStatus").textContent="Connection failed";if(showFeedback)toast("Could not connect: "+err.message+" (check URL, key and CORS).");}
}
function renderMedia(){
  const url=state.settings.url.replace(/\/+$/,"");const key=state.settings.key;
  const html=state.media.map(item=>{const image=item.ImageTags?.Primary?url+"/Items/"+item.Id+"/Images/Primary?maxWidth=500&api_key="+encodeURIComponent(key):"";return `<article class="media-card"><div class="game-art" ${image?`style="background-image:linear-gradient(#08081222,#08081255),url('${escapeHtml(image)}');background-size:cover;background-position:center"`:""}><span>${item.Type==="Series"?"▤":"▶"}</span></div><div class="game-info"><h3>${escapeHtml(item.Name)}</h3><p>${escapeHtml(item.Overview||item.ProductionYear||"From your Jellyfin library")}</p><div class="card-meta"><span class="tag">${item.Type==="Series"?"SERIES":"MOVIE"}</span><button class="text-button" data-play="${escapeHtml(item.Id)}">Open →</button></div></div></article>`;}).join("");
  $("mediaItems").innerHTML=html;$("allMedia").innerHTML=html;$("mediaEmpty").classList.toggle("hidden",state.media.length>0);if($("moviesEmpty"))$("moviesEmpty").classList.toggle("hidden",state.media.length>0);$("mediaItems").classList.toggle("hidden",!state.media.length);$("allMedia").classList.toggle("hidden",!state.media.length);
  document.querySelectorAll("[data-play]").forEach(b=>b.addEventListener("click",()=>{const item=state.media.find(x=>x.Id===b.dataset.play);if(item)window.open(state.settings.url.replace(/\/+$/,"")+"/web/index.html#!/details?id="+encodeURIComponent(item.Id)+"&serverId=", "_blank","noopener");}));
}
function setView(view){
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  ["viewGames","viewShows","viewMovies","viewDownloads"].forEach(id=>$(id).classList.add("hidden"));
  $("continueSection").classList.toggle("hidden",view!=="home");$("showsHomeSection").classList.toggle("hidden",view!=="home");$("downloadsSection").classList.toggle("hidden",view!=="home");
  if(view==="games")$("viewGames").classList.remove("hidden");if(view==="shows")$("viewShows").classList.remove("hidden");if(view==="movies")$("viewMovies").classList.remove("hidden");if(view==="downloads")$("viewDownloads").classList.remove("hidden");
  if(view!=="home")document.querySelector("main").scrollIntoView({behavior:"smooth"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeModals));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModals();}));
$("settingsOpen").addEventListener("click",openSettings);$("connectQuick").addEventListener("click",openSettings);$("connectMedia").addEventListener("click",openSettings);$("connectMedia2").addEventListener("click",openSettings);
$("saveSettings").addEventListener("click",()=>{const url=safeUrl($("serverUrl").value);if(!url){toast("Enter a valid http or https server URL.");return;}state.settings={url,key:$("apiKey").value.trim(),userId:$("userId").value.trim()};localStorage.setItem("nexus.settings",JSON.stringify(state.settings));closeModals();connectJellyfin();});
function openGameForm(){showModal("gameModal");}function openDownloadForm(){showModal("downloadModal");}if($("addGame"))$("addGame").addEventListener("click",openGameForm);
$("addDownload").addEventListener("click",openDownloadForm);$("addDownload2").addEventListener("click",openDownloadForm);
$("saveGame").addEventListener("click",()=>{const title=$("gameTitle").value.trim();if(!title){toast("Enter a game title.");return;}state.games.push({title,description:$("gameDesc").value.trim(),image:$("gameImage").value.trim(),type:$("gameType").value,url:$("gameUrl").value.trim(),symbol:"✧"});persist();renderGames();closeModals();["gameTitle","gameDesc","gameImage","gameUrl"].forEach(id=>$(id).value="");$("gameCount").textContent=state.games.length+" titles in catalog";toast("Game added to this browser's catalog.");});
$("saveDownload").addEventListener("click",()=>{const title=$("downloadTitle").value.trim();const url=$("downloadUrl").value.trim();if(!title||!safeUrl(url)){toast("Enter a title and valid download URL.");return;}state.downloads.push({title,type:$("downloadType").value,url,notes:$("downloadNotes").value.trim()});persist();renderDownloads();closeModals();["downloadTitle","downloadUrl","downloadNotes"].forEach(id=>$(id).value="");toast("Download saved.");});
$("searchToggle").addEventListener("click",()=>{$("searchPanel").classList.remove("hidden");$("searchInput").focus();});$("searchClose").addEventListener("click",()=>$("searchPanel").classList.add("hidden"));
$("searchInput").addEventListener("input",()=>{const q=$("searchInput").value.toLowerCase();const matches=[...state.games.map(x=>({title:x.title,kind:"Game"})),...state.downloads.map(x=>({title:x.title,kind:"Download"}))].filter(x=>x.title.toLowerCase().includes(q));$("searchResults").innerHTML=q?matches.map(x=>`<div class="search-result">${escapeHtml(x.title)} <span class="optional">· ${x.kind}</span></div>`).join("")||'<div class="search-result">No matches found.</div>':"";});
load();