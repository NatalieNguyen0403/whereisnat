// Edit the ICC story in index.html at iccCase.
const projects = {
  icc: {
    name: "Indiana Cancer Consortium",
    term: "Spring 2026",
    role: "UX designer",
    output: "Site map and prototype",
    title: "Making cancer resources easier to find in Indiana.",
    summary: "Redesigning how visitors find screening information and member resources.",
  },
  jma: {
    name: "JM&A Group",
    term: "Fall 2026",
    duration: "15 weeks",
    role: "User researcher and designer",
    output: "Experience maps and recommendations",
    title: "What gets in the way of a dealership visit?",
    summary: "A day in the field · UX research under NDA.",
  }
};

const $ = selector => document.querySelector(selector);
const article = $("article");
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Indiana/Indianapolis", timeStyle: "medium"
});
function tick() { $("time").textContent = clock.format(new Date()); }
tick();
setInterval(tick, 1000);

function theme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", String(dark));
}
try { theme(localStorage.getItem("nat-theme") === "dark"); } catch {}
$("#theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  theme(dark);
  try { localStorage.setItem("nat-theme", dark ? "dark" : "light"); } catch {}
};
const motion = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
$("#top").onclick = () => window.scrollTo({top:0, behavior:motion()});

// Editable text is rendered as plain text, including captions.
function escapeText(value) {
  return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
function prose(text) {
  return text.trim().split(/\n\s*\n/).filter(Boolean).map(block => {
    const line = block.trim();
    return line.startsWith("## ")
      ? `<h3>${escapeText(line.slice(3))}</h3>`
      : `<p>${escapeText(line)}</p>`;
  }).join("");
}

// Small illustrative diagrams stand in for photos until the real files are added.
function sketch(type, n) {
  const rect = (x,y,w,h,c="paper",r=3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
  const line = d => `<path d="${d}" class="pen"/>`;
  const group = (angle,content) => `<g transform="rotate(${angle} 80 92)">${content}</g>`;
  const repeat = (count,draw) => Array.from({length:count},(_,i)=>draw(i)).join("");
  const note = (x,y,w,h,c) => rect(x,y,w,h,c)+line(`M${x+6} ${y+10}h${w-13}m${13-w} 6h${w-20}`);
  const page = rect(22,27,116,132)+line("M22 44H138 M31 35h2m5 0h2m5 0h2");
  const colors = ["wash","warm","paper"];
  const kind = [
    [0,2,1],[1,5,4],[6,3,8],[3,8,2],[0,4,7],[2,0,5],
    [1,2,0],[4,5,7],[0,4,5],[2,1,4],[3,5,0],[8,2,3]
  ][type%12][n%3];
  let art;
  switch(kind) {
    case 0:
      art=page+rect(33,56,94,42,"wash")+line("M33 56l94 42M33 98l94-42M34 110h69m-69 8h86")+rect(34,133,43,12,"solid"); break;
    case 1:
      art=group(-6,rect(32,24,100,136,"warm")+rect(26,20,100,136)+line("M37 39h39M37 47h67M37 53h55")+rect(37,64,78,39,"wash")+line("M37 64l78 39M37 103l78-39M37 115h72M37 123h57M37 131h69")); break;
    case 2:
      art=line("M80 56V76M33 90V76H127V90M80 76V90M80 112v18")+rect(52,33,56,24,"solid")+repeat(3,i=>rect(13+47*i,90,40,22,i===n?"warm":"paper"))+rect(60,130,40,20,"wash"); break;
    case 3:
      art=group(5,rect(32,25,96,133)+rect(58,19,44,13,"wash")+repeat(4,i=>rect(45,48+i*25,11,11,i<=n?"warm":"paper")+line(`M63 ${51+i*25}h46m-46 5h34`))); break;
    case 4:
      art=page+rect(32,55,96,16,"wash",8)+line("M40 63h34")+repeat(3,i=>rect(33,82+23*i,14,14,i===n?"warm":"wash")+line(`M54 ${86+23*i}h63m-63 6h42`)); break;
    case 5:
      art=rect(45,14,70,154,"paper",10)+line("M72 22h16M69 159h22")+rect(53,33,54,30,"wash")+repeat(3,i=>rect(54,73+17*i,52,10,i===n?"warm":"paper"))+rect(54,135,52,12,"solid"); break;
    case 6:
      art=group((n-1)*5,rect(28,31,104,126)+rect(28,31,104,21,colors[n])+ `<circle cx="80" cy="80" r="13" class="wash"/>`+line("M56 111q4-28 24-16q20-11 24 16ZM51 126h58M61 136h38")); break;
    case 7:
      art=page+repeat(5,i=>{const h=[32,46,24,53,39][(i+n)%5];return rect(34+i*19,116-h,13,h,i===n?"solid":"wash")})+line("M32 118h96M34 131h76M34 139h52");break;
    default:
      art=group(-5,repeat(6,i=>note(18+44*(i%3),49+46*Math.floor(i/3),37,37,colors[(i+n+Math.floor(i/3))%3])));
  }
  return `<svg class="mini" viewBox="0 0 160 184" aria-hidden="true">${art}</svg>`;
}

function chapter(row,index,key) {
  const frames = row.photos.map(([file,caption],i) => {
    const visual = file.trim()
      ? `<img loading="lazy" ${file==="jma.webp" ? "" : `src="images/${encodeURIComponent(file.trim())}"`} alt="${escapeText(caption)}">`
      : sketch(index,i);
    return `<figure><div class="frame">${visual}</div>
      <figcaption>${escapeText(caption)}</figcaption></figure>`;
  }).join("");
  const notes = row.details?.map((detail,i) => `<li>
    <h3>${escapeText(row.photos[i][1])}</h3><p>${escapeText(detail)}</p></li>`).join("");
  return `<section class="story-row ${key}" id="${escapeText(row.id)}">
    <div class="triptych" role="group" aria-label="${escapeText(row.label)} images">${frames}</div>
    <div class="writing">
      <span class="label">${String(index+1).padStart(2,"0")} · ${escapeText(row.label)}</span>
      <h2>${escapeText(row.title)}</h2>
      ${prose(row.before)}${prose(row.after)}
    </div>
    ${notes ? `<ol class="grid summary">${notes}</ol>` : ""}
  </section>`;
}

function renderCase(key) {
  const story = stories[key] || [];
  const p = projects[key];
  const next = key === "icc" ? "jma" : "icc";
  const other = projects[next];
  const facts = [["My role",p.role],["Timeline",p.duration || p.term],
    ["Team","Purdue Experience Studio"],["Deliverable",p.output]];
  article.innerHTML = `
    <div class="project-logo jma-logo"><img src="images/jma-logo.webp" alt="JM&amp;A Group"></div>
    <h1 id="jmaTitle">${escapeText(p.title)}</h1>
    <div class="jump">
      ${(key === "jma" ? ["Overview","Problem","Solution","Access"] : ["Overview","Findings","Process","Outcome","Reflection"]).map(label =>
        `<span><a href="#${key}/${label.toLowerCase()}">${label}</a></span>`
      ).join("")}
    </div>
    <dl>${facts.map(([label,text]) =>
      `<div><dt>${label}</dt><dd>${escapeText(text)}</dd></div>`
    ).join("")}</dl>
    ${key === "jma" ? publicPreview() : '<small class="illustration-note">The thumbnails below illustrate the process.</small>'}
    ${story.map((row,index) => chapter(row,index,key)).join("")}
    <section class="more">
      <h2 class="label">Next project</h2>
      <a class="next" href="#${next}">
        <span><span class="label">${other.term}</span>
          <strong>${escapeText(other.name)}</strong>
          <small>${escapeText(other.summary)}</small>
        </span>
      </a>
    </section>`;
}

const modal = $("#iccCase");
const reader = modal.querySelector(".reader");
modal.querySelector(".sign").append($(".brand svg").cloneNode(true));
$("#expand").onclick = () => {
  const full = modal.classList.toggle("full");
  $("#expand").setAttribute("aria-pressed", String(full));
  $("#expand").setAttribute("aria-label",full?"Restore case study":"Expand case study");
};
modal.oncancel = event => {event.preventDefault();location.hash="work"};
modal.onclick = event => {if(event.target===modal) location.hash="work"};
let current;
function route() {
  const [key,section] = location.hash.slice(1).split("/");
  const project = Object.hasOwn(projects,key);
  const about = key === "about" || key === "resume";
  $("#home").hidden = about;
  $("#about").hidden = !about;
  document.title = (project ? projects[key].name : about ? "About" : "UX Design & Research") + " — Natalie Nguyen";
  document.querySelectorAll("nav a").forEach(link => {
    if (link.hash === (about ? "#about" : "#work")) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });

  if (current === "jma" && key !== "jma") article.replaceChildren();
  if (project) {
    const jma = key === "jma";
    if (current !== key) reader.scrollTo({top:reader.scrollTop,behavior:"instant"});
    if (jma && current !== key) renderCase(key);
    article.hidden = !jma;
    reader.querySelector(".story").hidden = jma;
    modal.setAttribute("aria-labelledby", jma ? "jmaTitle" : "caseTitle");
    for (const link of modal.querySelectorAll(".switch a")) {
      if (link.hash.split("/")[0] === "#" + key) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if (!modal.open) modal.showModal();
    else if (current !== key) reader.focus({preventScroll:true});
    const aliases = {findings:"research", process:"development", outcome:"solution", reflection:"results"};
    const id = jma ? (["overview","problem","solution","access"].includes(section) ? section : "access")
                   : "icc-" + (aliases[section] || section);
    const dest = section && document.getElementById(id);
    const top = dest ? dest.getBoundingClientRect().top - reader.getBoundingClientRect().top + reader.scrollTop - 32 : 0;
    reader.scrollTo({top,behavior:current===key ? motion() : "instant"});
  } else {
    if (modal.open) {
      modal.close();
      if (modal.classList.contains("full")) $("#expand").click();
    }
    const target = ["work","resume"].includes(key) && document.getElementById(key);
    if (target) target.scrollIntoView({behavior:current===key ? motion() : "instant"});
    else window.scrollTo({top:0,behavior:"instant"});
  }
  current = key;
  window.dispatchEvent(new CustomEvent("portfolio-route", {detail:key}));
}
window.addEventListener("hashchange",route);
document.addEventListener("click",event => {
  const a = event.target.closest("a");
  if (a && a.hash && a.hash === location.hash) route();
});
route();

function publicPreview(){
  const steps = [
    ["Interviews", "How do associates spend a typical day?", '<path d="M15 31 6 38v-9a6 6 0 0 1-2-4V12a6 6 0 0 1 6-6h18a6 6 0 0 1 6 6v4M15 31h2M11 14h15M11 21h5"/><path d="M26 21h13a5 5 0 0 1 5 5v7a5 5 0 0 1-4 5v5l-7-5h-7a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5ZM28 29.5h.1m4.4 0h.1m4.4 0h.1"/>'],
    ["Navigation", "Where do they look for information?", '<circle cx="24" cy="24" r="19"/><path d="m33 15-5 13-13 5 5-13Z M20 20l8 8"/>'],
    ["Experience maps", "What happens between tools?", '<path d="m5 10 12-5 14 5 12-5v33l-12 5-14-5-12 5ZM17 5v33M31 10v33"/>'],
    ["Roadmap", "Which changes could JM&amp;A tackle first?", '<circle cx="9" cy="38" r="4"/><path d="M13 38h22a7 7 0 0 0 0-14H13a7 7 0 0 1 0-14h11M28 23V5l14 5-14 6"/>']
  ];
  return `
    <section id="overview" class="visit-row">
      <div><span class="label">Overview</span>
        <h2>Six interviews changed what we studied.</h2></div>
      <div>
        <p>JM&amp;A Group’s field associates travel between dealerships to review performance and coach staff. Our team at Purdue’s Experience Studio wanted to understand how well their tools supported that work.</p>
        <p>When we asked six associates to walk us through a typical day, two tools kept coming up. Neither was in our original brief. We expanded the study to include both, and I helped map how associates used them.</p>
      </div>
    </section>
    <section id="problem" class="visit-row">
      <div><span class="label">Problem</span>
        <h2>What gets in the way between visits?</h2></div>
      <div>
        <p>Between one dealership and the next, an associate might need to document a conversation, check performance figures and prepare for another meeting. Each task made sense on its own. The challenge was carrying information from one task to the next.</p>
        <p>As I mapped how the tools organized information, I kept coming back to one question. Where would an associate have to retrace their steps to finish a task?</p>
      </div>
    </section>
    <section id="solution" class="jma">
      <div class="visit-row">
        <div><span class="label">Solution preview</span>
          <h2>We gave JM&amp;A a starting point for change.</h2></div>
        <div>
          <p>I helped create two experience maps that connected what associates did on screen with the conversations and support they relied on behind the scenes. Seeing those steps together helped us spot where a task crossed from one tool into another.</p>
          <p>Our team built a roadmap that separated changes JM&amp;A could tackle quickly from those that needed more planning. We paired each recommendation with research evidence, a wireframe and a way to measure whether the change helped.</p>
        </div>
      </div>
      <ol class="journey">${steps.map(([stage,question,icon])=>`<li><div><span class="label">${stage}</span>${question}</div><div class="frame" aria-hidden="true"><svg class="research-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></div></li>`).join("")}</ol>
    </section>
    <section id="access" aria-label="Confidential case study">
      <div class="fog" aria-hidden="true"><i></i><i></i><i></i></div>
      <form id="unlock">
        <h2>The rest of this case study is under NDA.</h2>
        <label class="label" for="pass">Password</label>
        <div><input type="password" id="pass" required autocomplete="off" spellcheck="false" autocapitalize="none"><button>Enter</button></div>
        <small role="status"></small>
        <a href="mailto:natalienguyenn18@gmail.com?subject=JM%26A%20case%20study">Contact natalienguyenn18@gmail.com</a>
      </form>
    </section>`;
}
function getSealed(){
  if(typeof sealedCase !== "undefined") return Promise.resolve(sealedCase);
  return new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="locked.js?v=7";
    script.onload=()=>resolve(sealedCase);
    script.onerror=reject;
    document.head.append(script);
  });
}
async function readCase(password,encoded){
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const bytes=decode(encoded);
  const key=await crypto.subtle.importKey("raw",decode(password.replaceAll("-","+").replaceAll("_","/")),"AES-GCM",false,["decrypt"]);
  const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12)},key,bytes.slice(12));
  return JSON.parse(new TextDecoder().decode(clear));
}
document.addEventListener("submit",async event=>{
  const form=event.target;
  if(form.id!=="unlock")return;
  event.preventDefault();
  const box=form.closest("section"),status=form.querySelector("small"),input=form.querySelector("input");
  const password=input.value.trim();
  form.querySelector("button").disabled=true;
  let encoded;
  try {
    if(!crypto.subtle){status.textContent="Open the portfolio over HTTPS or localhost.";return}
    status.textContent="Opening case study…";
    encoded=await getSealed();
    const {rows,cover}=await readCase(password,encoded);
    if(!form.isConnected)return;
    box.innerHTML='<button class="relock">Lock case study ↑</button>'+rows.map((r,i)=>chapter(r,i,"jma")).join("");
    box.querySelector("img").src="data:image/webp;base64,"+cover;
    box.querySelector("button").onclick=()=>{renderCase("jma");$("#access").scrollIntoView();$("#pass").focus({preventScroll:true})};
    box.querySelector("button").focus();
    box.scrollIntoView({behavior:motion()});
  }catch{
    status.textContent=encoded?"That password didn’t match. Please try again.":"Couldn’t load the case study. Please try again.";
    input.select();
  }finally{form.querySelector("button").disabled=false}
});
window.addEventListener("pagehide",()=>{if(current==="jma") renderCase("jma")});

// Tap an ingredient again to remove it. Closing keeps the current drink.
const coffee = $(".intro .art");
const lift = $("#lift");
const extras = $("#extras");
function openPhin(open) {
  lift.setAttribute("aria-expanded",String(open));
  lift.querySelector(".hint").textContent = open ? "Put the phin back" : "Lift the phin";
  extras.hidden = !open;
}
lift.addEventListener("click",()=>openPhin(extras.hidden));
extras.querySelectorAll("button").forEach(button=>{
  button.addEventListener("click",()=>{
    const added = coffee.classList.toggle(button.dataset.extra);
    button.setAttribute("aria-pressed",String(added));
  });
});
coffee.addEventListener("keydown",event=>{
  if(event.key==="Escape" && !extras.hidden) {
    openPhin(false);
    lift.focus();
  }
});

// Resume only if playback wasn't paused by the visitor.
for (const film of document.querySelectorAll("#icc-film, #icc-map, #icc-solution video")) {
  let resume = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false;
  function syncFilm() {
    if (visible && !document.hidden && modal.open) {
      if (resume) film.play().catch(() => {});
    } else if (!film.paused) {
      film.pause();
    }
  }
  film.addEventListener("play", () => { resume = true; });
  film.addEventListener("pause", () => {
    if (visible && !document.hidden && modal.open && !film.closest("[hidden]")) resume = false;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    syncFilm();
  }, {threshold: [0, .25]}).observe(film);
  document.addEventListener("visibilitychange", syncFilm);
}

// Keep preview playback independent of the visitor's case-study controls.
{
  const preview = document.querySelector(".icc-preview video");
  const link = preview.closest(".project");
  const work = link.closest("#work");
  const motion = matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)");
  function syncPreview() {
    const active = link.matches(":hover") ||
      (link.matches(":focus-visible") && !work.querySelector(".project:hover"));
    if (active && motion.matches && !document.hidden && !modal.open && preview.getClientRects().length) {
      preview.play().catch(() => {}); // The poster remains if autoplay is blocked.
    } else {
      preview.pause();
    }
  }
  for (const item of work.querySelectorAll(".project")) {
    for (const event of ["pointerenter", "pointerleave", "focus", "blur"]) {
      item.addEventListener(event, () => requestAnimationFrame(syncPreview));
    }
  }
  motion.addEventListener("change", syncPreview);
  document.addEventListener("visibilitychange", syncPreview);
  new MutationObserver(syncPreview).observe(modal, {attributes:true, attributeFilter:["open"]});
}

// Keep one snapshot raised until it is tapped again or dismissed.
const snapshots = document.querySelectorAll("#photos button");
function selectSnapshot(target) {
  for (const card of snapshots) {
    card.setAttribute("aria-pressed", String(card === target && card.getAttribute("aria-pressed") !== "true"));
  }
}
document.addEventListener("click", event => selectSnapshot(event.target.closest("#photos button")));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") selectSnapshot(null);
});
