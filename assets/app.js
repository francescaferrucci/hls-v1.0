
/* One-time progress reset (Dec 2026 tester round): clears progress that older
   lessons saved in this browser so every course starts at 0%. Runs once per
   browser; sign-in tokens and other site settings are untouched. */
(()=>{try{
 const MARK='hlsProgressReset',VER='2026-12-10';
 if(localStorage.getItem(MARK)===VER)return;
 const doomed=[];
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^(hls|hannahLevel)/.test(k)&&k!==MARK)doomed.push(k)}
 doomed.forEach(k=>localStorage.removeItem(k));
 localStorage.setItem(MARK,VER);
}catch(e){/* storage unavailable */}})();

const state = {
 role: "General Manager",
 location: "Portland Market",
 learningTab: "assigned",
 managerTab: "team",
 competencyFilter: "all",
 savedCourses: new Set(),
 completedCourses: new Set(),
 currentSim: null,
 simStep: 0,
 simScore: 0
};

const roleProfiles = {
 "General Manager": {manager:true,admin:true,readiness:0,continue:"Leadership Academy: Performance Management",progress:0},
 "Pet Nurse": {manager:false,admin:false,readiness:0,continue:"Medical Academy: Patient Assessment",progress:0},
 "DVM / Practitioner": {manager:false,admin:false,readiness:0,continue:"Diagnostic Testing Protocols",progress:0},
 // Member Service Success is now a real Supabase-backed lesson in the shared
 // engine; this row keeps the prototype dashboard's placeholder percentage,
 // same as other academies in this legacy section without a dedicated view.
 "Service Coordinator": {manager:false,admin:false,readiness:0,continue:"Member Service Success",progress:0},
 "Membership Coordinator": {manager:false,admin:false,readiness:0,continue:"Membership Enrollment Accuracy",progress:0},
 "Member Advocate": {manager:false,admin:false,readiness:0,continue:"Medical Records Request Process",progress:0}
};

const academies = [
 {id:"foundations",title:"Foundations Academy",track:"foundation",group:"Operations",icon:"H",progress:0,description:"Hannah culture, service philosophy, safety, compliance, and core expectations."},
 {id:"medical",title:"Medical Academy",track:"clinical",group:"Clinical",icon:"＋",progress:0,description:"Patient assessment, diagnostics, treatment workflows, and clinical communication."},
 {id:"client",title:"Member Services Academy",track:"client",group:"Member Services",icon:"☎",progress:0,description:"Service Coordinator, Membership Coordinator, and Member Advocate pathways. Course 1, Member Service Success, is live in the Hannah Learning System."},
 {id:"leadership",title:"Leadership Academy",track:"leadership",group:"Leadership",icon:"★",progress:0,description:"Coaching, accountability, performance, team membersing, and operational leadership."},
 {id:"operations",title:"Operations Academy",track:"operations",group:"Operations",icon:"⚙",progress:0,description:"Billing, records, scheduling, inventory, systems, and quality processes."},
 {id:"ce",title:"Continuing Education",track:"ce",group:"Clinical",icon:"↗",progress:0,description:"Advanced professional growth and role-specific continuing education."}
];

function localCoursePercent(ns){
 try{
  if(localStorage.getItem(ns+".complete")==="true") return 100;
  const n=parseInt(localStorage.getItem(ns+".progress.percent"),10);
  return isNaN(n)?0:Math.max(0,Math.min(100,n));
 }catch(e){return 0}
}
// Prototype rows without a namespace keep their sample percentage; live courses
// report only what is actually stored in this browser.
function courseProgress(c){return c&&c.ns?localCoursePercent(c.ns):(c?c.progress:0)}
function academyProgress(a){return a&&a.ns?localCoursePercent(a.ns):(a?a.progress:0)}
function liveCourseForRole(role){
 const target=roleProfiles[role]&&roleProfiles[role].continue;
 return courses.find(c=>c.href&&c.title===target)||null;
}

const courses = [
 {title:"Member Service Success",academy:"Member Services Academy",role:"Member Services",progress:0,status:"assigned",duration:"55 min",due:"Assigned",track:"client"},
 {title:"Phone Answering Expectations",academy:"Member Services Academy",role:"Service Coordinator",progress:0,status:"assigned",duration:"12 min",due:"Jul 29",track:"client"},
 {title:"Diagnostic Testing Protocol",academy:"Medical Academy",role:"DVM / Practitioner",progress:0,status:"assigned",duration:"18 min",due:"Jul 31",track:"clinical"},
 {title:"Nose-to-Tail Exam",academy:"Medical Academy",role:"Pet Nurse",progress:0,status:"assigned",duration:"24 min",due:"Aug 3",track:"clinical"},
 {title:"Medical Records Request Process",academy:"Operations Academy",role:"Member Advocate",progress:0,status:"assigned",duration:"10 min",due:"Aug 5",track:"operations"},
 {title:"Membership Enrollment Accuracy",academy:"Member Services Academy",role:"Membership Coordinator",progress:0,status:"assigned",duration:"16 min",due:"Aug 10",track:"client"},
 {title:"Accountability Conversations",academy:"Leadership Academy",role:"Leadership",progress:0,status:"assigned",duration:"20 min",due:"Aug 12",track:"leadership"},
 {title:"Hannah Foundations",academy:"Foundations Academy",role:"All roles",progress:0,status:"assigned",duration:"45 min",due:"Assigned",track:"foundation"},
 {title:"Cycle of Service",academy:"Member Services Academy",role:"Member Services",progress:0,status:"assigned",duration:"25 min",due:"Assigned",track:"client"},
 {title:"Canine Otitis Externa",academy:"Medical Academy",role:"Clinical",progress:0,status:"saved",duration:"30 min",due:"Optional",track:"clinical"}
];

const resources = [
 {title:"Medical Records Request Process",category:"Operations",type:"Procedure",version:"v2.1",effective:"Jul 16, 2026",icon:"P",summary:"Hannahware workflow for Member medical record requests."},
 {title:"Phone Answering Expectations",category:"Member Services",type:"Policy",version:"v1.0",effective:"Jul 16, 2026",icon:"☎",summary:"Three-ring standard, cold transfers, and high-volume call handling."},
 {title:"Diagnostic Testing Protocol",category:"Clinical",type:"Protocol",version:"v3.2",effective:"Jul 8, 2026",icon:"＋",summary:"Approval and ordering expectations for outside diagnostic testing."},
 {title:"Nose-to-Tail Examination",category:"Clinical",type:"Procedure",version:"v2.0",effective:"Jul 21, 2026",icon:"＋",summary:"Standardized patient examination and documentation workflow."},
 {title:"Cycle of Service",category:"Member Services",type:"Guide",version:"v4.0",effective:"Jul 8, 2026",icon:"C",summary:"Member experience standards from arrival through follow-up."},
 {title:"ER On-Call Expectations",category:"Clinical",type:"Policy",version:"v1.4",effective:"Jul 13, 2026",icon:"!",summary:"On-call availability, response, and escalation expectations."},
 {title:"Leadership Coaching Framework",category:"Leadership",type:"Guide",version:"v1.0",effective:"Jul 20, 2026",icon:"★",summary:"Objective, fair, documented coaching and accountability conversations."},
 {title:"Annual OSHA Refresher",category:"Compliance",type:"Course",version:"2026",effective:"Jan 1, 2026",icon:"✓",summary:"Required annual workplace safety training."}
];

const diagnostics = [
 {title:"Respiratory Distress",tags:["Emergency","Breathing","Oxygen"],description:"Rapid recognition, immediate stabilization, and escalation pathway."},
 {title:"Possible Blocked Cat",tags:["Emergency","Urinary","Feline"],description:"Triage, stabilization, diagnostic, and treatment workflow."},
 {title:"Acute Vomiting",tags:["GI","Diagnostics","Triage"],description:"History, risk stratification, minimum database, and next steps."},
 {title:"Otic Disorder",tags:["Ear","Cytology","Dermatology"],description:"Ear examination, cytology, predisposing factors, and treatment pathway."},
 {title:"Red Eye",tags:["Ophthalmology","Pain","Urgent"],description:"Urgency screening and diagnostic workflow for ocular presentations."},
 {title:"Anemia",tags:["CBC","Urgent","Workup"],description:"Severity assessment, regeneration, stabilization, and diagnostic pathway."},
 {title:"Dysuria / Incontinence",tags:["Urinary","UA","Imaging"],description:"Differentiate lower urinary disease, obstruction risk, and incontinence."},
 {title:"Growth or Lump",tags:["Mass","Cytology","Imaging"],description:"Measurement, sampling, imaging, and follow-up decision support."}
];

const competencies = [
 {name:"Nose-to-Tail Exam",owner:"Emily Johnson",role:"Pet Nurse",status:"Certified",expires:"Jan 2027"},
 {name:"IV Catheter Placement",owner:"Marcus Lee",role:"Pet Nurse",status:"Practicing",expires:"—"},
 {name:"Urgent Call Triage",owner:"Sofia Ramirez",role:"Service Coordinator",status:"Awaiting Sign-Off",expires:"—"},
 {name:"Membership Presentation",owner:"Maya Chen",role:"Membership Coordinator",status:"Certified",expires:"Mar 2027"},
 {name:"CPR Certification",owner:"Taylor Brooks",role:"Pet Nurse",status:"Expiring",expires:"Aug 2026"},
 {name:"Conflict Resolution",owner:"Jordan Kim",role:"Leadership",status:"Practicing",expires:"—"},
 {name:"Medical Records Workflow",owner:"Alex Rivera",role:"Member Advocate",status:"Certified",expires:"—"}
];

const simulations = [
 {id:"patient-decline",title:"Hospitalized Patient Decline",role:"Pet Nurse",difficulty:"Advanced",duration:"18 min",track:"clinical",description:"Recognize changing patient status, update the treatment timeline, and escalate appropriately."},
 {id:"urgent-triage",title:"Urgent Call Triage",role:"Service Coordinator",difficulty:"Intermediate",duration:"12 min",track:"client",description:"Respond to a Member reporting rapid breathing and pale gums."},
 {id:"membership-objection",title:"Membership Price Objection",role:"Membership Coordinator",difficulty:"Intermediate",duration:"10 min",track:"operations",description:"Use discovery and value-based communication without overpromising."},
 {id:"upset-member",title:"Upset Member at Discharge",role:"Member Advocate",difficulty:"Intermediate",duration:"14 min",track:"client",description:"Acknowledge, clarify, restore confidence, and document follow-up."},
 {id:"coaching",title:"Accountability Conversation",role:"Leadership",difficulty:"Advanced",duration:"16 min",track:"leadership",description:"Address a repeated performance gap with clarity, support, and accountability."},
 {id:"blocked-cat",title:"Possible Blocked Cat",role:"DVM / Practitioner",difficulty:"Advanced",duration:"20 min",track:"clinical",description:"Prioritize stabilization, diagnostics, and communication for possible obstruction."}
];

const team = [
 {name:"Emily Johnson",initials:"EJ",role:"Pet Nurse",location:"HE1 Portland",completion:91,overdue:0,skills:12,status:"On track"},
 {name:"Marcus Lee",initials:"ML",role:"Pet Nurse",location:"HE2 Tigard",completion:82,overdue:2,skills:15,status:"Attention"},
 {name:"Taylor Brooks",initials:"TB",role:"Pet Nurse",location:"HE2 ER",completion:76,overdue:1,skills:10,status:"Attention"},
 {name:"Sofia Ramirez",initials:"SR",role:"Service Coordinator",location:"HE1 Portland",completion:94,overdue:0,skills:9,status:"On track"},
 {name:"Maya Chen",initials:"MC",role:"Membership Coordinator",location:"HE2 Tigard",completion:88,overdue:0,skills:8,status:"On track"},
 {name:"Jordan Kim",initials:"JK",role:"Leadership",location:"HE2 Tigard",completion:79,overdue:1,skills:11,status:"Attention"},
 {name:"Alex Rivera",initials:"AR",role:"Member Advocate",location:"HE1 Portland",completion:86,overdue:0,skills:7,status:"On track"},
 {name:"Dr. Ana Mejia",initials:"AM",role:"DVM / Practitioner",location:"HE2 Tigard",completion:89,overdue:0,skills:14,status:"On track"},
 {name:"Noah Williams",initials:"NW",role:"Service Coordinator",location:"HE2 ER",completion:68,overdue:3,skills:5,status:"At risk"}
];


const simulationSteps = {
 "urgent-triage":[
  {heading:"The call begins",text:"A Member says their dog is breathing very fast, will not lie down, and the gums look pale.",details:["Caller is at home","Pet is conscious","Symptoms worsened over 20 minutes"],options:[
   ["Ask the Member to hold while you finish another task.",false,"Potential respiratory distress requires immediate attention."],
   ["Keep the Member on the line, confirm location, and alert the medical team that an urgent arrival may be coming.",true,"Correct. You recognized a potential emergency and began coordinated triage."],
   ["Offer the next available appointment tomorrow.",false,"These symptoms should not wait for a routine appointment."]
  ]},
  {heading:"Clarify immediate risk",text:"The Member asks whether they should wait to see if the breathing improves.",details:["Respiratory effort remains high","Pale gums continue","Travel time is 15 minutes"],options:[
   ["Tell them to monitor for another hour.",false,"Waiting could delay life-saving care."],
   ["Advise immediate evaluation and explain that breathing difficulty and pale gums are emergency warning signs.",true,"Correct. Clear, confident direction reduces dangerous delays."],
   ["Give detailed home treatment instructions.",false,"A Service Coordinator should not attempt to manage this emergency at home."]
  ]},
  {heading:"Prepare the hospital",text:"The Member confirms they are leaving now for HE2 ER.",details:["Estimated arrival: 15 minutes","Pet may need oxygen immediately"],options:[
   ["Document the call and alert the ER team with the Pet name, symptoms, and ETA.",true,"Correct. This supports a prepared, coordinated handoff."],
   ["Wait until they arrive before telling anyone.",false,"Advance notice allows the team to prepare."],
   ["Transfer the call without providing context.",false,"A contextual handoff is safer and more efficient."]
  ]}
 ],
 "patient-decline":[
  {heading:"A change in status",text:"A hospitalized dog that was resting comfortably is now restless, panting, and repeatedly changing position.",details:["Heart rate increased from 100 to 148","Respiratory rate increased from 24 to 48","Mucous membranes are pale pink"],options:[
   ["Record the vitals and wait until the next scheduled check.",false,"A meaningful trend requires prompt reassessment and escalation."],
   ["Repeat the assessment, alert the clinician, and prepare likely support while awaiting direction.",true,"Correct. You recognized a concerning change and escalated appropriately."],
   ["Offer food and water first.",false,"Stabilization and clinical reassessment take priority."]
  ]},
  {heading:"The plan changes",text:"The clinician orders oxygen, repeat blood pressure, PCV/TS, and more frequent monitoring.",details:["Oxygen ordered now","Vitals every 15 minutes","Diagnostics added"],options:[
   ["Add the new treatments and monitoring frequency to the timeline and communicate changes to the care team.",true,"Correct. Plan changes must update the treatment timeline and tasks."],
   ["Write the orders on paper only.",false,"The active treatment plan and task timeline must reflect the changes."],
   ["Wait for shift change to enter the orders.",false,"Delayed entry creates patient-safety risk."]
  ]}
 ]
};

simulations.forEach(s=>{
 if(!simulationSteps[s.id]) simulationSteps[s.id]=[
  {heading:s.title,text:s.description,details:["Review the information provided","Consider Hannah policy and your role"],options:[
   ["Choose the response that prioritizes safety, clear communication, and approved workflow.",true,"Correct. Hannah decisions should align safety, communication, and the approved process."],
   ["Skip documentation to save time.",false,"Documentation supports continuity and accountability."],
   ["Act outside your role instead of escalating.",false,"Recognize role limits and escalate appropriately."]
  ]},
  {heading:"Complete the follow-through",text:"The immediate issue is addressed. What is the strongest next step?",details:["The outcome must be documented","Other team members may need context"],options:[
   ["Document the outcome, communicate next steps, and confirm ownership.",true,"Correct. Closed-loop follow-through is essential."],
   ["Assume someone else will handle it.",false,"Ownership should be explicit."],
   ["Wait until the end of the week to update the record.",false,"Documentation should be timely."]
  ]}
 ];
});

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const modal=$("#modal");
const modalContent=$("#modalContent");
const MODAL_DISCLOSURE_KEYS=new Set([" ","Space","Spacebar","Enter","Return"]);
let modalDisclosureKeyToggle=null;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function openModal(html){modalContent.innerHTML=html;if(!modal.open)modal.showModal()}
function toggleModalDisclosure(summary){
 const details=summary.closest("details");
 if(details)details.open=!details.open;
}
function modalDisclosureSummary(target){
 const summary=target instanceof Element?target.closest("summary"):null;
 return summary&&modalContent.contains(summary)?summary:null;
}
function rememberModalDisclosureKeyToggle(summary){
 modalDisclosureKeyToggle={summary,expires:performance.now()+400};
}
function consumeModalDisclosureKeyToggle(summary){
 if(!modalDisclosureKeyToggle)return false;
 const match=modalDisclosureKeyToggle.summary===summary&&modalDisclosureKeyToggle.expires>=performance.now();
 modalDisclosureKeyToggle=null;
 return match;
}
function handleModalDisclosureKeydown(e){
 const summary=modalDisclosureSummary(e.target);
 if(!summary||!MODAL_DISCLOSURE_KEYS.has(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 e.preventDefault();
 e.stopPropagation();
 rememberModalDisclosureKeyToggle(summary);
 toggleModalDisclosure(summary);
}
function handleModalDisclosureKeyup(e){
 const summary=modalDisclosureSummary(e.target);
 if(!summary||!MODAL_DISCLOSURE_KEYS.has(e.key))return;
 e.preventDefault();
 e.stopPropagation();
}
function handleModalDisclosureClick(e){
 const summary=modalDisclosureSummary(e.target);
 if(!summary||!consumeModalDisclosureKeyToggle(summary))return;
 e.preventDefault();
 e.stopPropagation();
}
modalContent.addEventListener("keydown",handleModalDisclosureKeydown,true);
modalContent.addEventListener("keyup",handleModalDisclosureKeyup,true);
modalContent.addEventListener("click",handleModalDisclosureClick,true);
function switchView(id){
 $$(".view").forEach(v=>v.classList.toggle("active",v.id===id));
 $$(".nav").forEach(n=>n.classList.toggle("active",n.dataset.view===id));
 const n=$(`.nav[data-view="${id}"]`);$("#pageLabel").textContent=n?n.textContent.trim():"Simulation";
 $("#sidebar").classList.remove("open");window.scrollTo(0,0);
}
/* switchView's reset runs before awaited content paints, and html{scroll-behavior:smooth} makes it an
   animation that the later layout change interrupts. Views that fetch before painting re-reset here.
   'instant' is required: 'auto' defers to the CSS value and would animate again. */
function scrollViewTop(){window.scrollTo({top:0,left:0,behavior:"instant"})}
$$(".nav").forEach(n=>n.addEventListener("click",()=>switchView(n.dataset.view)));
$$("[data-jump]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.jump)));
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));

function applyHashRoute(){const id=location.hash.replace('#','');if(id&&document.getElementById(id)?.classList.contains('view'))switchView(id)}
window.addEventListener('hashchange',applyHashRoute);


/* ===== Supabase client + real authentication ===== */
const SUPABASE_URL="https://yadypyjoflpxbkkrhmot.supabase.co";
const SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlhZHlweWpvZmxweGJra3JobW90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMzIxMTUsImV4cCI6MjEwMDYwODExNX0.2UJhisbHXI0vn11BrAJKibN7aFnoXipmq5JQBj5ldeQ";
// Preview runs inside a sandboxed iframe where localStorage can throw, so fall back to an in-memory store.
const authStorage=(()=>{
 try{window.localStorage.setItem("__hlsProbe","1");window.localStorage.removeItem("__hlsProbe");return window.localStorage}
 catch(e){const mem={};return{getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}}}
})();
// The default Web Locks–based lock deadlocks the first post-sign-in query inside the sandboxed
// preview iframe; this single-tab app does not need cross-tab coordination.
const noopAuthLock=(name,acquireTimeout,fn)=>fn();
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storage:authStorage,lock:noopAuthLock,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const hlsAuth={user:null,profile:null};
const STAFF_ROLES=["facilitator","manager","administrator"];
function currentRole(){return hlsAuth.profile?.role||"learner"}
function isStaffRole(){return STAFF_ROLES.includes(currentRole())}
function isAdminRole(){return currentRole()==="administrator"}
// Mirrors the DB's is_content_manager(): only these roles may write lessons.
function isContentManager(){const r=currentRole();return r==="manager"||r==="administrator"}

function applyRoleGating(){
 const staff=isStaffRole(),admin=isAdminRole(),contentMgr=isContentManager();
 $$(".manager-only").forEach(x=>x.style.display=staff?"":"none");
 $$(".admin-only").forEach(x=>x.style.display=admin?"":"none");
 $$(".content-manager-only").forEach(x=>x.style.display=contentMgr?"":"none");
 const active=document.querySelector(".view.active");
 if(!staff&&active&&["manager","content","contentEditor","reports","admin"].includes(active.id))switchView("dashboard");
 if(!contentMgr&&active&&["content","contentEditor"].includes(active.id))switchView("dashboard");
}

let authMode="signin";
function setAuthNotice(el,msg){const n=$(el);n.textContent=msg||"";n.hidden=!msg}
function clearAuthNotices(){setAuthNotice("#authError","");setAuthNotice("#authInfo","")}
function setAuthMode(mode){
 authMode=mode;
 const signup=mode==="signup";
 $("#authHeading").textContent=signup?"Create your account":"Sign in";
 $("#authSubheading").textContent=signup?"Register with your Hannah email to start learning.":"Use your Hannah account to continue your learning.";
 $("#authNameField").hidden=!signup;
 $("#authSubmit").textContent=signup?"Create account":"Sign in";
 $("#authToggle").textContent=signup?"Already have an account? Sign in":"Need an account? Create one";
 $("#authPassword").autocomplete=signup?"new-password":"current-password";
 clearAuthNotices();
}
$("#authToggle").addEventListener("click",()=>setAuthMode(authMode==="signup"?"signin":"signup"));
$("#authForm").addEventListener("submit",async e=>{
 e.preventDefault();
 clearAuthNotices();
 const email=$("#authEmail").value.trim(),password=$("#authPassword").value;
 if(!email||!password){setAuthNotice("#authError","Enter your email and password.");return}
 const btn=$("#authSubmit");btn.disabled=true;
 try{
  if(authMode==="signup"){
   const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:$("#authName").value.trim()}}});
   if(error)throw error;
   if(!data.session)setAuthNotice("#authInfo","Account created. Confirm your email address, then sign in.");
  }else{
   const {error}=await sb.auth.signInWithPassword({email,password});
   if(error)throw error;
  }
 }catch(err){
  setAuthNotice("#authError",err?.message||"We couldn't complete that request. Please try again.");
 }finally{btn.disabled=false}
});

async function enterApp(user){
 hlsAuth.user=user;
 const {data,error}=await sb.from("profiles").select("*").eq("id",user.id).single();
 hlsAuth.profile=error?null:data;
 $("#authGate").hidden=true;
 $("#appShell").hidden=false;
 applyRoleGating();
 document.dispatchEvent(new CustomEvent("hls:authenticated"));
}
function showAuthGate(){
 hlsAuth.user=null;hlsAuth.profile=null;
 $("#appShell").hidden=true;
 $("#authGate").hidden=false;
 setAuthMode("signin");
 $("#authPassword").value="";
}
sb.auth.onAuthStateChange((event,session)=>{
 // Supabase holds an internal auth lock for the duration of this callback, so defer DB work out of it.
 if(session?.user){if(hlsAuth.user?.id!==session.user.id)setTimeout(()=>enterApp(session.user),0)}
 else showAuthGate();
});
sb.auth.getSession().then(({data})=>{
 if(data.session?.user){if(!hlsAuth.user)enterApp(data.session.user)}
 else showAuthGate();
});

function updateRole(){
 state.role=$("#roleSwitch").value;state.location=$("#locationSwitch").value;
 const p=roleProfiles[state.role];
 $("#readinessScore").textContent=p.readiness+"%";
 const liveContinue=liveCourseForRole(state.role);
 $("#continueTitle").textContent=p.continue;
 const continuePct=liveContinue?courseProgress(liveContinue):p.progress;
 $("#continueMeta").textContent=liveContinue?`Current course • ${continuePct}% complete (saved in this browser)`:`Current course • ${continuePct}% complete`;
 $("#continueProgress").style.width=continuePct+"%";
 renderDashboard();renderCourses();renderSimulations();renderManager();
 toast(`View updated for ${state.role} at ${state.location}`);
 applyRoleGating();
}
$("#roleSwitch").addEventListener("change",updateRole);$("#locationSwitch").addEventListener("change",updateRole);

function renderDashboard(){
 const p=roleProfiles[state.role];
 const metrics=p.manager?[
  ["Active learners","96","Across three locations"],
  ["Completion rate","0%","No completions yet"],
  ["Pending sign-offs","17","Manager validation required"],
  ["Compliance risk","6","Due within 30 days"]
 ]:[
  ["Assigned learning","4","Two due this week"],
  ["Completion rate","0%","No completions yet"],
  ["Validated skills","0","None validated yet"],
  ["Certificates","0","None earned yet"]
 ];
 $("#dashboardMetrics").innerHTML=metrics.map(m=>`<article class="metric"><span>${m[0]}</span><strong>${m[1]}</strong><small>${m[2]}</small></article>`).join("");
 $("#actionQueue").innerHTML=(p.manager?[
  ["Overdue learning","14 assignments","risk"],["Competency reviews","4 pending","warning"],["Renewals","6 due soon","warning"]
 ]:[
  ["Assigned course","Due Jul 29","warning"],["Skill sign-off","Ready to request","good"],["Simulation","Recommended","neutral"]
 ]).map(x=>`<div class="queue-item"><div><strong>${x[0]}</strong><span>${x[1]}</span></div><span class="badge ${x[2]}">Review</span></div>`).join("");
 const qs=["What is the blocked cat protocol?","How do I request medical records?","What is the phone answering expectation?","How do outside labs get approved?"];
 $("#popularQuestions").innerHTML=qs.map(q=>`<button class="question-item question-link" data-question="${q}"><span>${q}</span><span>→</span></button>`).join("");
 $$(".question-link").forEach(b=>b.addEventListener("click",()=>{switchView("ask");$("#askInput").value=b.dataset.question;askHannah()}));
 $("#dashboardAcademies").innerHTML=academies.slice(0,3).map(a=>{const ap=academyProgress(a);return `<button class="mini-academy dashboard-academy" data-academy="${a.id}" data-href="${a.href||""}"><strong>${a.title}</strong><span>${ap}% complete</span><div class="progress"><span style="width:${ap}%"></span></div></button>`}).join("");
 $$(".dashboard-academy").forEach(b=>b.onclick=()=>{
  if(b.dataset.href) return window.location.assign(b.dataset.href);
  return b.dataset.academy==="foundations"?switchView("foundationsAcademy"):switchView("academies");
 });
}
$("#resumeLessonBtn").addEventListener("click",()=>{
 const live=liveCourseForRole(state.role);
 if(live&&live.href) return window.location.assign(live.href);
 openCourse(roleProfiles[state.role].continue);
});

function renderCourses(){
 const tab=state.learningTab;
 let list=courses.filter(c=>tab==="assigned"?["assigned","progress"].includes(c.status):c.status===tab);
 if(tab==="saved") list=courses.filter(c=>c.status==="saved"||state.savedCourses.has(c.title));
 if(state.role!=="General Manager") {
  const relevant=list.filter(c=>c.role===state.role||c.role==="All roles"||c.role==="Clinical"&&["Pet Nurse","DVM / Practitioner"].includes(state.role)||c.role==="Member Services"&&["Service Coordinator","Membership Coordinator","Member Advocate"].includes(state.role));
  if(relevant.length) list=relevant;
 }
 $("#courseGrid").innerHTML=list.map(c=>{const cp=courseProgress(c);return `<article class="course-card"><div class="card-banner ${c.track}"><strong>${c.academy}</strong><span>${c.role}</span></div><div class="card-body"><h2>${c.title}</h2><div class="card-meta"><span>${c.duration}</span><span>${c.due}</span></div><div class="progress"><span style="width:${cp}%"></span></div><div class="card-footer"><strong>${cp}%</strong><div><button class="secondary save-course" data-title="${c.title}">${state.savedCourses.has(c.title)?"Saved":"Save"}</button> <button class="primary open-course" data-title="${c.title}" data-href="${c.href||""}">${cp>=100?"Review":cp?"Continue":"Start"}</button></div></div></div></article>`}).join("");
 $$(".open-course").forEach(b=>b.addEventListener("click",()=>{
  if(b.dataset.href) return window.location.assign(b.dataset.href);
  openCourse(b.dataset.title);
 }));
 $$(".save-course").forEach(b=>b.addEventListener("click",()=>{state.savedCourses.add(b.dataset.title);toast("Course saved");renderCourses()}));
}
$("#learningTabs").addEventListener("click",e=>{if(!e.target.matches(".chip"))return;$$("#learningTabs .chip").forEach(x=>x.classList.remove("active"));e.target.classList.add("active");state.learningTab=e.target.dataset.tab;renderCourses()});
function openCourse(title){
 openModal(`<span class="eyebrow">Interactive course preview</span><h1 class="modal-title">${title}</h1><p>This unified prototype demonstrates the course-launch experience. A production course would include lessons, videos, knowledge checks, acknowledgments, and completion tracking.</p><div class="detail-card"><strong>Learning objective</strong><span>Apply the approved Hannah workflow consistently and explain why each step matters.</span></div><div class="detail-card"><strong>Progress</strong><span>Your progress is saved in this browser session.</span></div><button class="primary" id="completeCourseModal">Mark lesson complete</button>`);
 $("#completeCourseModal").addEventListener("click",()=>{state.completedCourses.add(title);$("#modal").close();toast("Lesson completed and progress updated")});
}
$("#certificateBtn").addEventListener("click",()=>void openCertificatesModal());

/* Real cutover: certificates are now sourced from the `certificates` table and
   issued only through the trusted `issue-certificate` edge function, which
   re-verifies completion + sign-off requirements server-side before writing
   the row (see supabase/functions/issue-certificate/index.ts). No client code
   decides eligibility or writes to the certificates table directly. */
async function openCertificatesModal(){
 const uid=hlsAuth.user?.id;
 if(!uid){openModal(`<span class="eyebrow">My achievements</span><h1 class="modal-title">Certificates</h1><p class="cs-empty">Sign in to view your certificates.</p>`);return}
 openModal(`<span class="eyebrow">My achievements</span><h1 class="modal-title">Certificates</h1><p class="cs-empty">Loading…</p>`);
 await renderCertificatesModal(uid);
}
async function renderCertificatesModal(uid){
 const [{data:certs,error:certErr},{data:courses,error:courseErr}]=await Promise.all([
  sb.from("certificates").select("id,certificate_number,issued_at,course_id,courses(title)").eq("user_id",uid).order("issued_at",{ascending:false}),
  sb.from("courses").select("id,title").eq("status","published").order("sort_order",{ascending:true})
 ]);
 if(certErr||courseErr){
  openModal(`<span class="eyebrow">My achievements</span><h1 class="modal-title">Certificates</h1><p class="cs-empty">Certificates couldn't be loaded right now. Try again in a moment.</p>`);
  return;
 }
 const earnedIds=new Set((certs||[]).map(c=>c.course_id));
 const earnedRows=(certs||[]).map(c=>`<div class="list-item"><div><strong>${escapeHtml(c.courses?.title||"Certificate")}</strong><span class="badge good">Valid • issued ${csFmtDate(c.issued_at)}</span></div><button class="secondary" data-cert-view="${c.id}">View</button></div>`).join("");
 const claimRows=(courses||[]).filter(c=>!earnedIds.has(c.id)).map(c=>`<div class="list-item"><div><strong>${escapeHtml(c.title)}</strong><span>Not yet earned</span></div><button class="secondary" data-cert-claim="${c.id}">Claim certificate</button></div>`).join("");
 openModal(`<span class="eyebrow">My achievements</span><h1 class="modal-title">Certificates</h1>${earnedRows||`<p class="cs-empty">No certificates earned yet.</p>`}${claimRows?`<h2 style="margin-top:18px">Available to claim</h2>${claimRows}`:""}`);
 document.querySelectorAll("[data-cert-view]").forEach(b=>b.addEventListener("click",()=>{
  const c=(certs||[]).find(x=>x.id===b.dataset.certView);
  if(c)toast(`Certificate ${c.certificate_number} • issued ${csFmtDate(c.issued_at)}`);
 }));
 document.querySelectorAll("[data-cert-claim]").forEach(b=>b.addEventListener("click",()=>void claimCertificate(b.dataset.certClaim,uid)));
}
async function claimCertificate(courseId,uid){
 const {data,error}=await sb.functions.invoke("issue-certificate",{body:{user_id:uid,course_id:courseId}});
 if(error){
  let msg="Certificate could not be issued — this course isn't fully complete yet.";
  try{const body=await error.context?.json?.();if(body?.error)msg=body.error}catch{}
  toast(msg);
  return;
 }
 toast(`Certificate ${data.certificate_number} issued`);
 await renderCertificatesModal(uid);
}

function renderAcademies(){
 const f=$("#academyRoleFilter").value;
 const list=academies.filter(a=>f==="all"||a.group===f);
 $("#academyGrid").innerHTML=list.map(a=>{const ap=academyProgress(a);return `<article class="academy-card"><div class="academy-icon ${a.track}">${a.icon}</div><span class="eyebrow">${a.group}</span><h2>${a.title}</h2><p>${a.description}</p><div class="progress"><span style="width:${ap}%"></span></div><div class="card-footer"><strong>${ap}% complete</strong><button class="primary academy-open" data-title="${a.title}" data-href="${a.href||""}">Open academy</button></div></article>`}).join("");
 $$(".academy-open").forEach(b=>b.addEventListener("click",()=>{
  if(b.dataset.href) return window.location.assign(b.dataset.href);
  if(b.dataset.title==="Foundations Academy") return switchView("foundationsAcademy");
  openModal(`<span class="eyebrow">Curriculum map</span><h1 class="modal-title">${b.dataset.title}</h1>${["Foundation knowledge","Role-specific workflow","Guided practice","Knowledge check","Competency validation"].map((x,i)=>`<div class="list-item"><span>${i+1}. ${x}</span><span class="badge ${i<2?"good":i===2?"warning":"neutral"}">${i<2?"Complete":i===2?"Current":"Locked"}</span></div>`).join("")}`)
 }));
}
$("#academyRoleFilter").addEventListener("change",renderAcademies);

const answers = [
 {keys:["medical records","records request"],answer:"In the Member profile, go to Active Hannah Pets and select Medical Records Request for each Pet. Confirm the Member's email address and prepare the Member for the payment authorization email. The Member Advocate Team processes the request; do not enter the request in Slack.",sources:["Medical Records Request Process — v2.1","Member Advocate Workflow Guide — v1.3"]},
 {keys:["phone","three rings","call"],answer:"All calls routed to front desk or medical are expected to be answered within three rings. During high call volume, briefly place the current Member on hold, answer the incoming call using the high-volume greeting, place that caller on hold, and return to the original call.",sources:["Phone Answering Expectations — v1.0","Cycle of Service — v4.0"]},
 {keys:["blocked cat","urinary obstruction"],answer:"Treat a possible blocked cat as an emergency. Promptly alert the clinical team, assess stability, prepare for immediate evaluation and stabilization, and use the approved Blocked Cat diagnostic pathway. Do not delay evaluation while attempting routine scheduling.",sources:["Possible Blocked Cat Pathway — v3.0","Emergency Triage Standards — v2.4"]},
 {keys:["outside lab","diagnostic testing","approval"],answer:"Outside diagnostic testing must follow the Hannahware Diagnostic Workflow Hub and required submission and approval process. Only authorized DVMs or Pet Practitioners should place the order using their PIN. The approved form and documentation must be completed before processing.",sources:["Diagnostic Testing Protocol — v3.2","Diagnostic Workflow Hub Guide — v2.0"]},
 {keys:["on-call","on call"],answer:"The on-call Practitioner must remain reliably available and respond promptly. Failed contact attempts should be escalated according to the current ER escalation pathway and documented with the patient-care impact.",sources:["ER On-Call Expectations — v1.4"]}
];
function askHannah(){
 const q=$("#askInput").value.trim();if(!q)return;
 const user=document.createElement("div");user.className="message user";user.innerHTML=`<div class="message-avatar">FF</div><div><strong>You</strong><p>${escapeHtml(q)}</p></div>`;$("#chatMessages").appendChild(user);
 const lower=q.toLowerCase();const hit=answers.find(a=>a.keys.some(k=>lower.includes(k)));
 const a=hit||{answer:"I found related Hannah resources, but this prototype does not have enough approved content to give a definitive answer. In production, Ask Hannah would retrieve current permission-aware sources, cite them, and route uncertain clinical or policy questions to the appropriate leader.",sources:["Prototype knowledge index"]};
 const msg=document.createElement("div");msg.className="message assistant";msg.innerHTML=`<div class="message-avatar">H</div><div><strong>Hannah</strong><p>${a.answer}</p><div class="citation-box"><span class="eyebrow">Sources</span>${a.sources.map(s=>`<button class="citation">${s}</button>`).join("")}</div></div>`;$("#chatMessages").appendChild(msg);
 $("#askInput").value="";$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
 $$(".citation").forEach(c=>c.addEventListener("click",()=>toast("Source preview opened")));
}
function escapeHtml(s){return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]))}
$("#askBtn").addEventListener("click",askHannah);$("#askInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();askHannah()}});
const suggestions=["What is the medical records request process?","What is the blocked cat protocol?","How should high call volume be handled?","How are outside diagnostics approved?"];
$("#suggestedQuestions").innerHTML=suggestions.map(q=>`<button class="suggestion" data-q="${q}">${q}</button>`).join("");
$$(".suggestion").forEach(b=>b.addEventListener("click",()=>{$("#askInput").value=b.dataset.q;askHannah()}));

function renderResources(){
 const q=$("#knowledgeSearch").value.toLowerCase(),cat=$("#knowledgeCategory").value;
 const list=resources.filter(r=>(cat==="all"||r.category===cat)&&(!q||`${r.title} ${r.summary} ${r.type}`.toLowerCase().includes(q)));
 $("#resourceList").innerHTML=list.map(r=>`<div class="resource-row"><div class="resource-icon">${r.icon}</div><div><strong>${r.title}</strong><span>${r.summary}</span></div><span>${r.category}</span><span>${r.type}</span><span>${r.version}<br>${r.effective}</span><button class="secondary resource-open" data-title="${r.title}">Open</button></div>`).join("");
 $$(".resource-open").forEach(b=>b.addEventListener("click",()=>openResource(b.dataset.title)));
}
function openResource(title){
 const r=resources.find(x=>x.title===title);
 openModal(`<span class="eyebrow">${r.category} • ${r.type}</span><h1 class="modal-title">${r.title}</h1><p>${r.summary}</p><div class="detail-card"><strong>Current version</strong><span>${r.version} • Effective ${r.effective}</span></div><div class="detail-card"><strong>Approval status</strong><span>Approved and published</span></div><button class="primary">Launch resource</button>`);
}
$("#knowledgeSearch").addEventListener("input",renderResources);$("#knowledgeCategory").addEventListener("change",renderResources);
$("#uploadResourceBtn").addEventListener("click",()=>{openModal(`<span class="eyebrow">Knowledge Base</span><h1 class="modal-title">Add knowledge resource</h1><div class="form-grid"><label class="full">Title<input placeholder="Enter resource title"></label><label>Category<select><option>Clinical</option><option>Member Services</option><option>Operations</option><option>Leadership</option></select></label><label>Format<select><option>Document</option><option>Job aid</option><option>Video</option><option>Checklist</option></select></label><label class="full">Summary<textarea rows="3" placeholder="What will the team use this for?"></textarea></label></div><button class="primary" id="saveResource">Add resource</button>`);$("#saveResource").addEventListener("click",()=>{$("#modal").close();toast("Knowledge resource added")})});

function renderDiagnostics(){
 const q=$("#diagnosticSearch").value.toLowerCase();
 const list=diagnostics.filter(d=>!q||`${d.title} ${d.tags.join(" ")} ${d.description}`.toLowerCase().includes(q));
 $("#diagnosticGrid").innerHTML=list.map(d=>`<article class="diagnostic-card"><span class="eyebrow">Diagnostic pathway</span><h2>${d.title}</h2><p>${d.description}</p><div class="diagnostic-tags">${d.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div><button class="primary diagnostic-open" data-title="${d.title}">Open pathway</button></article>`).join("");
 $$(".diagnostic-open").forEach(b=>b.addEventListener("click",()=>openDiagnostic(b.dataset.title)));
}
function openDiagnostic(title){
 const d=diagnostics.find(x=>x.title===title);
 openModal(`<span class="eyebrow">Clinical decision support</span><h1 class="modal-title">${d.title}</h1><p>${d.description}</p>${["Assess urgency and stability","Review minimum diagnostic database","Select approved diagnostics","Document and communicate plan","Reassess and update timeline"].map((x,i)=>`<div class="list-item"><span>${i+1}. ${x}</span><span class="badge ${i===0?"warning":"neutral"}">${i===0?"Start here":"View"}</span></div>`).join("")}<p class="safety-note"><strong>Clinical note</strong><span>This prototype is illustrative. Production pathways require current CMO-approved content and safety review.</span></p>`);
}
$("#diagnosticSearch").addEventListener("input",renderDiagnostics);$("#guidedTriageBtn").addEventListener("click",()=>openModal(`<span class="eyebrow">Guided triage</span><h1 class="modal-title">What is the primary concern?</h1><div class="form-grid"><label class="full">Presenting complaint<select><option>Breathing difficulty</option><option>Unable to urinate</option><option>Seizure</option><option>Vomiting</option><option>Red eye</option></select></label><label>Species<select><option>Dog</option><option>Cat</option></select></label><label>Current status<select><option>Stable</option><option>Concerning</option><option>Critical</option></select></label></div><button class="primary" id="triageNext">Show pathway</button>`));

function renderCompetencies(){
 const f=state.competencyFilter,list=competencies.filter(c=>f==="all"||c.status===f);
 const counts=[["Certified",competencies.filter(c=>c.status==="Certified").length],["Practicing",competencies.filter(c=>c.status==="Practicing").length],["Awaiting sign-off",competencies.filter(c=>c.status==="Awaiting Sign-Off").length],["Expiring",competencies.filter(c=>c.status==="Expiring").length]];
 $("#competencyMetrics").innerHTML=counts.map(x=>`<div class="metric-small"><strong>${x[1]}</strong><span>${x[0]}</span></div>`).join("");
 $("#competencyTable").innerHTML=`<div class="competency-head"><span>Competency</span><span>Team member</span><span>Status</span><span>Expiration</span><span></span></div>`+list.map(c=>`<div class="competency-row"><strong>${c.name}</strong><span>${c.owner}<br>${c.role}</span><span class="badge ${c.status==="Certified"?"good":c.status==="Expiring"?"risk":c.status==="Practicing"?"warning":"neutral"}">${c.status}</span><span>${c.expires}</span><button class="secondary competency-open" data-name="${c.name}">Review</button></div>`).join("");
 $$(".competency-open").forEach(b=>b.addEventListener("click",()=>openModal(`<span class="eyebrow">Competency profile</span><h1 class="modal-title">${b.dataset.name}</h1><div class="detail-card"><strong>Evidence</strong><span>Course completion, simulation score, and observed practice.</span></div><div class="detail-card"><strong>Validation criteria</strong><span>Performs consistently using the approved Hannah workflow without prompting.</span></div><button class="primary">Request sign-off</button>`)));
}
$(".filters").addEventListener("click",e=>{if(!e.target.matches("[data-competency-filter]"))return;$$("[data-competency-filter]").forEach(x=>x.classList.remove("active"));e.target.classList.add("active");state.competencyFilter=e.target.dataset.competencyFilter;renderCompetencies()});
$("#newAssessmentBtn").addEventListener("click",()=>assessmentForm());

function renderSimulations(){
 const f=$("#simulationRoleFilter").value;
 let list=simulations.filter(s=>f==="all"||s.role===f);
 if(state.role!=="General Manager"&&f==="all"){const roleList=list.filter(s=>s.role===state.role);if(roleList.length)list=roleList}
 $("#simulationGrid").innerHTML=list.map(s=>`<article class="simulation-card"><div class="card-banner ${s.track}"><span>${s.role}</span><strong>${s.difficulty}</strong></div><div class="card-body"><h2>${s.title}</h2><p>${s.description}</p><div class="card-meta"><span>${s.duration}</span><span>Interactive</span></div><button class="primary simulation-start" data-id="${s.id}">Start simulation</button></div></article>`).join("");
 $$(".simulation-start").forEach(b=>b.addEventListener("click",()=>startSimulation(b.dataset.id)));
}
$("#simulationRoleFilter").addEventListener("change",renderSimulations);
function startSimulation(id){state.currentSim=simulations.find(s=>s.id===id);state.simStep=0;state.simScore=0;switchView("simulationRunner");renderSimStep()}
function renderSimStep(){
 const steps=simulationSteps[state.currentSim.id],step=steps[state.simStep];
 $("#runnerRole").textContent=state.currentSim.role;$("#runnerTitle").textContent=state.currentSim.title;$("#runnerStepText").textContent=`Step ${state.simStep+1} of ${steps.length}`;$("#runnerProgress").style.width=`${state.simStep/steps.length*100}%`;
 $("#casePill").textContent=state.currentSim.difficulty+" scenario";$("#caseHeading").textContent=step.heading;$("#caseText").textContent=step.text;$("#caseDetails").innerHTML=step.details.map(d=>`<div class="detail-card"><strong>Case detail</strong><span>${d}</span></div>`).join("");
 $("#decisionOptions").innerHTML=step.options.map((o,i)=>`<button class="decision-option" data-choice="${i}">${o[0]}</button>`).join("");$("#decisionFeedback").innerHTML="";
 $$("[data-choice]").forEach(b=>b.addEventListener("click",()=>chooseDecision(Number(b.dataset.choice))));
}
function chooseDecision(i){
 const step=simulationSteps[state.currentSim.id][state.simStep],opt=step.options[i];
 $$("[data-choice]").forEach((b,j)=>{b.disabled=true;if(step.options[j][1])b.classList.add("correct");if(j===i&&!opt[1])b.classList.add("wrong")});
 if(opt[1])state.simScore++;
 $("#decisionFeedback").innerHTML=`<div class="feedback"><strong>${opt[1]?"Strong decision":"Consider a safer response"}</strong><p>${opt[2]}</p><button class="primary" id="nextDecision">${state.simStep===simulationSteps[state.currentSim.id].length-1?"Complete simulation":"Continue"}</button></div>`;
 $("#nextDecision").addEventListener("click",()=>{state.simStep++;if(state.simStep>=simulationSteps[state.currentSim.id].length)finishSimulation();else renderSimStep()});
}
function finishSimulation(){
 const total=simulationSteps[state.currentSim.id].length,pct=Math.round(state.simScore/total*100);
 openModal(`<div style="text-align:center"><span class="eyebrow">Simulation complete</span><h1>${state.currentSim.title}</h1><div class="readiness-ring" style="margin:20px auto;color:var(--ink);border-color:var(--line);border-top-color:var(--green)"><strong>${pct}%</strong><span>Simulation score</span></div><p>${pct>=80?"You demonstrated strong decision-making and are progressing toward competency validation.":"Review the coaching and repeat the scenario to strengthen your response."}</p><button class="primary" id="finishReturn">Return to simulations</button></div>`);
 $("#finishReturn").addEventListener("click",()=>{$("#modal").close();switchView("simulations")});
}
$("#exitSimulation").addEventListener("click",()=>switchView("simulations"));

/* Real cutover: pending sign-off requests are sourced from the `sign_offs` table
   (visible to staff via the signoffs_select_own RLS policy's `is_staff()` clause)
   and decided only through the trusted `decide-sign-off` edge function, which
   re-validates reviewer eligibility and prerequisite state server-side (see
   supabase/functions/decide-sign-off/index.ts). No client code writes a
   decision to the sign_offs table directly. */
const soData={items:[],loaded:false,error:null};
async function soLoadPending(){
 const {data,error}=await sb.from("sign_offs").select("id,status,notes,requested_at,evidence_url,competency_id,requester:profiles!sign_offs_user_id_fkey(full_name,email,role,location),lesson:lessons!sign_offs_lesson_id_fkey(title),competency:competencies(title)").eq("status","pending").order("requested_at",{ascending:true});
 soData.error=error?error.message:null;
 soData.items=data||[];
 soData.loaded=!error;
}
function soOpenReview(id){
 const item=soData.items.find(x=>x.id===id);
 if(!item)return;
 const requester=item.requester||{},lesson=item.lesson||{},competency=item.competency||{};
 const who=escapeHtml(requester.full_name||requester.email||"Team member");
 const roleLoc=[requester.role,requester.location].filter(Boolean).map(escapeHtml).join(" • ");
 openModal(`<span class="eyebrow">Competency validation</span><h1 class="modal-title">${escapeHtml(lesson.title||"Lesson")}</h1><p>${who}${roleLoc?" • "+roleLoc:""}</p>${competency.title?`<div class="detail-card"><strong>Competency</strong><span>${escapeHtml(competency.title)}</span></div>`:""}<div class="detail-card"><strong>Requested</strong><span>${csFmtDate(item.requested_at)}</span></div>${item.evidence_url?`<div class="detail-card"><strong>Evidence</strong><span><a href="${escapeHtml(item.evidence_url)}" target="_blank" rel="noopener">View submitted evidence</a></span></div>`:""}<div class="form-grid"><label class="full">Reviewer notes (optional)<textarea id="soNotes" rows="3" placeholder="Add context for this decision"></textarea></label></div><div style="display:flex;gap:10px;margin-top:12px"><button class="primary" id="soApprove">Approve</button><button class="secondary" id="soReject">Reject</button></div>`);
 $("#soApprove").addEventListener("click",()=>void soDecide(item.id,"approved"));
 $("#soReject").addEventListener("click",()=>void soDecide(item.id,"rejected"));
}
async function soDecide(id,decision){
 const notes=$("#soNotes")?.value?.trim()||"";
 const approveBtn=$("#soApprove"),rejectBtn=$("#soReject");
 [approveBtn,rejectBtn].forEach(b=>{if(b)b.disabled=true});
 const actingBtn=decision==="approved"?approveBtn:rejectBtn;
 if(actingBtn)actingBtn.textContent=decision==="approved"?"Approving…":"Rejecting…";
 const {error}=await sb.functions.invoke("decide-sign-off",{body:{sign_off_id:id,decision,notes:notes||undefined}});
 if(error){
  let msg="This decision couldn't be saved. It may have already been decided.";
  try{const body=await error.context?.json?.();if(body?.error)msg=body.error}catch{}
  toast(msg);
  [approveBtn,rejectBtn].forEach(b=>{if(b)b.disabled=false});
  if(approveBtn)approveBtn.textContent="Approve";
  if(rejectBtn)rejectBtn.textContent="Reject";
  return;
 }
 $("#modal").close();
 toast(decision==="approved"?"Sign-off approved":"Sign-off rejected");
 await soLoadPending();
 renderManager();
}

/* Real cutover: Team / Assignments / Compliance tabs are sourced from profiles, lessons,
   courses, lesson_progress, sign_offs, competencies, and assignments (all readable by staff
   via each table's `is_staff()` RLS clause). One batched load feeds all three tabs plus the
   manager metrics strip. job_title and location are not yet populated for any real profile
   (roadmap IAM-003, identity import, is still open), so those fields fall back to
   "Not set" rather than showing fabricated values. */
const mgrData={learners:[],lessons:[],courses:[],progress:[],signoffs:[],assignments:[],competencies:[],loaded:false,error:null};
async function mgrLoadAll(){
 const [P,L,C,PR,SO,AS,CO]=await Promise.all([
  sb.from("profiles").select("id,full_name,email,job_title,location,role").eq("role","learner").order("full_name",{ascending:true}),
  sb.from("lessons").select("id,title,course_id,status").eq("status","published").order("sort_order",{ascending:true}),
  sb.from("courses").select("id,title,status").eq("status","published").order("sort_order",{ascending:true}),
  sb.from("lesson_progress").select("user_id,lesson_id,status"),
  sb.from("sign_offs").select("user_id,status,competency_id,expires_at").eq("status","approved"),
  sb.from("assignments").select("id,user_id,course_id,lesson_id,due_date,created_at,assignee:profiles!assignments_user_id_fkey(full_name,email),lesson:lessons!assignments_lesson_id_fkey(title,course_id),course:courses!assignments_course_id_fkey(title)").order("due_date",{ascending:true}),
  sb.from("competencies").select("id,title,expiry_interval_months").eq("active",true).order("title",{ascending:true})
 ]);
 mgrData.error=(P.error||L.error||C.error||PR.error||SO.error||AS.error||CO.error)?.message||null;
 mgrData.learners=P.data||[];mgrData.lessons=L.data||[];mgrData.courses=C.data||[];mgrData.progress=PR.data||[];mgrData.signoffs=SO.data||[];mgrData.assignments=AS.data||[];mgrData.competencies=CO.data||[];
 mgrData.loaded=!mgrData.error;
}
function mgrTeamRows(){
 const today=new Date(),totalLessons=mgrData.lessons.length;
 return mgrData.learners.map(u=>{
  const completedLessonIds=new Set(mgrData.progress.filter(p=>p.user_id===u.id&&p.status==="completed").map(p=>p.lesson_id));
  const completion=totalLessons?Math.round(100*completedLessonIds.size/totalLessons):0;
  const userAssignments=mgrData.assignments.filter(a=>a.user_id===u.id);
  const overdue=userAssignments.filter(a=>a.due_date&&new Date(a.due_date)<today&&a.lesson_id&&!completedLessonIds.has(a.lesson_id)).length;
  const skills=mgrData.signoffs.filter(s=>s.user_id===u.id).length;
  const status=overdue>=3?"At risk":(overdue>=1||completion<70)?"Attention":"On track";
  const name=u.full_name||u.email||"Team member";
  const initials=name.trim().split(/\s+/).map(w=>w[0]).filter(Boolean).slice(0,2).join("").toUpperCase()||"?";
  return {id:u.id,name,initials,role:u.job_title||"Role not set",location:u.location||"Location not set",completion,overdue,skills,status};
 });
}
function mgrAssignmentGroups(){
 const today=new Date(),groups={};
 mgrData.assignments.forEach(a=>{
  const key=`${a.lesson_id||a.course_id||"none"}|${a.due_date||""}`;
  if(!groups[key])groups[key]={title:a.lesson?.title||a.course?.title||"Untitled",due:a.due_date,rows:[]};
  groups[key].rows.push(a);
 });
 return Object.values(groups).map(g=>{
  const completedCount=g.rows.filter(a=>{
   if(a.lesson_id)return mgrData.progress.some(p=>p.user_id===a.user_id&&p.lesson_id===a.lesson_id&&p.status==="completed");
   if(a.course_id){const lessonIds=mgrData.lessons.filter(l=>l.course_id===a.course_id).map(l=>l.id);return lessonIds.length>0&&lessonIds.every(lid=>mgrData.progress.some(p=>p.user_id===a.user_id&&p.lesson_id===lid&&p.status==="completed"))}
   return false;
  }).length;
  const pct=g.rows.length?Math.round(100*completedCount/g.rows.length):0;
  const overdue=g.due&&new Date(g.due)<today&&pct<100;
  const status=pct>=100?"Completed":overdue?"Overdue":"Active";
  const audience=g.rows.length===1?escapeHtml(g.rows[0].assignee?.full_name||g.rows[0].assignee?.email||"1 team member"):`${g.rows.length} team members`;
  return {title:g.title,audience,due:g.due?csFmtDate(g.due):"No due date",complete:pct+"%",status,rows:g.rows};
 }).sort((a,b)=>(a.due||"").localeCompare(b.due||""));
}
function mgrComplianceRows(){
 const today=new Date(),totalLearners=mgrData.learners.length;
 return mgrData.competencies.map(c=>{
  const approved=mgrData.signoffs.filter(s=>s.competency_id===c.id);
  const currentUserIds=new Set(approved.filter(s=>!s.expires_at||new Date(s.expires_at)>today).map(s=>s.user_id));
  const pctCurrent=totalLearners?Math.round(100*currentUserIds.size/totalLearners):0;
  return {title:c.title,pctCurrent,due:Math.max(totalLearners-currentUserIds.size,0)};
 });
}
function mgrForecastBuckets(){
 const today=new Date(),buckets=[["0–30 days",0,30],["31–60 days",31,60],["61–90 days",61,90]];
 const expiries=mgrData.signoffs.filter(s=>s.expires_at).map(s=>new Date(s.expires_at));
 return buckets.map(([label,lo,hi])=>{
  const days=d=>Math.floor((d-today)/86400000);
  return [label,expiries.filter(d=>days(d)>=lo&&days(d)<=hi).length];
 });
}
function renderManager(){
 const rows=mgrData.loaded?mgrTeamRows():[];
 const avgCompletion=rows.length?Math.round(rows.reduce((s,t)=>s+t.completion,0)/rows.length):0;
 const totalOverdue=rows.reduce((s,t)=>s+t.overdue,0);
 const renewalsDue=mgrData.loaded?mgrForecastBuckets()[0][1]:0;
 const metrics=[["Team completion",mgrData.loaded?avgCompletion+"%":"—","Across all team members"],["Overdue",mgrData.loaded?String(totalOverdue):"—","Needs follow-up"],["Sign-offs pending",soData.loaded?String(soData.items.length):"—","Awaiting facilitator review"],["Renewals due",mgrData.loaded?String(renewalsDue):"—","Next 30 days"]];
 $("#managerMetrics").innerHTML=metrics.map(m=>`<article class="metric"><span>${m[0]}</span><strong>${m[1]}</strong><small>${m[2]}</small></article>`).join("");
 if(state.managerTab==="team"){
  if(!mgrData.loaded){
   $("#managerContent").innerHTML=`<p class="cs-empty">${mgrData.error?escapeHtml(mgrData.error):"Loading team data…"}</p>`;
  } else {
   $("#managerContent").innerHTML=rows.length?`<div class="manager-team-grid">${rows.map(t=>`<article class="team-card"><div class="team-head"><div class="team-avatar">${escapeHtml(t.initials)}</div><div><strong>${escapeHtml(t.name)}</strong><span>${escapeHtml(t.role)} • ${escapeHtml(t.location)}</span></div></div><div class="team-stats"><div class="team-stat"><strong>${t.completion}%</strong><span>Complete</span></div><div class="team-stat"><strong>${t.overdue}</strong><span>Overdue</span></div><div class="team-stat"><strong>${t.skills}</strong><span>Skills</span></div></div><div class="progress"><span style="width:${t.completion}%"></span></div><div class="card-footer"><span class="badge ${t.status==="On track"?"good":t.status==="At risk"?"risk":"warning"}">${t.status}</span><button class="secondary profile-open" data-id="${t.id}">Open profile</button></div></article>`).join("")}</div>`:'<p class="cs-empty">No learner accounts found yet.</p>';
   $$(".profile-open").forEach(b=>b.addEventListener("click",()=>openProfile(b.dataset.id)));
  }
 } else if(state.managerTab==="assignments"){
  if(!mgrData.loaded){
   $("#managerContent").innerHTML=`<p class="cs-empty">${mgrData.error?escapeHtml(mgrData.error):"Loading assignments…"}</p>`;
  } else {
   const groups=mgrAssignmentGroups();
   $("#managerContent").innerHTML=groups.length?`<div class="assignment-table"><div class="assignment-head"><span>Assignment</span><span>Audience</span><span>Due</span><span>Complete</span><span>Status</span><span></span></div>${groups.map((a,i)=>`<div class="assignment-row"><strong>${escapeHtml(a.title)}</strong><span>${a.audience}</span><span>${a.due}</span><span>${a.complete}</span><span class="badge ${a.status==="Completed"?"good":a.status==="Overdue"?"risk":"warning"}">${a.status}</span><button class="secondary asg-manage" data-idx="${i}">Manage</button></div>`).join("")}</div>`:'<p class="cs-empty">No assignments yet. Use “Assign learning” to create one.</p>';
   $$(".asg-manage").forEach(b=>b.addEventListener("click",()=>{
    const g=groups[Number(b.dataset.idx)];
    if(!g)return;
    openModal(`<span class="eyebrow">Assignment</span><h1 class="modal-title">${escapeHtml(g.title)}</h1><p>Due ${g.due}</p>${g.rows.map(r=>{
     const who=escapeHtml(r.assignee?.full_name||r.assignee?.email||"Team member");
     const done=r.lesson_id?mgrData.progress.some(p=>p.user_id===r.user_id&&p.lesson_id===r.lesson_id&&p.status==="completed"):false;
     return `<div class="list-item"><span>${who}</span><span class="badge ${done?"good":"warning"}">${done?"Completed":"In progress"}</span></div>`;
    }).join("")}`);
   }));
  }
 } else if(state.managerTab==="approvals"){
  const soPanel=!soData.loaded?`<p class="cs-empty">${soData.error?escapeHtml(soData.error):"Loading sign-off requests…"}</p>`:(soData.items.length?soData.items.map(it=>{
    const requester=it.requester||{},lesson=it.lesson||{};
    return `<div class="list-item"><div><strong>${escapeHtml(lesson.title||"Lesson")}</strong><span>${escapeHtml(requester.full_name||requester.email||"Team member")} • requested ${csFmtDate(it.requested_at)}</span></div><button class="primary so-review" data-id="${it.id}">Review</button></div>`;
   }).join(""):'<p class="cs-empty">No sign-offs are waiting for review.</p>');
  $("#managerContent").innerHTML=`<div class="approval-grid"><section class="panel"><h2>Competency validations</h2>${soPanel}</section><section class="panel"><h2>Content approvals</h2>${csDraftLessons().map(l=>`<div class="list-item"><div><strong>${escapeHtml(l.title)}</strong><span>Lesson • Draft</span></div><button class="primary cs-review-draft" data-lesson-id="${l.id}">Review</button></div>`).join("")||'<p class="cs-empty">No lessons are awaiting review.</p>'}</section></div>`;
  $$(".cs-review-draft").forEach(b=>b.addEventListener("click",()=>csEditLesson(b.dataset.lessonId)));
  $$(".so-review").forEach(b=>b.addEventListener("click",()=>soOpenReview(b.dataset.id)));
 } else {
  if(!mgrData.loaded){
   $("#managerContent").innerHTML=`<p class="cs-empty">${mgrData.error?escapeHtml(mgrData.error):"Loading compliance data…"}</p>`;
  } else {
   const rows=mgrComplianceRows(),forecast=mgrForecastBuckets();
   $("#managerContent").innerHTML=`<div class="compliance-grid"><section class="panel"><h2>Requirements</h2>${rows.length?rows.map(r=>`<div class="list-item"><div><strong>${escapeHtml(r.title)}</strong><span>${r.pctCurrent}% current</span></div><span class="badge ${r.pctCurrent>=90?"good":r.pctCurrent>=70?"warning":"risk"}">${r.due} due</span></div>`).join(""):'<p class="cs-empty">No compliance requirements have been defined yet.</p>'}</section><section class="panel"><h2>90-day forecast</h2>${forecast.map(f=>`<div class="list-item"><span>${f[0]}</span><strong>${f[1]}</strong></div>`).join("")}</section></div>`;
  }
 }
}
$("#managerTabs").addEventListener("click",e=>{if(!e.target.matches(".chip"))return;$$("#managerTabs .chip").forEach(x=>x.classList.remove("active"));e.target.classList.add("active");state.managerTab=e.target.dataset.managerTab;renderManager()});
function openProfile(id){
 const t=mgrTeamRows().find(x=>x.id===id);
 if(!t)return;
 openModal(`<span class="eyebrow">${escapeHtml(t.role)}</span><h1 class="modal-title">${escapeHtml(t.name)}</h1><p>${escapeHtml(t.location)}</p><div class="form-grid"><div><strong>Completion</strong><p>${t.completion}%</p></div><div><strong>Validated skills</strong><p>${t.skills}</p></div><div><strong>Overdue</strong><p>${t.overdue}</p></div><div><strong>Status</strong><p>${t.status}</p></div></div><button class="primary" id="assignFromProfile">Assign learning</button>`);
 $("#assignFromProfile").addEventListener("click",()=>{$("#modal").close();assignmentForm(t.id)});
}
$("#createAssignmentBtn").addEventListener("click",()=>assignmentForm());
/* Real cutover: assignments are sourced from and written to the `assignments` table
   (assignments_select_own / assignments_write_staff RLS: staff see and create all rows).
   Role-based and location-based audiences are intentionally omitted from this form until
   staff job_title/location import (roadmap IAM-003) is complete — today those columns are
   unpopulated for every real profile, so a role/location filter would silently match zero
   people. Only "one team member" and "all team members" are wired to real recipients. */
function assignmentForm(prefillUserId){
 const lessonOptions=mgrData.lessons.map(l=>{const c=mgrData.courses.find(x=>x.id===l.course_id);return `<option value="${l.id}">${escapeHtml(c?c.title+" — ":"")}${escapeHtml(l.title)}</option>`}).join("");
 const learnerOptions=mgrData.learners.map(u=>`<option value="${u.id}" ${u.id===prefillUserId?"selected":""}>${escapeHtml(u.full_name||u.email)}</option>`).join("");
 const dueDefault=new Date(Date.now()+14*86400000).toISOString().slice(0,10);
 openModal(`<span class="eyebrow">Manager workflow</span><h1 class="modal-title">Create assignment</h1><div class="form-grid"><label class="full">Learning content<select id="asgLesson">${lessonOptions||'<option value="">No published lessons available</option>'}</select></label><label>Assign to<select id="asgAudience"><option value="individual">One team member</option><option value="all">All team members</option></select></label><label id="asgIndividualWrap">Team member<select id="asgLearner">${learnerOptions||'<option value="">No learners found</option>'}</select></label><label>Due date<input type="date" id="asgDue" value="${dueDefault}"></label><label class="full">Manager message<textarea id="asgNote" rows="3" placeholder="Why is this learning being assigned?"></textarea></label></div><button class="primary" id="saveAssignment">Create assignment</button>`);
 $("#asgAudience").addEventListener("change",()=>{$("#asgIndividualWrap").style.display=$("#asgAudience").value==="individual"?"":"none"});
 $("#saveAssignment").addEventListener("click",()=>void mgrCreateAssignment());
}
async function mgrCreateAssignment(){
 const lessonId=$("#asgLesson")?.value;
 if(!lessonId){toast("Choose learning content to assign");return}
 const audience=$("#asgAudience")?.value,due=$("#asgDue")?.value||null;
 let targets=[];
 if(audience==="all")targets=mgrData.learners.map(u=>u.id);
 else{const uid=$("#asgLearner")?.value;if(!uid){toast("Choose a team member");return}targets=[uid]}
 if(!targets.length){toast("No matching team members to assign");return}
 const btn=$("#saveAssignment");if(btn){btn.disabled=true;btn.textContent="Creating…"}
 const rows=targets.map(uid=>({user_id:uid,lesson_id:lessonId,due_date:due,assigned_by:hlsAuth.user.id}));
 const {error}=await sb.from("assignments").insert(rows);
 if(error){
  toast("Couldn't create the assignment. Please try again.");
  if(btn){btn.disabled=false;btn.textContent="Create assignment"}
  return;
 }
 $("#modal").close();
 toast(targets.length>1?`Assignment created for ${targets.length} team members`:"Assignment created");
 await mgrLoadAll();
 renderManager();
}
function assessmentForm(){openModal(`<span class="eyebrow">Competency validation</span><h1 class="modal-title">New assessment</h1><div class="form-grid"><label>Team member<select>${team.map(t=>`<option>${t.name}</option>`).join("")}</select></label><label>Competency<select>${competencies.map(c=>`<option>${c.name}</option>`).join("")}</select></label><label>Status<select><option>Practicing</option><option>Awaiting Sign-Off</option><option>Certified</option><option>Needs Practice</option></select></label><label>Evidence type<select><option>Observed practice</option><option>Simulation</option><option>Skills lab</option><option>Document upload</option></select></label><label class="full">Notes<textarea rows="4"></textarea></label></div><button class="primary" id="saveAssessment">Save assessment</button>`);$("#saveAssessment").addEventListener("click",()=>{$("#modal").close();toast("Assessment saved")})}

function renderReports(){
 const reports=["Executive Learning Summary","Compliance Audit","Role Readiness","Simulation Performance","Assignment Completion","Academy Progress"];
 $("#reportGrid").innerHTML=reports.map(r=>`<article class="report-card"><div class="report-icon">▦</div><h2>${r}</h2><p>Filter by location, role, manager, Academy, and date range.</p><button class="secondary run-report" data-report="${r}">Run report</button></article>`).join("");
 $$(".run-report").forEach(b=>b.addEventListener("click",()=>toast(`${b.dataset.report} generated`)));
 const vals=[66,71,74,78,82,87],months=["Feb","Mar","Apr","May","Jun","Jul"];
 $("#trendChart").innerHTML=vals.map((v,i)=>`<div class="trend-column"><div class="trend-bar" style="height:${v*2.15}px"></div><strong>${v}%</strong><span>${months[i]}</span></div>`).join("");
}
$("#scheduleReportBtn").addEventListener("click",()=>openModal(`<span class="eyebrow">Automated reporting</span><h1 class="modal-title">Schedule report</h1><div class="form-grid"><label>Report<select><option>Executive Learning Summary</option><option>Compliance Audit</option><option>Role Readiness</option></select></label><label>Frequency<select><option>Weekly</option><option>Monthly</option><option>Quarterly</option></select></label><label class="full">Recipients<input placeholder="Email addresses"></label></div><button class="primary" id="saveReport">Schedule</button>`));

/* Locations, Role architecture, and Security & governance cards are wired to real tables
   (`locations`, `profiles.role`, `audit_log`, `courses`/`course_versions`, `sign_offs`).
   Role set is the 4 system roles enforced by the profiles_role_check constraint today
   (learner/facilitator/manager/administrator) — the broader D-03 role list is a roadmap
   candidate, not yet ratified, so it is intentionally not introduced here.
   The guardrails listed in Security & governance mirror real, already-deployed database
   triggers (prevent_role_self_escalation, protect_profile_privileged_fields) and the
   audit_log_select_admin RLS policy — nothing there is illustrative copy.
   Assignment automations remains illustrative pending an email/notification integration
   (roadmap ADM-001) — no connector is currently available to send the reminders it lists. */
const ROLE_LABELS={learner:"Learner",facilitator:"Facilitator",manager:"Manager",administrator:"Administrator"};
const adminData={locations:[],loaded:false,error:null,profiles:[],profilesLoaded:false,profilesError:null,auditLog:[],auditLoaded:false,auditError:null,courseStatuses:[],versionStatuses:[],signOffStatuses:[]};
async function adminLoadAll(){
 const [locRes,profRes,auditRes,courseRes,versionRes,signRes]=await Promise.all([
  sb.from("locations").select("id,name,code,market,active").order("name",{ascending:true}),
  sb.from("profiles").select("id,full_name,email,role,active,employee_id,job_title,location").order("full_name",{ascending:true}),
  sb.from("audit_log").select("id,occurred_at,action,entity_type,before_state,after_state,actor:profiles(full_name,email)").order("occurred_at",{ascending:false}).limit(8),
  sb.from("courses").select("status"),
  sb.from("course_versions").select("status"),
  sb.from("sign_offs").select("status")
 ]);
 adminData.error=locRes.error?.message||null;
 adminData.locations=locRes.data||[];
 adminData.loaded=!adminData.error;
 adminData.profilesError=profRes.error?.message||null;
 adminData.profiles=profRes.data||[];
 adminData.profilesLoaded=!adminData.profilesError;
 adminData.auditError=auditRes.error?.message||null;
 adminData.auditLog=auditRes.data||[];
 adminData.auditLoaded=!adminData.auditError;
 adminData.courseStatuses=(courseRes.data||[]).map(c=>c.status);
 adminData.versionStatuses=(versionRes.data||[]).map(v=>v.status);
 adminData.signOffStatuses=(signRes.data||[]).map(s=>s.status);
}
function auditRowSummary(row){
 const actorName=row.actor?(row.actor.full_name||row.actor.email):"System";
 const when=new Date(row.occurred_at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
 const b=row.before_state||{},a=row.after_state||{};
 let text;
 if(row.action==="profile_role_or_status_change"){
  const parts=[];
  if(b.role!==a.role)parts.push(`role ${ROLE_LABELS[b.role]||b.role||"—"} → ${ROLE_LABELS[a.role]||a.role||"—"}`);
  if(b.active!==a.active)parts.push(a.active?"reactivated":"deactivated");
  text=`Changed a team member's ${parts.join(", ")||"profile"}`;
 } else if(row.action==="sign_off_decision"){
  text=`Marked a competency sign-off as ${a.status||"updated"}`;
 } else if(row.action==="certificate_issued"){
  text="Issued a certificate";
 } else {
  text=row.action.replace(/_/g," ");
 }
 return `<div class="list-item"><div><strong>${escapeHtml(actorName)}</strong><span>${escapeHtml(text)}</span></div><span class="badge neutral">${escapeHtml(when)}</span></div>`;
}
function renderSecurityCard(){
 const guardrails=[
  "Only administrators can change a team member's role — enforced at the database level, independent of this screen.",
  "Only administrators can change a profile's location, manager, job title, employee ID, or active status.",
  "Role changes, sign-off decisions, and certificate issuance are written to the audit log automatically."
 ];
 const guardrailBody=`<ul style="margin:0 0 4px 18px;padding:0;color:var(--ink);font-size:13px;line-height:1.55">${guardrails.map(g=>`<li style="margin-bottom:6px">${escapeHtml(g)}</li>`).join("")}</ul>`;
 const auditBody=!adminData.auditLoaded?`<p class="cs-empty">${adminData.auditError?escapeHtml(adminData.auditError):"Loading audit log…"}</p>`:(adminData.auditLog.length?adminData.auditLog.map(auditRowSummary).join(""):'<p class="cs-empty">No audited actions recorded yet.</p>');
 const publishedCourses=adminData.courseStatuses.filter(s=>s==="published").length;
 const pendingVersions=adminData.versionStatuses.filter(s=>s&&s!=="published").length;
 const pendingSignOffs=adminData.signOffStatuses.filter(s=>s==="pending").length;
 const approvalNote=adminData.versionStatuses.length?`${pendingVersions} version${pendingVersions===1?"":"s"} awaiting review, ${publishedCourses} published course${publishedCourses===1?"":"s"} live.`:`All ${publishedCourses} published course${publishedCourses===1?"":"s"} went live directly — staged review (draft → learning review → clinical review → approved) will appear here once a course version enters that workflow. ${pendingSignOffs} competency sign-off${pendingSignOffs===1?"":"s"} currently pending separately.`;
 return `<section class="panel span-2"><h2>Security &amp; governance</h2><p style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;font-weight:850;margin:14px 0 6px">Active guardrails</p>${guardrailBody}<p style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;font-weight:850;margin:14px 0 6px">Recent audit log</p>${auditBody}<p style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;font-weight:850;margin:14px 0 6px">Content approval routing</p><p style="color:var(--ink);font-size:13px;line-height:1.55;margin:0">${escapeHtml(approvalNote)}</p><p style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;font-weight:850;margin:14px 0 6px">Retention policy</p><p style="color:var(--ink);font-size:13px;line-height:1.55;margin:0">No retention or legal-hold schedule has been configured yet. Per roadmap decision D-11, this requires a written retention schedule and legal-hold process, ratified by leadership, before it can be enforced.</p></section>`;
}
function renderAdmin(){
 const staticCards=[
  ["Assignment automations",["Assign Foundations to new hires","Enroll Academy when role changes","Send expiration reminders","Send manager overdue digest"]]
 ];
 const renderStatic=(c,isToggle)=>`<section class="panel"><h2>${c[0]}</h2>${c[1].map((x,i)=>isToggle?`<div class="setting-row"><div><strong>${x}</strong><span>${i<3?"Enabled":"Optional"}</span></div><label class="switch"><input type="checkbox" ${i<3?"checked":""}><span></span></label></div>`:`<div class="setting-row"><div><strong>${x}</strong><span>Active configuration</span></div><button class="secondary">Configure</button></div>`).join("")}</section>`;
 const roleSelectStyle="border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px;font-size:12px";
 const roleCounts=adminData.profiles.reduce((acc,p)=>{acc[p.role]=(acc[p.role]||0)+1;return acc},{});
 const roleSummary=Object.keys(ROLE_LABELS).map(r=>`${roleCounts[r]||0} ${ROLE_LABELS[r]}${(roleCounts[r]||0)===1?"":"s"}`).join(" • ");
 const roleBody=!adminData.profilesLoaded?`<p class="cs-empty">${adminData.profilesError?escapeHtml(adminData.profilesError):"Loading team roles…"}</p>`:(adminData.profiles.length?adminData.profiles.map(p=>`<div class="list-item"><div><strong>${escapeHtml(p.full_name||p.email)}${p.active===false?" (Inactive)":""}</strong><span>${escapeHtml(p.email)}</span></div><div class="cs-row-actions"><select class="admin-role-select" data-id="${p.id}" data-current="${p.role}" style="${roleSelectStyle}">${Object.keys(ROLE_LABELS).map(r=>`<option value="${r}" ${p.role===r?"selected":""}>${ROLE_LABELS[r]}</option>`).join("")}</select><button class="admin-user-edit" data-id="${p.id}">Edit</button><button class="${p.active!==false?"cs-danger admin-user-toggle":"admin-user-toggle"}" data-id="${p.id}" data-active="${p.active!==false}">${p.active!==false?"Deactivate":"Activate"}</button><button class="cs-danger admin-user-delete" data-id="${p.id}">Delete</button></div></div>`).join(""):'<p class="cs-empty">No team members found.</p>');
 const roleCard=`<section class="panel"><div class="section-head"><h2>Role architecture</h2><button class="secondary" id="adminInviteBtn">Invite team member</button></div><p style="color:var(--muted);font-size:12px;margin:0 0 12px">${roleSummary}</p>${roleBody}</section>`;
 const locBody=!adminData.loaded?`<p class="cs-empty">${adminData.error?escapeHtml(adminData.error):"Loading locations…"}</p>`:(adminData.locations.length?adminData.locations.map(l=>`<div class="list-item"><div><strong>${escapeHtml(l.name)}${l.active?"":" (Inactive)"}</strong><span>${escapeHtml(l.code)}${l.market?" • "+escapeHtml(l.market):""}</span></div><div class="cs-row-actions"><span class="badge ${l.active?"good":"neutral"}">${l.active?"Active":"Inactive"}</span><button class="admin-loc-edit" data-id="${l.id}">Edit</button><button class="${l.active?"cs-danger admin-loc-toggle":"admin-loc-toggle"}" data-id="${l.id}" data-active="${l.active}">${l.active?"Deactivate":"Activate"}</button></div></div>`).join(""):'<p class="cs-empty">No locations yet. Use “Add location” to create one.</p>');
 const locCard=`<section class="panel"><div class="section-head"><h2>Locations</h2><button class="secondary" id="adminAddLocationBtn">Add location</button></div>${locBody}</section>`;
 $("#adminGrid").innerHTML=roleCard+renderStatic(staticCards[0],true)+locCard+renderSecurityCard();
 $("#adminInviteBtn")?.addEventListener("click",()=>inviteForm());
 $("#adminAddLocationBtn")?.addEventListener("click",()=>locationForm());
 $$(".admin-loc-edit").forEach(b=>b.addEventListener("click",()=>locationForm(b.dataset.id)));
 $$(".admin-loc-toggle").forEach(b=>b.addEventListener("click",()=>void adminToggleLocation(b.dataset.id,b.dataset.active==="true")));
 $$(".admin-role-select").forEach(sel=>sel.addEventListener("change",()=>void adminUpdateRole(sel)));
 $$(".admin-user-edit").forEach(b=>b.addEventListener("click",()=>editUserForm(b.dataset.id)));
 $$(".admin-user-toggle").forEach(b=>b.addEventListener("click",()=>void adminToggleUserActive(b.dataset.id,b.dataset.active==="true")));
 $$(".admin-user-delete").forEach(b=>b.addEventListener("click",()=>void adminDeleteUserConfirm(b.dataset.id)));
}
async function adminUpdateRole(sel){
 const id=sel.dataset.id,previous=sel.dataset.current,next=sel.value;
 if(next===previous)return;
 if(previous==="administrator"&&next!=="administrator"){
  const otherAdmins=adminData.profiles.filter(p=>p.id!==id&&p.role==="administrator").length;
  if(otherAdmins===0){toast("Can't remove the last administrator");sel.value=previous;return}
 }
 sel.disabled=true;
 const {error}=await sb.from("profiles").update({role:next}).eq("id",id);
 sel.disabled=false;
 if(error){toast("Couldn't update the role. Please try again.");sel.value=previous;return}
 toast(`Role updated to ${ROLE_LABELS[next]}`);
 await adminLoadAll();
 renderAdmin();
}
function locationForm(locationId){
 const loc=locationId?adminData.locations.find(l=>l.id===locationId):null;
 openModal(`<span class="eyebrow">Administration</span><h1 class="modal-title">${loc?"Edit location":"Add location"}</h1><div class="form-grid"><label>Name<input id="locName" value="${loc?escapeHtml(loc.name):""}" placeholder="e.g. Portland"></label><label>Code<input id="locCode" value="${loc?escapeHtml(loc.code):""}" placeholder="e.g. HE1"></label><label class="full">Market (optional)<input id="locMarket" value="${loc&&loc.market?escapeHtml(loc.market):""}" placeholder="e.g. Portland, OR metro"></label></div><button class="primary" id="saveLocation">${loc?"Save changes":"Add location"}</button>`);
 $("#saveLocation").addEventListener("click",()=>void adminSaveLocation(locationId));
}
async function adminSaveLocation(locationId){
 const name=$("#locName")?.value.trim(),code=$("#locCode")?.value.trim(),market=$("#locMarket")?.value.trim()||null;
 if(!name||!code){toast("Enter a name and code");return}
 const btn=$("#saveLocation");if(btn){btn.disabled=true;btn.textContent="Saving…"}
 const {error}=locationId?await sb.from("locations").update({name,code,market}).eq("id",locationId):await sb.from("locations").insert({name,code,market});
 if(error){
  toast(error.code==="23505"?"That location code is already in use":"Couldn't save the location. Please try again.");
  if(btn){btn.disabled=false;btn.textContent=locationId?"Save changes":"Add location"}
  return;
 }
 $("#modal").close();
 toast(locationId?"Location updated":"Location added");
 await adminLoadAll();
 renderAdmin();
}
async function adminToggleLocation(id,currentlyActive){
 const {error}=await sb.from("locations").update({active:!currentlyActive}).eq("id",id);
 if(error){toast("Couldn't update the location. Please try again.");return}
 toast(!currentlyActive?"Location activated":"Location deactivated");
 await adminLoadAll();
 renderAdmin();
}
function inviteForm(){
 const activeLocations=adminData.locations.filter(l=>l.active);
 const roleOptions=Object.keys(ROLE_LABELS).map(r=>`<option value="${r}" ${r==="learner"?"selected":""}>${ROLE_LABELS[r]}</option>`).join("");
 const locOptions=`<option value="">No location</option>`+activeLocations.map(l=>`<option value="${escapeHtml(l.code)}">${escapeHtml(l.name)}</option>`).join("");
 openModal(`<span class="eyebrow">Administration</span><h1 class="modal-title">Invite team member</h1><div class="form-grid"><label class="full">Email<input id="inviteEmail" type="email" placeholder="name@hannahpethospital.com"></label><label>Full name<input id="inviteName" placeholder="e.g. Jordan Alvarez"></label><label>Initial role<select id="inviteRole" style="border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px;font-size:12px">${roleOptions}</select></label><label>Employee ID (optional)<input id="inviteEmployeeId" placeholder="e.g. 10234"></label><label>Job title (optional)<input id="inviteJobTitle" placeholder="e.g. Veterinary Technician"></label><label>Location (optional)<select id="inviteLocation" style="border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px;font-size:12px">${locOptions}</select></label></div><p style="color:var(--muted);font-size:12px;margin:10px 0 0">Sends a real invite email with a secure sign-in link. Only administrators can send invites.</p><button class="primary" id="sendInvite" style="margin-top:12px">Send invite</button>`);
 $("#sendInvite").addEventListener("click",()=>void adminSendInvite());
}
async function adminSendInvite(){
 const email=$("#inviteEmail")?.value.trim().toLowerCase();
 const full_name=$("#inviteName")?.value.trim();
 const role=$("#inviteRole")?.value;
 const employee_id=$("#inviteEmployeeId")?.value.trim();
 const job_title=$("#inviteJobTitle")?.value.trim();
 const location_code=$("#inviteLocation")?.value;
 if(!email||!email.includes("@")){toast("Enter a valid email address");return}
 const btn=$("#sendInvite");if(btn){btn.disabled=true;btn.textContent="Sending…"}
 const {data,error}=await sb.functions.invoke("invite-user",{body:{email,full_name,role,employee_id,job_title,location_code}});
 if(btn){btn.disabled=false;btn.textContent="Send invite"}
 if(error||data?.error){toast(data?.error||error?.message||"Couldn't send the invite. Please try again.");return}
 if(data?.warning){toast(data.warning);}else{toast(`Invite sent to ${email}`);}
 $("#modal").close();
 await adminLoadAll();
 renderAdmin();
}
function editUserForm(userId){
 const p=adminData.profiles.find(x=>x.id===userId);
 if(!p){toast("Couldn't find that team member.");return}
 const activeLocations=adminData.locations.filter(l=>l.active);
 const locOptions=`<option value="">No location</option>`+activeLocations.map(l=>`<option value="${escapeHtml(l.code)}" ${p.location===l.code?"selected":""}>${escapeHtml(l.name)}</option>`).join("");
 openModal(`<span class="eyebrow">Administration</span><h1 class="modal-title">Edit team member</h1><div class="form-grid"><label class="full">Email<input id="editEmail" type="email" value="${escapeHtml(p.email||"")}"></label><label>Full name<input id="editName" value="${escapeHtml(p.full_name||"")}" placeholder="e.g. Jordan Alvarez"></label><label>Employee ID (optional)<input id="editEmployeeId" value="${escapeHtml(p.employee_id||"")}" placeholder="e.g. 10234"></label><label>Job title (optional)<input id="editJobTitle" value="${escapeHtml(p.job_title||"")}" placeholder="e.g. Veterinary Technician"></label><label>Location (optional)<select id="editLocation" style="border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px;font-size:12px">${locOptions}</select></label></div><p style="color:var(--muted);font-size:12px;margin:10px 0 0">Changing the email updates their sign-in address immediately — they'll need to use the new address next time they log in. Role is changed from the dropdown on the Role architecture list.</p><button class="primary" id="saveUser" style="margin-top:12px">Save changes</button>`);
 $("#saveUser").addEventListener("click",()=>void adminSaveUser(userId));
}
async function adminSaveUser(userId){
 const full_name=$("#editName")?.value.trim();
 const email=$("#editEmail")?.value.trim().toLowerCase();
 const employee_id=$("#editEmployeeId")?.value.trim();
 const job_title=$("#editJobTitle")?.value.trim();
 const location_code=$("#editLocation")?.value;
 if(!email||!email.includes("@")){toast("Enter a valid email address");return}
 const btn=$("#saveUser");if(btn){btn.disabled=true;btn.textContent="Saving…"}
 const {data,error}=await sb.functions.invoke("manage-user",{body:{action:"update",user_id:userId,full_name,email,employee_id,job_title,location_code}});
 if(btn){btn.disabled=false;btn.textContent="Save changes"}
 if(error||data?.error){toast(data?.error||error?.message||"Couldn't save changes. Please try again.");return}
 $("#modal").close();
 toast("Team member updated");
 await adminLoadAll();
 renderAdmin();
}
async function adminDoToggleActive(userId,currentlyActive){
 const {data,error}=await sb.functions.invoke("manage-user",{body:{action:"set_active",user_id:userId,active:!currentlyActive}});
 if(error||data?.error){toast(data?.error||error?.message||"Couldn't update the account. Please try again.");return}
 toast(!currentlyActive?"Account reactivated":"Account deactivated");
 await adminLoadAll();
 renderAdmin();
}
function adminToggleUserActive(userId,currentlyActive){
 const p=adminData.profiles.find(x=>x.id===userId);
 const label=p?escapeHtml(p.full_name||p.email):"this team member";
 if(!currentlyActive){void adminDoToggleActive(userId,currentlyActive);return}
 openModal(`<span class="eyebrow">Administration</span><h1 class="modal-title">Deactivate team member?</h1><p>Deactivate ${label}? They'll immediately lose the ability to sign in. This is reversible — you can reactivate them at any time, and their training history is kept.</p><div style="display:flex;gap:10px;margin-top:16px"><button class="primary" id="confirmDeactivate">Deactivate</button><button class="secondary" id="cancelDeactivate">Cancel</button></div>`);
 $("#confirmDeactivate")?.addEventListener("click",()=>{$("#modal").close();void adminDoToggleActive(userId,currentlyActive)});
 $("#cancelDeactivate")?.addEventListener("click",()=>$("#modal").close());
}
async function adminDoDeleteUser(userId){
 const {data,error}=await sb.functions.invoke("manage-user",{body:{action:"delete",user_id:userId}});
 if(error||data?.error){toast(data?.error||error?.message||"Couldn't delete the account. Please try again.");return}
 toast("Team member deleted");
 await adminLoadAll();
 renderAdmin();
}
function adminDeleteUserConfirm(userId){
 const p=adminData.profiles.find(x=>x.id===userId);
 const label=p?escapeHtml(p.full_name||p.email):"this team member";
 openModal(`<span class="eyebrow">Administration</span><h1 class="modal-title">Delete team member?</h1><p>This permanently deletes ${label}'s account and all of their training history. This CANNOT be undone.</p><label class="full">Type DELETE to confirm<input id="deleteConfirmInput" placeholder="DELETE" autocomplete="off"></label><div style="display:flex;gap:10px;margin-top:16px"><button class="primary" id="confirmDelete" disabled>Delete permanently</button><button class="secondary" id="cancelDelete">Cancel</button></div>`);
 const input=$("#deleteConfirmInput"),btn=$("#confirmDelete");
 input?.addEventListener("input",()=>{if(btn)btn.disabled=input.value.trim()!=="DELETE"});
 input?.focus();
 btn?.addEventListener("click",()=>{if(input?.value.trim()!=="DELETE")return;$("#modal").close();void adminDoDeleteUser(userId)});
 $("#cancelDelete")?.addEventListener("click",()=>$("#modal").close());
}

const searchIndex=[
 ...resources.map(x=>({title:x.title,type:"Knowledge Base",view:"knowledge"})),
 ...courses.map(x=>({title:x.title,type:"Course",view:"learning"})),
 ...diagnostics.map(x=>({title:x.title,type:"Diagnostic Pathway",view:"diagnostics"})),
 ...competencies.map(x=>({title:x.name,type:"Competency",view:"competencies"})),
 ...simulations.map(x=>({title:x.title,type:"Simulation",view:"simulations"}))
];
$("#globalSearch").addEventListener("input",e=>{
 const q=e.target.value.toLowerCase(),results=q?searchIndex.filter(x=>x.title.toLowerCase().includes(q)).slice(0,7):[];
 $("#globalResults").innerHTML=results.map(r=>`<button class="search-result" data-view="${r.view}"><strong>${r.title}</strong><span>${r.type}</span></button>`).join("");
 $("#globalResults").classList.toggle("open",results.length>0);
 $$(".search-result").forEach(b=>b.addEventListener("click",()=>{$("#globalSearch").value="";$("#globalResults").classList.remove("open");switchView(b.dataset.view)}));
});
document.addEventListener("click",e=>{if(!e.target.closest(".global-search-wrap"))$("#globalResults").classList.remove("open")});

$("#themeBtn").addEventListener("click",()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;$("#themeBtn").textContent=n==="dark"?"☀":"☾"});
$("#profileBtn").addEventListener("click",()=>{
 const p=hlsAuth.profile;
 const name=p?.full_name||hlsAuth.user?.email||"Signed-in user";
 const sub=[p?.job_title,p?.location].filter(Boolean).join(" — ")||hlsAuth.user?.email||"";
 openModal(`<span class="eyebrow">User profile</span><h1 class="modal-title">${escapeHtml(name)}</h1><p>${escapeHtml(sub)}</p><div class="detail-card"><strong>Account role</strong><span>${escapeHtml(currentRole())}</span></div><div class="detail-card"><strong>Signed in as</strong><span>${escapeHtml(hlsAuth.user?.email||"—")}</span></div><button class="secondary" id="logoutBtn">Log out</button>`);
 $("#logoutBtn").addEventListener("click",async()=>{$("#modal").close();await sb.auth.signOut();showAuthGate();toast("Signed out")});
});
$("#modalClose").addEventListener("click",()=>modal.close());

const notifications=[
 ["Competency review ready","Sofia Ramirez requested sign-off for Urgent Call Triage."],
 ["Assignment overdue","Three HE2 ER assignments require follow-up."],
 ["Content awaiting approval","Membership Enrollment Accuracy is ready for review."],
 ["Renewal approaching","Six CPR or Radiation Safety renewals are due within 30 days."]
];
$("#notificationList").innerHTML=notifications.map(n=>`<div class="notification-item"><strong>${n[0]}</strong><span>${n[1]}</span></div>`).join("");
function toggleNotifications(open){$("#notificationDrawer").classList.toggle("open",open);$("#overlay").classList.toggle("open",open)}
$("#notificationBtn").addEventListener("click",()=>toggleNotifications(true));$("#closeNotifications").addEventListener("click",()=>toggleNotifications(false));$("#overlay").addEventListener("click",()=>toggleNotifications(false));

/* ===== Content Studio — Supabase-backed lesson authoring ===== */
const csData={lessons:[],courses:[],academies:[],loaded:false,error:null};
const csFilters={course:"all",status:"all"};
let csEd=null,csEdTab="basic",csEdNotice=null;

const CS_TABS=[["basic","Basic info"],["header","Header"],["overview","Overview"],["modules","Modules"],["cases","Case studies"],["skillslab","Skills Lab"],["certification","Certification"]];
const CS_KNOWN_TOP=["header","overview","modules","cases","stations","skillsLab","checklistItems","certRows","certification"];
const CS_KNOWN_MODULE=["id","icon","title","content","minutes","quiz"];
const CS_KNOWN_CASE=["id","title","species","patient","signalment","history","stages","content","decisions"];
const CS_KNOWN_QUIZ=["q","opts","correct","exp"];

function csClone(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v))}
function csExtras(obj,known){const o={};Object.keys(obj||{}).forEach(k=>{if(!known.includes(k))o[k]=csClone(obj[k])});return o}
function csDraftLessons(){return csData.lessons.filter(l=>l.status==="draft")}
function csSlugify(s){return String(s||"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80)}
function csFmtDate(iso){if(!iso)return"—";const d=new Date(iso);return isNaN(d)?"—":d.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function csCourseLabel(courseId){
 const c=csData.courses.find(x=>x.id===courseId);
 if(!c)return"Unassigned course";
 const a=csData.academies.find(x=>x.id===c.academy_id);
 return a?`${a.title} • ${c.title}`:c.title;
}

/* ---------- data loading ---------- */
async function csLoadAll(){
 const [L,C,A]=await Promise.all([
  sb.from("lessons").select("*").order("sort_order",{ascending:true}),
  sb.from("courses").select("id,academy_id,slug,title,sort_order").order("sort_order",{ascending:true}),
  sb.from("academies").select("id,slug,title,sort_order").order("sort_order",{ascending:true})
 ]);
 csData.error=(L.error||C.error||A.error)?.message||null;
 csData.lessons=L.data||[];csData.courses=C.data||[];csData.academies=A.data||[];
 csData.loaded=!csData.error;
}

/* ---------- list view ---------- */
function renderContent(){
 const statsHost=$("#contentStats"),listHost=$("#contentInventory");
 if(!statsHost||!listHost)return;
 if(!csData.loaded){
  statsHost.innerHTML="";
  listHost.innerHTML=`<p class="cs-empty">${csData.error?escapeHtml(csData.error):"Loading lessons…"}</p>`;
  return;
 }
 const all=csData.lessons;
 const totalModules=all.reduce((n,l)=>n+((l.content&&l.content.modules)||[]).length,0);
 statsHost.innerHTML=[
  ["Published",all.filter(l=>l.status==="published").length],
  ["Drafts",all.filter(l=>l.status==="draft").length],
  ["Modules",totalModules],
  ["Require sign-off",all.filter(l=>l.requires_signoff).length]
 ].map(x=>`<div class="metric-small"><strong>${x[1]}</strong><span>${x[0]}</span></div>`).join("");

 const sel=$("#csCourseFilter");
 if(sel&&sel.options.length<=1){
  sel.innerHTML=`<option value="all">All courses</option>`+csData.courses.map(c=>`<option value="${c.id}">${escapeHtml(csCourseLabel(c.id))}</option>`).join("");
 }
 if(sel)sel.value=csFilters.course;
 const statusSel=$("#csStatusFilter");if(statusSel)statusSel.value=csFilters.status;

 const list=all.filter(l=>(csFilters.course==="all"||l.course_id===csFilters.course)&&(csFilters.status==="all"||l.status===csFilters.status));
 if(!list.length){listHost.innerHTML=`<p class="cs-empty">No lessons match these filters.</p>`;return}
 listHost.innerHTML=list.map(l=>{
  const mods=((l.content&&l.content.modules)||[]).length;
  return `<div class="cs-lesson-row">
   <div><strong>${escapeHtml(l.title||"Untitled lesson")}</strong>
    <span class="cs-meta">${escapeHtml(csCourseLabel(l.course_id))} • ${mods} module${mods===1?"":"s"} • Updated ${csFmtDate(l.updated_at)}</span></div>
   <span class="badge ${l.status==="published"?"good":"warning"}">${l.status==="published"?"Published":"Draft"}</span>
   <div class="cs-row-actions">
    <button data-cs-edit="${l.id}">Edit</button>
    <button data-cs-dup="${l.id}">Duplicate</button>
    <button data-cs-preview="${escapeHtml(l.slug)}">Preview</button>
    <button class="cs-danger" data-cs-del="${l.id}">Delete</button>
   </div>
  </div>`;
 }).join("");
 listHost.querySelectorAll("[data-cs-edit]").forEach(b=>b.addEventListener("click",()=>csEditLesson(b.dataset.csEdit)));
 listHost.querySelectorAll("[data-cs-dup]").forEach(b=>b.addEventListener("click",()=>csDuplicateLesson(b.dataset.csDup)));
 listHost.querySelectorAll("[data-cs-del]").forEach(b=>b.addEventListener("click",()=>csDeleteLesson(b.dataset.csDel)));
 listHost.querySelectorAll("[data-cs-preview]").forEach(b=>b.addEventListener("click",()=>csPreview(b.dataset.csPreview)));
}

function csPreview(slug){
 const lesson=csData.lessons.find(l=>l.slug===slug)||(csEd&&csEd.basic&&csEd.basic.slug===slug?{course_id:csEd.basic.course_id}:null);
 const course=lesson?csData.courses.find(c=>c.id===lesson.course_id):null;
 if(course&&window.setCourseContext)window.setCourseContext(course.slug,course.title);
 /* Preview must show the true, unredacted saved lesson -- learners fetch through the
    lessons_public view, which only serves published lessons with quiz answer keys stripped.
    Seed the cache directly from Content Studio's own staff-only read (csData.lessons) instead
    of refetching, so drafts still preview correctly and staff can test-answer their quizzes. */
 if(lesson&&lesson.id&&window.seedLessonCache)window.seedLessonCache(slug,normalizeLessonRow({...lesson}));
 else if(window.invalidateLessonCache)window.invalidateLessonCache(slug);
 window.renderLessonPlayer(slug,"overview");
}

/* ---------- duplicate / delete ---------- */
function csUniqueSlug(base,excludeId){
 let s=base,n=2;
 while(csData.lessons.some(l=>l.slug===s&&l.id!==excludeId)){s=`${base}-${n}`;n++}
 return s;
}
async function csDuplicateLesson(id){
 const src=csData.lessons.find(l=>l.id===id);if(!src)return;
 const payload={
  course_id:src.course_id,slug:csUniqueSlug(`${src.slug}-copy`),title:`${src.title} (Copy)`,
  summary:src.summary,sort_order:src.sort_order,status:"draft",
  requires_signoff:src.requires_signoff,content:csClone(src.content)||{}
 };
 const {error}=await sb.from("lessons").insert(payload);
 if(error){toast(`Duplicate failed: ${error.message}`);return}
 await csLoadAll();renderContent();renderManager();
 toast(`Created "${payload.title}"`);
}
async function csDeleteLesson(id){
 const l=csData.lessons.find(x=>x.id===id);if(!l)return;
 if(!confirm(`Delete "${l.title}"? This cannot be undone.`))return;
 const {error}=await sb.from("lessons").delete().eq("id",id);
 if(error){
  const fk=error.code==="23503"||/foreign key|violates/i.test(error.message||"");
  toast(fk?"Can't delete — learners already have progress on this lesson. Unpublish it instead.":`Delete failed: ${error.message}`);
  return;
 }
 if(window.invalidateLessonCache)window.invalidateLessonCache(l.slug);
 await csLoadAll();renderContent();renderManager();
 toast(`Deleted "${l.title}"`);
}

/* ---------- editor model ---------- */
function csDefaultCertRows(){return[
 {req:"Prework completion",criterion:"100% complete before lab"},
 {req:"Module knowledge checks",criterion:"Average 85% across all modules"},
 {req:"Image identification assessment",criterion:"85% correct on the assessment set"},
 {req:"Applied skills preview",criterion:"80% correct on the preview set"},
 {req:"Skills lab checklist",criterion:"100% of critical items signed off"},
 {req:"Final attestation",criterion:"Learner signs scope-of-practice statement"}
]}

// Split a stored stage HTML string back into the editable pieces the form shows.
// Stages carrying Hannahware markup are flagged locked: their HTML is round-tripped verbatim.
function csParseStage(caseObj,i){
 const html=(caseObj.content||[])[i]||"";
 const grid=html.match(/<div class="choice-grid" id="([^"]+)"><\/div>/);
 const hostId=grid?grid[1]:null;
 const origDecision=hostId&&caseObj.decisions?csClone(caseObj.decisions[hostId]):null;
 const eb=html.match(/<span class="eyebrow">([\s\S]*?)<\/span>/);
 const h2=html.match(/<h2>([\s\S]*?)<\/h2>/);
 let body=h2?html.slice(html.indexOf(h2[0])+h2[0].length):html;
 body=body.replace(/<div class="choice-grid" id="[^"]*"><\/div>/g,"")
          .replace(/<button class="primary" id="complete[^"]*"[^>]*>[\s\S]*?<\/button>/g,"").trim();
 return {
  label:(caseObj.stages||[])[i]||"",
  eyebrow:eb?eb[1]:"",heading:h2?h2[1]:"",body,
  raw:html,locked:/data-hwid/.test(html),hostId,dirty:false,decisionDirty:false,
  origDecision,
  decision:origDecision?{opts:(origDecision.opts||[]).slice(),correct:origDecision.correct,exp:origDecision.exp||""}:null
 };
}

function csModelFromLesson(row){
 const c=(row&&csClone(row.content))||{};
 return {
  id:row?row.id:null,
  original:row?csClone(row):null,
  basic:{
   title:(row&&row.title)||"",slug:(row&&row.slug)||"",summary:(row&&row.summary)||"",
   course_id:(row&&row.course_id)||"",status:(row&&row.status)||"draft",
   requires_signoff:!!(row&&row.requires_signoff),sort_order:row?(row.sort_order||0):0
  },
  header:Object.assign({title:"",eyebrow:"",subtitle:"",askPrompt:"",resourcesTitle:"",resourcesBody:"",resourcesNote:""},c.header||{}),
  overview:Object.assign({eyebrow:"",heading:"",intro:"",objectives:[],connectsForwardTitle:"",connectsForward:""},c.overview||{}),
  modules:(c.modules||[]).map(m=>({
   id:m.id,icon:m.icon||"",title:m.title||"",minutes:m.minutes,content:m.content||"",
   quiz:(m.quiz||[]).map(q=>({q:q.q||"",opts:(q.opts||[]).slice(),correct:q.correct,exp:q.exp||"",extras:csExtras(q,CS_KNOWN_QUIZ)})),
   extras:csExtras(m,CS_KNOWN_MODULE)
  })),
  cases:(c.cases||[]).map(cs=>({
   id:cs.id,title:cs.title||"",species:cs.species||"",patient:cs.patient||"",
   signalment:cs.signalment||"",history:cs.history||"",
   stages:(cs.stages||[]).map((_,i)=>csParseStage(cs,i)),
   extras:csExtras(cs,CS_KNOWN_CASE)
  })),
  stations:(c.stations||[]).map(s=>({icon:s.icon||"",time:s.time||"",title:s.title||"",desc:s.desc||""})),
  skillsLab:Object.assign({heading:""},c.skillsLab||{}),
  checklistItems:(c.checklistItems||[]).map(x=>({t:x.t||"",critical:!!x.critical})),
  certRows:(c.certRows||[]).map(x=>({req:x.req||"",criterion:x.criterion||""})),
  certification:Object.assign({passportTitle:"",certificationTitle:"",attestation:"",signoffBody:"",nextTitle:"",next:""},c.certification||{}),
  extras:csExtras(c,CS_KNOWN_TOP)
 };
}

function csBlankModel(){
 const m=csModelFromLesson(null);
 const preferred=csData.courses.find(c=>c.slug==="patient-assessment")||csData.courses[0];
 m.basic.course_id=preferred?preferred.id:"";
 m.basic.sort_order=csData.lessons.reduce((n,l)=>Math.max(n,l.sort_order||0),0)+1;
 m.overview.eyebrow="Why this matters";
 m.overview.connectsForwardTitle="How this course connects forward";
 m.certRows=csDefaultCertRows();
 m.skillsLab.heading="Rotating stations";
 return m;
}

/* ---------- serialization ---------- */
// Emit only keys the source row already had, plus any the trainer actually filled in.
// Keeps a byte-identical round trip on untouched lessons and avoids writing empty noise on new ones.
function csEmitObj(form,orig){
 const out={};
 Object.keys(form).forEach(k=>{
  const v=form[k];
  const had=orig&&Object.prototype.hasOwnProperty.call(orig,k);
  const empty=v===""||v===null||v===undefined||(Array.isArray(v)&&!v.length);
  if(had||!empty)out[k]=v;
 });
 if(orig)Object.keys(orig).forEach(k=>{if(!(k in form))out[k]=csClone(orig[k])});
 return out;
}

const CS_BTN_RE=/<button class="primary" id="complete[^"]*"[^>]*>[\s\S]*?<\/button>/;
function csStageHtml(cs,s,i,isLast){
 let h;
 if(s.dirty){
  h=(s.eyebrow?`<span class="eyebrow">${s.eyebrow}</span>`:"")+(s.heading?`<h2>${s.heading}</h2>`:"")+(s.body||"");
 }else{
  h=s.raw||"";
 }
 if(s.decision){
  if(!s.hostId)s.hostId=`l2c${cs.id}s${i}`;
  if(h.indexOf(`id="${s.hostId}"`)===-1)h+=`<div class="choice-grid" id="${s.hostId}"></div>`;
 }else{
  h=h.replace(/<div class="choice-grid" id="[^"]*"><\/div>/g,"");
 }
 if(!isLast)h=h.replace(new RegExp(CS_BTN_RE.source,"g"),"");
 else if(!CS_BTN_RE.test(h))h+=`<button class="primary" id="completeL2Case${cs.id}" style="margin-top:16px">Complete case</button>`;
 return h;
}

function csBuildContent(){
 const m=csEd,oc=(m.original&&m.original.content)||{};
 const content={};
 content.header=csEmitObj(m.header,oc.header);
 content.overview=csEmitObj(m.overview,oc.overview);
 content.modules=m.modules.map(mod=>Object.assign({
  id:mod.id,icon:mod.icon,title:mod.title,content:mod.content,
  minutes:Number(mod.minutes)||0,
  quiz:mod.quiz.map(q=>Object.assign({q:q.q,opts:q.opts.slice(),correct:Number(q.correct),exp:q.exp},q.extras))
 },mod.extras));
 content.cases=m.cases.map(cs=>{
  const origCase=(oc.cases||[]).find(x=>x.id===cs.id)||{};
  const last=cs.stages.length-1;
  const contentArr=cs.stages.map((s,i)=>csStageHtml(cs,s,i,i===last));
  const decisions={};
  cs.stages.forEach(s=>{
   if(!s.decision)return;
   decisions[s.hostId]=(!s.decisionDirty&&s.origDecision)?csClone(s.origDecision)
    :{opts:s.decision.opts.slice(),correct:Number(s.decision.correct),exp:s.decision.exp};
  });
  // Safety net: keep any original decision whose host div survived in the emitted HTML.
  const joined=contentArr.join("");
  Object.keys(origCase.decisions||{}).forEach(k=>{
   if(!(k in decisions)&&joined.indexOf(`id="${k}"`)!==-1)decisions[k]=csClone(origCase.decisions[k]);
  });
  return Object.assign({
   id:cs.id,title:cs.title,species:cs.species,patient:cs.patient,
   signalment:cs.signalment,history:cs.history,
   stages:cs.stages.map(s=>s.label),content:contentArr,decisions
  },cs.extras);
 });
 content.stations=m.stations.map(s=>({icon:s.icon,time:s.time,title:s.title,desc:s.desc}));
 content.skillsLab=csEmitObj(m.skillsLab,oc.skillsLab);
 content.checklistItems=m.checklistItems.map(x=>({t:x.t,critical:!!x.critical}));
 content.certRows=m.certRows.map(x=>({req:x.req,criterion:x.criterion}));
 content.certification=csEmitObj(m.certification,oc.certification);
 return Object.assign(content,m.extras);
}

/* ---------- editor shell ---------- */
function csEditLesson(id){
 const row=csData.lessons.find(l=>l.id===id);if(!row)return;
 csEd=csModelFromLesson(row);csEdTab="basic";csEdNotice=null;
 switchView("contentEditor");csRenderEditor();
}
function csNewLesson(){
 csEd=csBlankModel();csEdTab="basic";csEdNotice=null;
 switchView("contentEditor");csRenderEditor();
}

function csRenderEditor(){
 if(!csEd)return;
 $("#csEditorTitle").textContent=csEd.basic.title||"New lesson";
 $("#csEditorEyebrow").textContent=csEd.id?"Content Studio • Editing lesson":"Content Studio • New lesson";
 $("#csEditorSubtitle").textContent=csEd.id?`${csCourseLabel(csEd.basic.course_id)} • ${csEd.basic.status==="published"?"Published":"Draft"}`:"Build a lesson learners will see in the Course Player.";
 $("#pageLabel").textContent="Content Studio";
 $("#csPreviewBtn").style.display=csEd.id?"":"none";
 $("#csTabs").innerHTML=CS_TABS.map(t=>`<button class="chip ${csEdTab===t[0]?"active":""}" data-cs-tab="${t[0]}">${t[1]}</button>`).join("");
 $$("[data-cs-tab]").forEach(b=>b.addEventListener("click",()=>{csEdTab=b.dataset.csTab;csRenderEditor()}));
 const body=$("#csTabBody");
 body.innerHTML=(csEdNotice||"")+csTabHtml();
 csWireEditorBody(body);
}

function csNoticeHtml(errs,warns){
 let h="";
 if(errs&&errs.length)h+=`<div class="cs-errors"><strong>This lesson can't be saved yet:</strong><ul>${errs.map(e=>`<li>${escapeHtml(e)}</li>`).join("")}</ul></div>`;
 if(warns&&warns.length)h+=`<div class="cs-warn"><strong>Worth a look:</strong><ul>${warns.map(e=>`<li>${escapeHtml(e)}</li>`).join("")}</ul></div>`;
 return h;
}

/* ---------- shared field builders ---------- */
function csInput(path,label,value,type){
 return `<label class="cs-field"><span>${label}</span><input type="${type||"text"}" data-p="${path}" value="${escapeHtml(String(value==null?"":value))}"></label>`;
}
function csArea(path,label,value,rows){
 return `<label class="cs-field"><span>${label}</span><textarea rows="${rows||3}" data-p="${path}">${escapeHtml(String(value==null?"":value))}</textarea></label>`;
}
function csRich(id,html){
 return `<div class="cs-rt-toolbar" data-rt-tb="${id}">
  <button type="button" data-cmd="bold" title="Bold"><b>B</b></button>
  <button type="button" data-cmd="italic" title="Italic"><i>I</i></button>
  <button type="button" data-cmd="formatBlock" data-val="h3" title="Heading">H</button>
  <button type="button" data-cmd="insertUnorderedList" title="Bullet list">&bull; List</button>
  <button type="button" data-cmd="insertOrderedList" title="Numbered list">1. List</button>
  <button type="button" data-cmd="createLink" title="Insert link">Link</button>
  <button type="button" data-cmd="removeFormat" title="Clear formatting">Clear</button>
 </div><div class="cs-rt" contenteditable="true" data-rt="${id}">${html||""}</div>`;
}
function csTools(kind,i,len){
 return `<div class="cs-item-tools">
  <button type="button" data-cs-up="${kind}:${i}" ${i===0?"disabled":""} title="Move up">↑</button>
  <button type="button" data-cs-down="${kind}:${i}" ${i===len-1?"disabled":""} title="Move down">↓</button>
  <button type="button" class="cs-danger" data-cs-rm="${kind}:${i}" title="Remove">×</button>
 </div>`;
}

/* ---------- tab bodies ---------- */
function csTabHtml(){
 const m=csEd;
 if(csEdTab==="basic"){
  return `<section class="panel cs-section"><h2>Basic info</h2>
   <p class="cs-help">The slug is the lesson's address in the Course Player. It must be lowercase-kebab-case and unique.</p>
   <div class="cs-inline">
    ${csInput("basic.title","Lesson title",m.basic.title)}
    ${csInput("basic.slug","Slug",m.basic.slug)}
   </div>
   <label class="cs-field"><span>Course</span><select data-p="basic.course_id">${csData.courses.map(c=>`<option value="${c.id}" ${c.id===m.basic.course_id?"selected":""}>${escapeHtml(csCourseLabel(c.id))}</option>`).join("")}</select></label>
   ${csArea("basic.summary","Summary",m.basic.summary,4)}
   <div class="cs-inline">
    <label class="cs-field"><span>Status</span><select data-p="basic.status"><option value="draft" ${m.basic.status==="draft"?"selected":""}>Draft</option><option value="published" ${m.basic.status==="published"?"selected":""}>Published</option></select></label>
    ${csInput("basic.sort_order","Sort order",m.basic.sort_order,"number")}
   </div>
   ${m.id?`<p class="cs-help cs-preview-hint">Before you publish, <button type="button" class="cs-link-btn" id="csInlinePreviewLink">preview this lesson in the learner view</button> so you can double-check it.</p>`:`<p class="cs-help">Save this lesson once to unlock a preview link before publishing.</p>`}
   <label class="cs-field cs-opt-row"><input type="checkbox" data-p="basic.requires_signoff" ${m.basic.requires_signoff?"checked":""} style="width:auto"> <span style="margin:0">Requires facilitator sign-off</span></label>
  </section>`;
 }
 if(csEdTab==="header"){
  return `<section class="panel cs-section"><h2>Header</h2>
   <p class="cs-help">Shown at the top of the lesson and in the Resources panel.</p>
   <div class="cs-inline">${csInput("header.title","Title",m.header.title)}${csInput("header.eyebrow","Eyebrow",m.header.eyebrow)}</div>
   ${csArea("header.subtitle","Subtitle",m.header.subtitle,2)}
   ${csArea("header.askPrompt","Ask Hannah prompt",m.header.askPrompt,2)}
   ${csInput("header.resourcesTitle","Resources title",m.header.resourcesTitle)}
   ${csArea("header.resourcesBody","Resources body",m.header.resourcesBody,4)}
   ${csArea("header.resourcesNote","Resources note",m.header.resourcesNote,2)}
  </section>`;
 }
 if(csEdTab==="overview"){
  return `<section class="panel cs-section"><h2>Overview tab</h2>
   <p class="cs-help">This is the first thing a learner sees when they open the lesson.</p>
   <div class="cs-inline">${csInput("overview.eyebrow","Eyebrow",m.overview.eyebrow)}${csInput("overview.heading","Heading",m.overview.heading)}</div>
   ${csArea("overview.intro","Intro",m.overview.intro,4)}
   <div class="cs-field"><span>Learning objectives</span>
    ${m.overview.objectives.map((o,i)=>`<div class="cs-opt-row"><input type="text" data-p="overview.objectives.${i}" value="${escapeHtml(o)}"><button type="button" data-cs-rm="objective:${i}" title="Remove">×</button></div>`).join("")}
    <button type="button" class="cs-add" data-cs-add="objective">+ Add objective</button>
   </div>
   ${csInput("overview.connectsForwardTitle","Connects-forward title",m.overview.connectsForwardTitle)}
   ${csArea("overview.connectsForward","Connects-forward text",m.overview.connectsForward,3)}
  </section>`;
 }
 if(csEdTab==="modules"){
  return `<section class="panel cs-section"><h2>Modules</h2>
   <p class="cs-help">Each module is a lesson chapter with its own knowledge check.</p>
   ${m.modules.map((mod,i)=>`<div class="cs-item">
    <div class="cs-item-head"><strong>Module ${i+1}</strong>${csTools("module",i,m.modules.length)}</div>
    <div class="cs-inline">${csInput(`modules.${i}.title`,"Title",mod.title)}${csInput(`modules.${i}.icon`,"Icon",mod.icon)}</div>
    ${csInput(`modules.${i}.minutes`,"Minutes",mod.minutes,"number")}
    <div class="cs-field"><span>Module content</span>${csRich(`modules.${i}.content`,mod.content)}</div>
    <div class="cs-nested">
     <div class="cs-item-head"><strong>Knowledge check</strong></div>
     ${mod.quiz.map((q,j)=>`<div class="cs-item">
      <div class="cs-item-head"><strong>Question ${j+1}</strong>${csTools(`quiz:${i}`,j,mod.quiz.length)}</div>
      ${csArea(`modules.${i}.quiz.${j}.q`,"Question",q.q,2)}
      <div class="cs-field"><span>Answer options (select the correct one)</span>
       ${q.opts.map((o,k)=>`<div class="cs-opt-row">
        <input type="text" data-p="modules.${i}.quiz.${j}.opts.${k}" value="${escapeHtml(o)}">
        <label><input type="radio" name="csq-${i}-${j}" data-correct="modules.${i}.quiz.${j}:${k}" ${Number(q.correct)===k?"checked":""}> Correct</label>
        <button type="button" data-cs-rm="quizopt:${i}:${j}:${k}" title="Remove">×</button>
       </div>`).join("")}
       ${q.opts.length<6?`<button type="button" class="cs-add" data-cs-add="quizopt:${i}:${j}">+ Add option</button>`:""}
      </div>
      ${csArea(`modules.${i}.quiz.${j}.exp`,"Explanation",q.exp,2)}
     </div>`).join("")}
     <button type="button" class="cs-add" data-cs-add="quiz:${i}">+ Add question</button>
    </div>
   </div>`).join("")||`<p class="cs-empty">No modules yet.</p>`}
   <button type="button" class="cs-add" data-cs-add="module">+ Add module</button>
  </section>`;
 }
 if(csEdTab==="cases"){
  return `<section class="panel cs-section"><h2>Case studies</h2>
   <p class="cs-help">Stage IDs, decision placeholders and the Complete case button are generated automatically — you never type raw HTML IDs.</p>
   ${m.cases.map((cs,i)=>`<div class="cs-item">
    <div class="cs-item-head"><strong>Case ${i+1}</strong>${csTools("case",i,m.cases.length)}</div>
    <div class="cs-inline">${csInput(`cases.${i}.title`,"Case title",cs.title)}${csInput(`cases.${i}.species`,"Species",cs.species)}</div>
    <div class="cs-inline">${csInput(`cases.${i}.patient`,"Patient name",cs.patient)}${csInput(`cases.${i}.signalment`,"Signalment",cs.signalment)}</div>
    ${csArea(`cases.${i}.history`,"History",cs.history,3)}
    <div class="cs-nested">
     <div class="cs-item-head"><strong>Stages</strong></div>
     ${cs.stages.map((s,j)=>`<div class="cs-item">
      <div class="cs-item-head"><strong>Stage ${j+1}${j===cs.stages.length-1?" • final":""}</strong>${csTools(`stage:${i}`,j,cs.stages.length)}</div>
      ${csInput(`cases.${i}.stages.${j}.label`,"Stage label (navigation)",s.label)}
      ${s.locked?`<div class="cs-locked"><strong>Advanced Hannahware stage.</strong> This stage's body contains a simulation widget, so its layout is locked and saved exactly as-is. You can still edit the stage label and the decision below.</div>`
      :`<div class="cs-inline">${csInput(`cases.${i}.stages.${j}.eyebrow`,"Eyebrow",s.eyebrow)}${csInput(`cases.${i}.stages.${j}.heading`,"Heading",s.heading)}</div>
        <div class="cs-field"><span>Narrative body</span>${csRich(`cases.${i}.stages.${j}.body`,s.body)}</div>`}
      <label class="cs-field cs-opt-row"><input type="checkbox" data-cs-dec="${i}:${j}" ${s.decision?"checked":""} style="width:auto"> <span style="margin:0">This stage includes a decision point</span></label>
      ${s.decision?`<div class="cs-nested">
       <div class="cs-field"><span>Options (select the correct one)</span>
        ${s.decision.opts.map((o,k)=>`<div class="cs-opt-row">
         <input type="text" data-p="cases.${i}.stages.${j}.decision.opts.${k}" data-decdirty="${i}:${j}" value="${escapeHtml(o)}">
         <label><input type="radio" name="csd-${i}-${j}" data-correct="cases.${i}.stages.${j}.decision:${k}" data-decdirty="${i}:${j}" ${Number(s.decision.correct)===k?"checked":""}> Correct</label>
         <button type="button" data-cs-rm="decopt:${i}:${j}:${k}" title="Remove">×</button>
        </div>`).join("")}
        ${s.decision.opts.length<4?`<button type="button" class="cs-add" data-cs-add="decopt:${i}:${j}">+ Add option</button>`:""}
       </div>
       ${csArea(`cases.${i}.stages.${j}.decision.exp`,"Explanation",s.decision.exp,2)}
      </div>`:""}
     </div>`).join("")}
     <button type="button" class="cs-add" data-cs-add="stage:${i}">+ Add stage</button>
    </div>
   </div>`).join("")||`<p class="cs-empty">No case studies yet.</p>`}
   <button type="button" class="cs-add" data-cs-add="case">+ Add case study</button>
  </section>`;
 }
 if(csEdTab==="skillslab"){
  return `<section class="panel cs-section"><h2>Skills Lab</h2>
   ${csInput("skillsLab.heading","Heading",m.skillsLab.heading)}
   <div class="cs-item-head"><strong>Stations</strong></div>
   ${m.stations.map((s,i)=>`<div class="cs-item">
    <div class="cs-item-head"><strong>Station ${i+1}</strong>${csTools("station",i,m.stations.length)}</div>
    <div class="cs-inline">${csInput(`stations.${i}.title`,"Title",s.title)}${csInput(`stations.${i}.time`,"Time",s.time)}</div>
    ${csInput(`stations.${i}.icon`,"Icon",s.icon)}
    ${csArea(`stations.${i}.desc`,"Description",s.desc,3)}
   </div>`).join("")||`<p class="cs-empty">No stations yet.</p>`}
   <button type="button" class="cs-add" data-cs-add="station">+ Add station</button>
   <div class="cs-item-head" style="margin-top:22px"><strong>Checklist items</strong></div>
   <p class="cs-help">Critical items must all be ticked before a learner can request sign-off.</p>
   ${m.checklistItems.map((x,i)=>`<div class="cs-opt-row">
    <input type="text" data-p="checklistItems.${i}.t" value="${escapeHtml(x.t)}">
    <label><input type="checkbox" data-p="checklistItems.${i}.critical" ${x.critical?"checked":""}> Critical</label>
    <button type="button" data-cs-rm="checklist:${i}" title="Remove">×</button>
   </div>`).join("")}
   <button type="button" class="cs-add" data-cs-add="checklist">+ Add checklist item</button>
  </section>`;
 }
 // certification
 return `<section class="panel cs-section"><h2>Certification</h2>
  <div class="cs-inline">${csInput("certification.passportTitle","Passport title",m.certification.passportTitle)}${csInput("certification.certificationTitle","Certification title",m.certification.certificationTitle)}</div>
  ${csArea("certification.attestation","Attestation statement",m.certification.attestation,4)}
  ${csArea("certification.signoffBody","Sign-off body",m.certification.signoffBody,3)}
  ${csInput("certification.nextTitle","What comes next — title",m.certification.nextTitle)}
  ${csArea("certification.next","What comes next — text",m.certification.next,3)}
  <div class="cs-item-head" style="margin-top:22px"><strong>Certification requirements</strong></div>
  <p class="cs-help">Only three rows are tracked automatically: <em>Module knowledge checks</em> (row 2), <em>Skills lab checklist</em> (row 5) and <em>Final attestation</em> (row 6). The other rows are shown to learners as text and always read "In progress".</p>
  ${m.certRows.map((r,i)=>`<div class="cs-item">
   <div class="cs-item-head"><strong>Row ${i+1}${[1,4,5].includes(i)?" • tracked":" • text only"}</strong>${csTools("certrow",i,m.certRows.length)}</div>
   <div class="cs-inline">${csInput(`certRows.${i}.req`,"Requirement",r.req)}${csInput(`certRows.${i}.criterion`,"Criterion",r.criterion)}</div>
  </div>`).join("")}
  <button type="button" class="cs-add" data-cs-add="certrow">+ Add requirement row</button>
 </section>`;
}

/* ---------- editor wiring ---------- */
function csSetPath(path,val){
 const parts=path.split(".");let o=csEd;
 for(let i=0;i<parts.length-1;i++)o=o[parts[i]];
 o[parts[parts.length-1]]=val;
}
function csMarkStageDirty(path){
 const mm=path.match(/^cases\.(\d+)\.stages\.(\d+)\.(eyebrow|heading|body)$/);
 if(mm)csEd.cases[+mm[1]].stages[+mm[2]].dirty=true;
 const dd=path.match(/^cases\.(\d+)\.stages\.(\d+)\.decision\./);
 if(dd)csEd.cases[+dd[1]].stages[+dd[2]].decisionDirty=true;
}

function csWireEditorBody(root){
 root.addEventListener("input",e=>{
  const el=e.target,path=el.dataset.p;
  if(!path)return;
  let v;
  if(el.type==="checkbox")v=el.checked;
  else if(el.type==="number")v=el.value===""?0:Number(el.value);
  else v=el.value;
  csSetPath(path,v);
  csMarkStageDirty(path);
  if(el.dataset.decdirty){const[i,j]=el.dataset.decdirty.split(":").map(Number);csEd.cases[i].stages[j].decisionDirty=true}
 });
 root.addEventListener("change",e=>{
  const el=e.target;
  if(el.dataset.correct){
   const[base,idx]=el.dataset.correct.split(":");
   csSetPath(`${base}.correct`,Number(idx));
   if(el.dataset.decdirty){const[i,j]=el.dataset.decdirty.split(":").map(Number);csEd.cases[i].stages[j].decisionDirty=true}
   return;
  }
  if(el.dataset.csDec!==undefined&&el.type==="checkbox"){
   const[i,j]=el.dataset.csDec.split(":").map(Number);
   const s=csEd.cases[i].stages[j];
   if(el.checked){
    s.decision={opts:["",""],correct:0,exp:""};
    if(!s.hostId)s.hostId=csNewHostId(csEd.cases[i],j);
   }else{s.decision=null}
   s.decisionDirty=true;
   csRenderEditor();
  }
 });
 // Auto-derive the slug from the title until the trainer types their own.
 const titleEl=root.querySelector('[data-p="basic.title"]');
 if(titleEl)titleEl.addEventListener("blur",()=>{
  if(!csEd.id&&!csEd.basic.slug.trim()&&csEd.basic.title.trim()){
   csEd.basic.slug=csUniqueSlug(csSlugify(csEd.basic.title));
   csRenderEditor();
  }
 });
 const inlinePreviewLink=root.querySelector("#csInlinePreviewLink");
 if(inlinePreviewLink)inlinePreviewLink.addEventListener("click",()=>{if(csEd&&csEd.basic&&csEd.basic.slug)csPreview(csEd.basic.slug)});
 csWireRich(root);
 root.querySelectorAll("[data-cs-add]").forEach(b=>b.addEventListener("click",()=>csAdd(b.dataset.csAdd)));
 root.querySelectorAll("[data-cs-rm]").forEach(b=>b.addEventListener("click",()=>csRemove(b.dataset.csRm)));
 root.querySelectorAll("[data-cs-up]").forEach(b=>b.addEventListener("click",()=>csMove(b.dataset.csUp,-1)));
 root.querySelectorAll("[data-cs-down]").forEach(b=>b.addEventListener("click",()=>csMove(b.dataset.csDown,1)));
}

function csWireRich(root){
 root.querySelectorAll("[data-rt-tb]").forEach(tb=>{
  const target=root.querySelector(`[data-rt="${CSS.escape(tb.dataset.rtTb)}"]`);
  if(!target)return;
  tb.querySelectorAll("button").forEach(b=>b.addEventListener("click",ev=>{
   ev.preventDefault();target.focus();
   if(b.dataset.cmd==="createLink"){
    const u=prompt("Link URL");if(!u)return;
    document.execCommand("createLink",false,u);
   }else{
    document.execCommand(b.dataset.cmd,false,b.dataset.val||null);
   }
   csSetPath(target.dataset.rt,target.innerHTML);
   csMarkStageDirty(target.dataset.rt);
  }));
 });
 root.querySelectorAll("[data-rt]").forEach(el=>el.addEventListener("input",()=>{
  csSetPath(el.dataset.rt,el.innerHTML);
  csMarkStageDirty(el.dataset.rt);
 }));
}

function csNewHostId(cs,stageIndex){
 let id=`l2c${cs.id}s${stageIndex}`,n=2;
 const taken=new Set(cs.stages.map(s=>s.hostId).filter(Boolean));
 while(taken.has(id)){id=`l2c${cs.id}s${stageIndex}-${n}`;n++}
 return id;
}
function csNextId(arr){return arr.reduce((n,x)=>Math.max(n,Number(x.id)||0),0)+1}

function csAdd(spec){
 const[kind,a,b]=spec.split(":");
 const m=csEd;
 if(kind==="module")m.modules.push({id:csNextId(m.modules),icon:"\u{1F4D8}",title:"",minutes:10,content:"",quiz:[],extras:{}});
 else if(kind==="quiz")m.modules[+a].quiz.push({q:"",opts:["",""],correct:0,exp:"",extras:{}});
 else if(kind==="quizopt")m.modules[+a].quiz[+b].opts.push("");
 else if(kind==="objective")m.overview.objectives.push("");
 else if(kind==="station")m.stations.push({icon:"\u{1FA7A}",time:"15 min",title:"",desc:""});
 else if(kind==="checklist")m.checklistItems.push({t:"",critical:false});
 else if(kind==="certrow")m.certRows.push({req:"",criterion:""});
 else if(kind==="case")m.cases.push({id:m.cases.length,title:"",species:"",patient:"",signalment:"",history:"",stages:[csNewStage("")],extras:{}});
 else if(kind==="stage")m.cases[+a].stages.push(csNewStage(""));
 else if(kind==="decopt")m.cases[+a].stages[+b].decision.opts.push("");
 if(kind==="decopt"){const[,i,j]=spec.split(":");csEd.cases[+i].stages[+j].decisionDirty=true}
 csRenderEditor();
}
function csNewStage(label){
 return {label:label||"",eyebrow:"",heading:"",body:"",raw:"",locked:false,hostId:null,dirty:true,decisionDirty:false,origDecision:null,decision:null};
}
function csRemove(spec){
 const p=spec.split(":"),kind=p[0],m=csEd;
 if(kind==="module")m.modules.splice(+p[1],1);
 else if(kind==="quiz")m.modules[+p[1]].quiz.splice(+p[2],1);
 else if(kind==="quizopt"){
  const q=m.modules[+p[1]].quiz[+p[2]];q.opts.splice(+p[3],1);
  if(Number(q.correct)>=q.opts.length)q.correct=Math.max(0,q.opts.length-1);
 }
 else if(kind==="objective")m.overview.objectives.splice(+p[1],1);
 else if(kind==="station")m.stations.splice(+p[1],1);
 else if(kind==="checklist")m.checklistItems.splice(+p[1],1);
 else if(kind==="certrow")m.certRows.splice(+p[1],1);
 else if(kind==="case")m.cases.splice(+p[1],1);
 else if(kind==="stage")m.cases[+p[1]].stages.splice(+p[2],1);
 else if(kind==="decopt"){
  const s=m.cases[+p[1]].stages[+p[2]];s.decision.opts.splice(+p[3],1);
  if(Number(s.decision.correct)>=s.decision.opts.length)s.decision.correct=Math.max(0,s.decision.opts.length-1);
  s.decisionDirty=true;
 }
 csRenderEditor();
}
function csMove(spec,dir){
 const p=spec.split(":"),kind=p[0],m=csEd;
 const swap=(arr,i)=>{const j=i+dir;if(j<0||j>=arr.length)return;const t=arr[i];arr[i]=arr[j];arr[j]=t};
 if(kind==="module")swap(m.modules,+p[1]);
 else if(kind==="quiz")swap(m.modules[+p[1]].quiz,+p[2]);
 else if(kind==="case")swap(m.cases,+p[1]);
 else if(kind==="stage")swap(m.cases[+p[1]].stages,+p[2]);
 else if(kind==="station")swap(m.stations,+p[1]);
 else if(kind==="certrow")swap(m.certRows,+p[1]);
 csRenderEditor();
}

/* ---------- validation + save ---------- */
function csValidate(){
 const errs=[],warns=[],m=csEd,b=m.basic;
 if(!String(b.title).trim())errs.push("Lesson title is required.");
 if(!String(b.slug).trim())errs.push("Slug is required.");
 else if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.slug))errs.push('Slug must be lowercase kebab-case, e.g. "ear-examination-otoscopy".');
 else if(csData.lessons.some(l=>l.slug===b.slug&&l.id!==m.id))errs.push(`The slug "${b.slug}" is already used by another lesson.`);
 if(!b.course_id)errs.push("Choose a course for this lesson.");
 if(!m.modules.length)warns.push("This lesson has no modules yet, so learners will see an empty curriculum.");
 m.modules.forEach((mod,i)=>mod.quiz.forEach((q,j)=>{
  const label=`Module ${i+1}, question ${j+1}`;
  if(q.opts.filter(o=>String(o).trim()).length<2)errs.push(`${label} needs at least 2 answer options.`);
  if(!(Number(q.correct)>=0&&Number(q.correct)<q.opts.length))errs.push(`${label} has no correct answer selected.`);
 }));
 m.cases.forEach((cs,i)=>cs.stages.forEach((s,j)=>{
  if(!s.decision)return;
  const label=`Case ${i+1}, stage ${j+1}`;
  if(s.decision.opts.filter(o=>String(o).trim()).length<2)errs.push(`${label} decision needs at least 2 options.`);
  if(!(Number(s.decision.correct)>=0&&Number(s.decision.correct)<s.decision.opts.length))errs.push(`${label} decision has no correct option selected.`);
 }));
 return{errs,warns};
}

async function csSave(){
 if(!csEd)return;
 const{errs,warns}=csValidate();
 if(errs.length){csEdNotice=csNoticeHtml(errs,warns);csRenderEditor();window.scrollTo(0,0);toast("Fix the listed problems before saving");return}
 const b=csEd.basic;
 const payload={
  course_id:b.course_id,slug:b.slug.trim(),title:b.title.trim(),summary:b.summary,
  status:b.status,requires_signoff:!!b.requires_signoff,sort_order:Number(b.sort_order)||0,
  content:csBuildContent()
 };
 const q=csEd.id
  ? sb.from("lessons").update(payload).eq("id",csEd.id).select().single()
  : sb.from("lessons").insert(payload).select().single();
 const{data,error}=await q;
 if(error){csEdNotice=csNoticeHtml([error.message],warns);csRenderEditor();window.scrollTo(0,0);toast("Save failed");return}
 if(window.invalidateLessonCache){window.invalidateLessonCache(data.slug);if(csEd.original&&csEd.original.slug!==data.slug)window.invalidateLessonCache(csEd.original.slug)}
 csEd=csModelFromLesson(data);
 csEdNotice=csNoticeHtml([],warns);
 await csLoadAll();renderContent();renderManager();
 csRenderEditor();
 toast("Lesson saved");
}

/* ---------- view wiring ---------- */
$("#createContentBtn").addEventListener("click",csNewLesson);
$("#csBackBtn").addEventListener("click",()=>{switchView("content");renderContent()});
$("#csSaveBtn").addEventListener("click",csSave);
$("#csPreviewBtn").addEventListener("click",()=>{if(csEd&&csEd.basic.slug)csPreview(csEd.basic.slug)});
$("#csCourseFilter").addEventListener("change",e=>{csFilters.course=e.target.value;renderContent()});
$("#csStatusFilter").addEventListener("change",e=>{csFilters.status=e.target.value;renderContent()});

document.addEventListener("hls:authenticated",async()=>{
 const tasks=[];
 if(isContentManager())tasks.push(csLoadAll());
 if(isStaffRole())tasks.push(soLoadPending());
 if(isStaffRole())tasks.push(mgrLoadAll());
 if(isAdminRole())tasks.push(adminLoadAll());
 if(!tasks.length)return;
 await Promise.all(tasks);
 renderContent();
 renderManager();
 renderAdmin();
});

renderDashboard();renderCourses();renderAcademies();renderResources();renderDiagnostics();renderCompetencies();renderSimulations();renderManager();renderContent();renderReports();renderAdmin();updateRole();

/* ===== Hannah Medical Academy — Integrated Level 5 Prototype ===== */
(()=>{
const medicalLevels=[
 {n:1,title:'Medical Foundations',desc:'Safety, terminology, anatomy, calculations, communication, and Hannah standards.',progress:0,status:'Available'},
 {n:2,title:'Patient Assessment',desc:'History, observation, vital signs, physical assessment, and patient presentation.',progress:0,status:'Available'},
 {n:3,title:'Clinical Diagnostics',desc:'Diagnostic workflows, sample collection, imaging support, and case presentation.',progress:0,status:'Available'},
 {n:4,title:'Clinical Skills & Treatment Delivery',desc:'Medication safety, asepsis, catheter care, fluids, reassessment, and discharge.',progress:0,status:'Available'},
 {n:5,title:'Internal Medicine',desc:'Case-based learning that connects body systems, diagnostics, treatment response, and monitoring.',progress:0,status:'Available'},
 {n:6,title:'Emergency & Critical Care',desc:'Rapid recognition, triage, stabilization support, monitoring, escalation, and emergency teamwork.',progress:0,status:'Available'},
 {n:7,title:'Surgery & Perioperative Care',desc:'Surgical safety, asepsis, anesthesia support, intraoperative teamwork, recovery, and discharge.',progress:0,status:'Available'},
 {n:8,title:'Dentistry & Oral Health',desc:'Oral assessment, charting, radiography support, procedure safety, recovery, and Member education.',progress:0,status:'Available'},
 {n:9,title:'Hospitalized Patient Care',desc:'Treatment plans, timelines, monitoring, nursing notes, escalation, handoffs, and discharge preparation.',progress:0,status:'Available'},
 {n:10,title:'Member Communication',desc:'Medical education, diagnostic recommendations, finances, difficult conversations, end-of-life care, and discharge instructions.',progress:0,status:'Available'},
 {n:11,title:'Advanced Medicine',desc:'Oncology, neurology, ophthalmology, cardiology, ultrasound, advanced anesthesia, ICU, and ventilation concepts.',progress:0,status:'Available'},
 {n:12,title:'Hannah Standards of Excellence',desc:'The connected workflows, documentation, approvals, service standards, and quality controls unique to Hannah.',progress:0,status:'Available'}
];
const l5Courses=[
 'Principles of Internal Medicine','Gastrointestinal Disease','Renal & Urinary Disease','Endocrine Disease','Respiratory Disease','Cardiology','Neurology','Dermatology & Otology','Hematology & Oncology','Infectious Disease','Geriatric Medicine','Internal Medicine Capstone'
];
const l5Cases=[
 ['Bella — Vomiting Labrador','Gastrointestinal','Interactive preview','History through discharge'],
 ['Milo — Blocked Cat','Renal & Urinary','Planned','Urgency, diagnostics, hospitalization'],
 ['Luna — Diabetic Cat','Endocrine','Planned','Monitoring, insulin education, recheck'],
 ['Cooper — Coughing Senior Dog','Cardiology','Planned','Respiratory assessment and cardiac workup'],
 ['Oliver — Hyperthyroid Cat','Endocrine','Planned','Trends, medication monitoring, Member education'],
 ['Daisy — Seizure Presentation','Neurology','Planned','Observation, emergency communication, monitoring']
];
const l5Stages=['History','Assessment','Differentials','Diagnostics','Treatment','Hospitalization','SOAP Note','Discharge','Debrief'];
let l5State=JSON.parse(localStorage.getItem('hlsTrueLevel5')||'{"tab":"overview","caseStep":0,"completed":false}');
const persist=()=>localStorage.setItem('hlsTrueLevel5',JSON.stringify(l5State));

function courseLevelSnapshot(slug){
 const snapshot=window.getCourseProgressSnapshot?.(slug);
 const pct=snapshot&&Number.isFinite(snapshot.hubPct)?snapshot.hubPct:0;
 const status=pct>=100?'Complete':pct>0?'In progress':'Available';
 return{pct,status};
}
function medicalFoundationsSnapshot(){return courseLevelSnapshot('medical-foundations')}

/* Levels wired to a generic course hub report their real course progress; the rest keep the
   prototype figures defined above. */
const medicalLevelCourseSlugs={1:'medical-foundations',3:'clinical-diagnostics',4:'clinical-skills'};
function medicalLevelsForRender(){
 return medicalLevels.map(level=>{
  const slug=medicalLevelCourseSlugs[level.n];
  if(!slug)return level;
  const snap=courseLevelSnapshot(slug);
  return{...level,progress:snap.pct,status:snap.status};
 });
}

function renderMedicalAcademy(){
 const grid=document.querySelector('#medicalLevelGrid'); if(!grid)return;
 const levels=medicalLevelsForRender();
 grid.innerHTML=levels.map(l=>`<article class="level-card ${l.n===10?'current':''} ${l.status==='Locked'?'locked':''}" data-medical-level="${l.n}"><div class="section-head"><div class="level-number">${l.n}</div><span class="badge ${l.status==='Complete'?'good':l.status==='Current'?'warning':l.status==='Locked'?'neutral':'warning'}">${l.status}</span></div><h2>${l.title}</h2><p>${l.desc}</p><div class="progress"><span style="width:${l.progress}%"></span></div><div class="card-footer"><strong>${l.progress}%</strong><button class="${l.n===10?'primary':'secondary'} medical-level-open" data-level="${l.n}" ${l.status==='Locked'?'disabled':''}>${l.status==='Complete'?'Review':'Open Lesson'}</button></div></article>`).join('');
 document.querySelectorAll('.medical-level-open').forEach(b=>b.onclick=()=>{const n=+b.dataset.level;if(n===1)window.openCourseHub('medical-foundations','Medical Foundations');else if(n===2)window.openCourseHub('patient-assessment','Patient Assessment');else if(n===3)window.openCourseHub('clinical-diagnostics','Clinical Diagnostics');else if(n===4)window.openCourseHub('clinical-skills','Clinical Skills & Treatment Delivery');else if(n===5)openLevel5();else if(n===6)openLevel6();else if(n===7||n===9)openLevel7();else if(n>=10)openUpperLevel(n);else openModal(`<span class="eyebrow">Hannah Medical Academy</span><h1 class="modal-title">${levels[n-1].title}</h1><p>${n===8?'This course is complete and remains available for review.':'This course remains part of the same Medical Academy pathway inside the shared Hannah Learning System.'}</p><button class="primary" onclick="document.querySelector('#modal').close()">Return to pathway</button>`)});
 document.querySelector('#medicalAcademyMetrics').innerHTML=[['12','Courses available'],['31','Lessons completed'],['12','Competencies validated'],['3','Certificates earned']].map(x=>`<div class="metric-card"><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join('');
}
async function openMedicalAcademy(){
 renderMedicalAcademy();
 switchView('medicalAcademy');
 try{
  if(window.ensureCourseSnapshotLoaded)await Promise.all(Object.values(medicalLevelCourseSlugs).map(slug=>window.ensureCourseSnapshotLoaded(slug)));
  renderMedicalAcademy();
 }catch(e){}
}
window.openMedicalAcademy=openMedicalAcademy;
window.refreshMedicalAcademy=renderMedicalAcademy;

/* Member Services Academy: one real Supabase-backed course today (Member Service
   Success); the remaining role-track items are prototype placeholders that are
   not yet built as real lessons, so they render as locked/coming-soon cards. */
const memberServicesLevels=[
 {n:1,title:'Member Service Success',desc:'Service standards, communication expectations, and the shared Cycle of Service every Member Services team member builds first.',real:true,slug:'member-service-success',label:'Member Service Success'},
 {n:2,title:'Phone Answering Expectations',desc:'Three-ring standard, cold transfers, and high-volume call handling for Service Coordinators.',real:false},
 {n:3,title:'Membership Enrollment Accuracy',desc:'Accurate membership setup, plan selection, and enrollment documentation for Membership Coordinators.',real:false},
 {n:4,title:'Cycle of Service',desc:'Member experience standards from arrival through follow-up.',real:false},
 {n:5,title:'Medical Records Request Process',desc:'Hannahware workflow for Member medical record requests handled by Member Advocates.',real:false}
];
function memberServicesLevelsForRender(){
 return memberServicesLevels.map(level=>{
  if(!level.real)return level;
  const snap=courseLevelSnapshot(level.slug);
  return{...level,progress:snap.pct,status:snap.status};
 });
}
function renderMemberServicesAcademy(){
 const grid=document.querySelector('#memberServicesLevelGrid'); if(!grid)return;
 const levels=memberServicesLevelsForRender();
 grid.innerHTML=levels.map(l=>l.real?`<article class="level-card" data-member-level="${l.n}"><div class="section-head"><div class="level-number">${l.n}</div><span class="badge ${l.status==='Complete'?'good':l.status==='In progress'?'warning':'neutral'}">${l.status}</span></div><h2>${l.title}</h2><p>${l.desc}</p><div class="progress"><span style="width:${l.progress}%"></span></div><div class="card-footer"><strong>${l.progress}%</strong><button class="primary member-level-open" data-level="${l.n}">${l.progress>=100?'Review':l.progress>0?'Continue':'Open Lesson'}</button></div></article>`:`<article class="level-card locked" data-member-level="${l.n}"><div class="section-head"><div class="level-number">${l.n}</div><span class="badge neutral">Coming soon</span></div><h2>${l.title}</h2><p>${l.desc}</p><div class="progress"><span style="width:0%"></span></div><div class="card-footer"><strong>Not yet available</strong><button class="secondary" disabled>Coming soon</button></div></article>`).join('');
 document.querySelectorAll('.member-level-open').forEach(b=>b.onclick=()=>{const l=levels.find(x=>x.n===+b.dataset.level);if(l&&l.real)window.openCourseHub(l.slug,l.label)});
 const realCount=memberServicesLevels.filter(l=>l.real).length;
 const liveLevel=levels.find(l=>l.real);
 const lessonsComplete=liveLevel&&liveLevel.status==='Complete'?1:0;
 document.querySelector('#memberServicesAcademyMetrics').innerHTML=[[String(realCount),'Courses available'],[String(lessonsComplete),'Lessons complete'],[liveLevel?`${liveLevel.progress}%`:'0%','Member Service Success progress'],[String(memberServicesLevels.length-realCount),'Courses coming soon']].map(x=>`<div class="metric-card"><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join('');
}
async function openMemberServicesAcademy(){
 renderMemberServicesAcademy();
 switchView('memberServicesAcademy');
 try{
  if(window.ensureCourseSnapshotLoaded)await window.ensureCourseSnapshotLoaded('member-service-success');
  renderMemberServicesAcademy();
 }catch(e){}
}
window.openMemberServicesAcademy=openMemberServicesAcademy;
window.refreshMemberServicesAcademy=renderMemberServicesAcademy;

/* Foundations Academy Courses 1-6: Supabase-backed in the shared engine.
   Buttons are static markup in index.html (see .foundations-course-open). */
const foundationsCourseLabels={
 'the-heart-of-hannah':'Foundations: The Heart of Hannah',
 'understanding-the-hannah-model':'Understanding the Hannah Model',
 'one-hannah-locations-teams':'One Hannah: Locations & Teams',
 'professionalism-culture':'Professionalism & Culture',
 'safety-security':'Safety & Security',
 'hannahware-basics':'Hannahware Basics'
};
document.querySelectorAll('.foundations-course-open').forEach(b=>b.onclick=()=>{
 const slug=b.dataset.slug;
 if(slug)window.openCourseHub(slug,foundationsCourseLabels[slug]||slug);
});
function openLevel5(tab){if(tab)l5State.tab=tab;persist();renderLevel5();switchView('level5')}

function renderLevel5(){
 document.querySelectorAll('[data-l5tab]').forEach(b=>b.classList.toggle('active',b.dataset.l5tab===l5State.tab));
 const host=document.querySelector('#level5Content'); if(!host)return;
 if(l5State.tab==='overview') host.innerHTML=`<div class="l5-dashboard-grid"><section class="panel"><span class="eyebrow">Continue learning</span><div class="l5-continue"><div class="patient-avatar">🐕</div><div class="grow"><h2>Bella — Vomiting Labrador</h2><p>Longitudinal Internal Medicine Case • ${l5Stages[l5State.caseStep]}</p><div class="progress"><span style="width:${((l5State.caseStep+1)/l5Stages.length)*100}%"></span></div></div><button class="primary" id="overviewResumeCase">Resume</button></div></section><section class="panel"><span class="eyebrow">Level progress</span><h2>0% complete</h2><div class="progress"><span style="width:0%"></span></div><div class="list-item"><span>Lessons started</span><strong>2 of 12</strong></div><div class="list-item"><span>Cases completed</span><strong>${l5State.completed?'1':'0'} of 12</strong></div><div class="list-item"><span>Competencies ready</span><strong>2</strong></div></section><section class="panel span-2"><div class="section-head"><div><span class="eyebrow">Level 5 learning tools</span><h2>Internal medicine workspace</h2></div></div><div class="l5-tool-grid">${[['Clinical Cases','Follow a patient from presentation through discharge.','cases'],['Virtual Hospital','Move the active patient between connected care areas.','hospital'],['Diagnostics Lab','Review sample CBC, chemistry, trends, and imaging.','diagnostics'],['Competencies','Connect learning evidence to observed performance.','competencies']].map(t=>`<article class="l5-tool"><h3>${t[0]}</h3><p>${t[1]}</p><button class="secondary l5-jump" data-tab="${t[2]}">Open</button></article>`).join('')}</div></section></div>`;
 if(l5State.tab==='curriculum') host.innerHTML=`<div class="l5-course-grid">${l5Courses.map((c,i)=>`<article class="l5-course"><span class="course-num">Lesson ${i+1}</span><h2>${c}</h2><p>${i===0?'Clinical reasoning, disease progression, acute versus chronic illness, and trend recognition.':i===1?'Vomiting, diarrhea, obstruction, pancreatitis, liver disease, and patient monitoring.':'Planned lesson using the same Level 5 case and learning engine.'}</p><span class="badge ${i<2?'good':'neutral'}">${i<2?'Preview available':'Planned'}</span><br><button class="secondary l5-course-open" data-course="${i}">${i===1?'Open Bella case':'Preview lesson'}</button></article>`).join('')}</div>`;
 if(l5State.tab==='cases') host.innerHTML=`<div class="case-library-grid">${l5Cases.map((c,i)=>`<article class="clinical-case"><span class="eyebrow">${c[1]}</span><h2>${c[0]}</h2><p>${c[3]}</p><span class="badge ${i===0?'good':'neutral'}">${c[2]}</span><br><button class="${i===0?'primary':'secondary'} l5-case-open" data-case="${i}">${i===0?'Open case':'View plan'}</button></article>`).join('')}</div>`;
 if(l5State.tab==='hospital') host.innerHTML=`<section class="panel"><div class="section-head"><div><span class="eyebrow">Connected patient journey</span><h2>Virtual Hannah Hospital</h2><p>Bella's case, notes, and progress follow her between rooms.</p></div></div><div class="hospital-room-grid">${[['Reception','🛎️','Confirm complaint and urgency'],['Exam Room','🩺','History and assessment'],['Laboratory','🔬','CBC, chemistry, and trends'],['Radiology','🩻','Imaging review'],['Treatment','💉','DVM-directed care'],['ICU','❤️','Monitoring and reassessment'],['Pharmacy','💊','Medication education'],['Discharge','📋','Teach-back and follow-up']].map((r,i)=>`<article class="hospital-room" data-room="${r[0]}"><div class="room-icon">${r[1]}</div><h3>${r[0]}</h3><p>${r[2]}</p><button class="secondary">Open activity</button></article>`).join('')}</div></section>`;
 if(l5State.tab==='diagnostics') host.innerHTML=`<section class="panel"><div class="diagnostic-tabs"><button class="chip active" data-l5diag="cbc">CBC</button><button class="chip" data-l5diag="chem">Chemistry</button><button class="chip" data-l5diag="trend">Trend Viewer</button><button class="chip" data-l5diag="image">Radiograph</button></div><div id="l5DiagnosticContent"></div></section>`;
 if(l5State.tab==='competencies') host.innerHTML=`<section class="panel"><div class="section-head"><div><span class="eyebrow">Competency passport</span><h2>Level 5 validation pathway</h2></div><button class="primary" id="requestL5Validation">Request validation</button></div><div class="competency-head"><span>Competency</span><span>Evidence</span><span>Status</span><span></span><span></span></div>${[['Presents a concise internal medicine case','Bella case presentation','Ready to practice'],['Recognizes meaningful diagnostic trends','Trend viewer','Ready to practice'],['Separates observation from diagnosis','Differential builder','In progress'],['Documents response using objective findings','SOAP note','In progress'],['Uses teach-back at discharge','Discharge simulation','In progress']].map(c=>`<div class="competency-row"><strong>${c[0]}</strong><span>${c[1]}</span><span class="badge warning">${c[2]}</span><span></span><button class="secondary">View</button></div>`).join('')}</section>`;
 wireLevel5();
}
function wireLevel5(){
 document.querySelectorAll('.l5-jump').forEach(b=>b.onclick=()=>{l5State.tab=b.dataset.tab;persist();renderLevel5()});
 document.querySelector('#overviewResumeCase')?.addEventListener('click',openBellaCase);
 document.querySelectorAll('.l5-course-open').forEach(b=>b.onclick=()=>b.dataset.course==='1'?openBellaCase():openModal(`<span class="eyebrow">Level 5 lesson preview</span><h1>${l5Courses[+b.dataset.course]}</h1><p>Lessons, cases, checks, notes, bookmarks, and competency evidence remain connected to the same Hannah Learning System learner record.</p>`));
 document.querySelectorAll('.l5-case-open').forEach(b=>b.onclick=()=>b.dataset.case==='0'?openBellaCase():openModal(`<span class="eyebrow">Planned Level 5 case</span><h1>${l5Cases[+b.dataset.case][0]}</h1><p>${l5Cases[+b.dataset.case][3]}</p><p class="safety-note"><strong>Content governance</strong><span>Clinical content requires Hannah-approved protocols and CMO review before production.</span></p>`));
 document.querySelectorAll('.hospital-room').forEach(r=>r.onclick=()=>{const room=r.dataset.room;if(room==='Laboratory'||room==='Radiology'){l5State.tab='diagnostics';persist();renderLevel5()}else{openBellaCase();document.querySelector('#bellaLocation').textContent=room;toast(`${room} activity opened`)}});
 document.querySelectorAll('[data-l5diag]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-l5diag]').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderL5Diagnostic(b.dataset.l5diag)});
 if(document.querySelector('#l5DiagnosticContent'))renderL5Diagnostic('cbc');
 document.querySelector('#requestL5Validation')?.addEventListener('click',()=>openModal('<span class="eyebrow">Competency validation</span><h1>Request Level 5 observation</h1><p>Select a competency, approved validator, location, and observation shift.</p><button class="primary" onclick="document.querySelector(\'#modal\').close()">Submit request</button>'));
}
function renderL5Diagnostic(type){
 const el=document.querySelector('#l5DiagnosticContent');if(!el)return;
 const cbc=`<span class="eyebrow">Educational sample</span><h2>CBC pattern review</h2><div class="lab-result-grid"><div class="lab-result"><span>HCT</span><strong class="flag-high">58%</strong><small>Flagged high</small></div><div class="lab-result"><span>WBC</span><strong class="flag-high">18.4</strong><small>Flagged high</small></div><div class="lab-result"><span>Platelets</span><strong class="flag-normal">Adequate</strong><small>Estimate acceptable</small></div></div><p class="safety-note"><strong>Learning boundary</strong><span>Recognize and communicate patterns; diagnosis and final interpretation remain with the DVM.</span></p>`;
 const chem=`<span class="eyebrow">Educational sample</span><h2>Chemistry pattern review</h2><div class="lab-result-grid"><div class="lab-result"><span>BUN</span><strong class="flag-high">34</strong><small>Flagged high</small></div><div class="lab-result"><span>Creatinine</span><strong>1.4</strong><small>Sample value</small></div><div class="lab-result"><span>ALT</span><strong class="flag-high">146</strong><small>Mild increase</small></div></div><p class="safety-note"><strong>Governance</strong><span>Production ranges and interpretation guidance require Hannah approval.</span></p>`;
 const trend=`<span class="eyebrow">Trend viewer</span><h2>Follow change over time</h2><div class="trend-chart"><div class="trend-bar" style="height:85%"><span>Day 1</span></div><div class="trend-bar" style="height:58%"><span>Day 2</span></div><div class="trend-bar" style="height:35%"><span>Recheck</span></div></div><p>Compare trends with examination findings, intake, output, comfort, and treatment response.</p>`;
 const image=`<span class="eyebrow">Radiograph viewer</span><h2>Observation and communication practice</h2><div style="height:320px;border-radius:16px;background:radial-gradient(circle at 52% 45%,#68747d,#111820 65%);position:relative"><button class="primary" style="position:absolute;left:42%;top:35%" id="xrayHotspotOne">Hotspot 1</button><button class="secondary" style="position:absolute;left:60%;top:60%" id="xrayHotspotTwo">Hotspot 2</button></div><div class="safety-note" id="xrayNote"><strong>Viewer guidance</strong><span>Select a hotspot to practice describing an area for DVM review.</span></div>`;
 el.innerHTML=type==='cbc'?cbc:type==='chem'?chem:type==='trend'?trend:image;
 document.querySelector('#xrayHotspotOne')?.addEventListener('click',()=>document.querySelector('#xrayNote').innerHTML='<strong>Selected area</strong><span>Describe location, pattern, and change without independently diagnosing.</span>');
 document.querySelector('#xrayHotspotTwo')?.addEventListener('click',()=>document.querySelector('#xrayNote').innerHTML='<strong>Selected area</strong><span>Correlate the observed region with Bella’s pain, history, and other diagnostics.</span>');
}
function openBellaCase(){renderBellaCase();switchView('level5CaseRunner')}
function renderBellaCase(){
 document.querySelector('#l5CaseStepLabel').textContent=l5Stages[l5State.caseStep];
 document.querySelector('#l5CaseProgress').style.width=`${((l5State.caseStep+1)/l5Stages.length)*100}%`;
 document.querySelector('#l5CaseStageNav').innerHTML=l5Stages.map((s,i)=>`<button class="${i===l5State.caseStep?'active':''}" data-case-step="${i}">${i+1}. ${s}</button>`).join('');
 const content=[
 `<span class="eyebrow">History</span><h2>Ask focused questions</h2><p>Bella vomited five times in 24 hours and has refused food since last evening. No known toxin exposure was reported.</p><div class="choice-grid"><button class="case-choice">Ask about access to foreign material</button><button class="case-choice">Clarify vomiting frequency and appearance</button><button class="case-choice">Review medications and recent diet changes</button></div>`,
 `<span class="eyebrow">Assessment</span><h2>Recognize the current patient picture</h2><div class="lab-result-grid"><div class="lab-result"><span>Temperature</span><strong>102.1°F</strong><small>Sample finding</small></div><div class="lab-result"><span>Heart rate</span><strong>128</strong><small>Mildly increased</small></div><div class="lab-result"><span>Hydration</span><strong class="flag-high">~6%</strong><small>Estimated deficit</small></div></div><p class="safety-note"><strong>Observation</strong><span>Bella is quiet and tense on cranial abdominal palpation. Communicate objective findings promptly.</span></p>`,
 `<span class="eyebrow">Differential builder</span><h2>Organize possibilities without diagnosing</h2><div class="choice-grid"><button class="case-choice">Gastrointestinal obstruction</button><button class="case-choice">Pancreatic inflammation</button><button class="case-choice">Dietary indiscretion</button><button class="case-choice">Renal or metabolic disease</button></div>`,
 `<span class="eyebrow">Diagnostics</span><h2>Review results and present the pattern</h2><p>CBC, chemistry, trend, and imaging activities are available in the shared Level 5 Diagnostics Lab.</p><button class="primary" id="caseOpenDiagnostics">Open Diagnostics Lab</button> <button class="secondary" id="practicePresentation">Practice DVM presentation</button>`,
 `<span class="eyebrow">DVM-directed treatment</span><h2>Translate the plan into safe care</h2>${[['10:15','IV access placed and ordered fluids initiated.'],['10:30','Ordered antiemetic administered and documented.'],['11:00','Pain and nausea reassessed; findings communicated.']].map(x=>`<div class="timeline-row"><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join('')}`,
 `<span class="eyebrow">Hospitalization</span><h2>Watch the patient, not only the clock</h2><div class="lab-result-grid"><div class="lab-result"><span>Vomiting</span><strong class="flag-normal">None</strong><small>Since treatment</small></div><div class="lab-result"><span>Comfort</span><strong>Improved</strong><small>Still guarded</small></div><div class="lab-result"><span>Water intake</span><strong class="flag-high">Low</strong><small>Continue monitoring</small></div></div>`,
 `<span class="eyebrow">SOAP note builder</span><h2>Document the change clearly</h2><div class="soap-grid"><label>Subjective<textarea>Bella is quieter but resting comfortably. No vomiting observed since treatment.</textarea></label><label>Objective<textarea>HR 108 bpm; MM pink; CRT less than 2 seconds; abdomen remains mildly guarded.</textarea></label><label>Assessment / communication<textarea>Response and remaining discomfort communicated to DVM for reassessment.</textarea></label></div><button class="primary" id="saveL5Soap">Save practice note</button>`,
 `<span class="eyebrow">Member discharge</span><h2>Use teach-back</h2><p>Explain the DVM-approved medication schedule, food and water plan, warning signs, and follow-up instructions.</p><div class="choice-grid"><button class="case-choice">“Please tell me how you will give Bella’s medication at home.”</button><button class="case-choice">“Do you understand?”</button></div>`,
 `<span class="eyebrow">Case debrief</span><h2>Connect the complete medical picture</h2><p>No single finding explained Bella’s presentation. The useful pattern came from history, examination, diagnostic changes, imaging, treatment response, and reassessment.</p><button class="primary" id="completeBellaCase">Complete preview case</button>`
 ];
 document.querySelector('#l5CaseStageContent').innerHTML=content[l5State.caseStep];
 document.querySelectorAll('[data-case-step]').forEach(b=>b.onclick=()=>{l5State.caseStep=+b.dataset.caseStep;persist();renderBellaCase()});
 document.querySelectorAll('.case-choice').forEach(b=>b.onclick=()=>{b.classList.toggle('selected');toast('Selection recorded')});
 document.querySelector('#caseOpenDiagnostics')?.addEventListener('click',()=>openLevel5('diagnostics'));
 document.querySelector('#practicePresentation')?.addEventListener('click',()=>openModal('<span class="eyebrow">Case presentation practice</span><h1>Present Bella to the DVM</h1><p>Patient and complaint → relevant history → objective findings → diagnostic changes → treatment response → specific question.</p><textarea rows="7" style="width:100%" placeholder="Practice your concise presentation..."></textarea>'));
 document.querySelector('#saveL5Soap')?.addEventListener('click',()=>toast('Practice SOAP note saved'));
 document.querySelector('#completeBellaCase')?.addEventListener('click',()=>{l5State.completed=true;persist();toast('Bella case completed')});
}


/* ===== Level 6 — Emergency & Critical Care ===== */
const l6Courses=[
 'Emergency Mindset & Team Roles','Emergency Triage & Primary Survey','Respiratory Emergencies','Cardiovascular Emergencies & Shock','CPR & Cardiopulmonary Arrest','Neurologic Emergencies','Toxicology Emergencies','Trauma & Hemorrhage','Gastrointestinal & Abdominal Emergencies','Urinary & Metabolic Emergencies','Emergency Hospitalization & Monitoring','Level 6 Capstone — The Emergency Shift'
];
const l6Cases=[
 ['Milo — Respiratory Distress','Immediate','Oxygen-first workflow and low-stress handling'],
 ['Daisy — Active Seizure','Immediate','Safety, timing, communication, and reassessment'],
 ['Cooper — Hit by Car','Immediate','Primary survey, hemorrhage control, and team roles'],
 ['Oliver — Blocked Cat','Urgent','Recognition, escalation, stabilization support, and monitoring'],
 ['Luna — Possible Toxin Exposure','Urgent','Exposure history, packaging, poison-control coordination'],
 ['The Emergency Shift','Capstone','Prioritize multiple arrivals while maintaining reassessment and handoff']
];
const l6Stages=['Arrival','Triage','Primary Survey','Team Roles','Stabilization','Reassessment','Second Arrival','Handoff','Debrief'];
let l6State=JSON.parse(localStorage.getItem('hlsTrueLevel6')||'{"tab":"overview","caseStep":0,"completed":false,"triage":{}}');
const persistL6=()=>localStorage.setItem('hlsTrueLevel6',JSON.stringify(l6State));
function openLevel6(tab){if(tab)l6State.tab=tab;persistL6();renderLevel6();switchView('level6')}
function renderLevel6(){
 document.querySelectorAll('[data-l6tab]').forEach(b=>b.classList.toggle('active',b.dataset.l6tab===l6State.tab));
 const host=document.querySelector('#level6Content');if(!host)return;
 if(l6State.tab==='overview') host.innerHTML=`<div class="l5-dashboard-grid"><section class="panel"><span class="eyebrow">Continue learning</span><div class="l5-continue"><div class="patient-avatar emergency-avatar">⚕</div><div class="grow"><h2>The Emergency Shift</h2><p>Multi-patient capstone • ${l6Stages[l6State.caseStep]}</p><div class="progress"><span style="width:${((l6State.caseStep+1)/l6Stages.length)*100}%"></span></div></div><button class="primary" id="overviewResumeEmergency">Resume</button></div></section><section class="panel"><span class="eyebrow">Level progress</span><h2>0% complete</h2><div class="progress"><span style="width:0%"></span></div><div class="list-item"><span>Lessons started</span><strong>2 of 12</strong></div><div class="list-item"><span>Simulations completed</span><strong>${l6State.completed?'1':'0'} of 6</strong></div><div class="list-item"><span>Competencies ready</span><strong>2</strong></div></section><section class="panel span-2"><div class="section-head"><div><span class="eyebrow">Level 6 learning tools</span><h2>Emergency command center</h2></div></div><div class="l5-tool-grid">${[['Triage Board','Prioritize arrivals using observable urgency and immediate threats.','triage'],['Crash Cart','Practice readiness checks, roles, and equipment location.','crashcart'],['ICU Monitor','Recognize worsening trends and escalate changes.','icu'],['Emergency Cases','Practice focused stabilization and handoff workflows.','cases']].map(t=>`<article class="l5-tool emergency-tool"><h3>${t[0]}</h3><p>${t[1]}</p><button class="secondary l6-jump" data-tab="${t[2]}">Open</button></article>`).join('')}</div></section></div>`;
 if(l6State.tab==='curriculum') host.innerHTML=`<div class="l5-course-grid">${l6Courses.map((c,i)=>`<article class="l5-course"><span class="course-num">Lesson ${i+1}</span><h2>${c}</h2><p>${i===0?'Emergency mindset, role clarity, closed-loop communication, and maintaining situational awareness.':i===1?'Rapid triage, ABC primary survey, perfusion, mentation, pain, and escalation.':i===11?'Integrated multi-patient emergency shift with prioritization, reassessment, and handoff.':'Planned interactive emergency lesson using Hannah-approved protocols and role boundaries.'}</p><span class="badge ${i<2||i===11?'good':'neutral'}">${i<2||i===11?'Preview available':'Planned'}</span><br><button class="secondary l6-course-open" data-course="${i}">${i===11?'Open capstone':'Preview lesson'}</button></article>`).join('')}</div>`;
 if(l6State.tab==='triage') host.innerHTML=renderTriageBoard();
 if(l6State.tab==='crashcart') host.innerHTML=renderCrashCart();
 if(l6State.tab==='icu') host.innerHTML=renderICUMonitor();
 if(l6State.tab==='cases') host.innerHTML=`<div class="case-library-grid">${l6Cases.map((c,i)=>`<article class="clinical-case emergency-case"><span class="eyebrow">${c[1]} priority</span><h2>${c[0]}</h2><p>${c[2]}</p><span class="badge ${i===5?'good':'neutral'}">${i===5?'Interactive capstone':'Scenario preview'}</span><br><button class="${i===5?'primary':'secondary'} l6-case-open" data-case="${i}">${i===5?'Open capstone':'View scenario'}</button></article>`).join('')}</div>`;
 if(l6State.tab==='competencies') host.innerHTML=`<section class="panel"><div class="section-head"><div><span class="eyebrow">Competency passport</span><h2>Level 6 validation pathway</h2></div><button class="primary" id="requestL6Validation">Request validation</button></div><div class="competency-head"><span>Competency</span><span>Evidence</span><span>Status</span><span></span><span></span></div>${[['Recognizes immediate life threats','Triage board','Ready to practice'],['Performs a structured primary survey','Capstone simulation','Ready to practice'],['Uses closed-loop emergency communication','Team-role activity','In progress'],['Recognizes worsening monitored trends','ICU monitor','In progress'],['Provides concise emergency handoff','Capstone handoff','In progress']].map(c=>`<div class="competency-row"><strong>${c[0]}</strong><span>${c[1]}</span><span class="badge warning">${c[2]}</span><span></span><button class="secondary">View</button></div>`).join('')}</section>`;
 bindLevel6();
}
function renderTriageBoard(){
 const patients=[['Milo','Open-mouth breathing','Immediate','Minimize handling; alert medical team and prepare oxygen support.'],['Cooper','Limping after fall','Urgent','Assess perfusion, pain, and evidence of additional trauma.'],['Luna','Vomited once, bright and alert','Priority','Collect focused history and monitor while awaiting assessment.'],['Daisy','Actively seizing','Immediate','Protect patient, time seizure, alert team, and prepare directed emergency care.']];
 return `<section class="panel"><div class="section-head"><div><span class="eyebrow">Interactive triage board</span><h2>Who needs the team first?</h2><p>Assign each patient based on observable urgency. Triage is continuous; reassess patients waiting for care.</p></div><button class="secondary" id="resetTriage">Reset</button></div><div class="triage-board">${patients.map((p,i)=>`<article class="triage-patient"><div><span class="case-pill">Arrival ${i+1}</span><h3>${p[0]}</h3><p>${p[1]}</p></div><label>Assign priority<select class="triage-select" data-patient="${p[0]}" data-correct="${p[2]}"><option value="">Select</option><option>Immediate</option><option>Urgent</option><option>Priority</option></select></label><div class="triage-feedback" id="triage-${p[0]}"></div></article>`).join('')}</div><p class="safety-note"><strong>Emergency boundary</strong><span>Use approved triage criteria, alert the DVM or Pet Practitioner promptly, and never delay stabilization for completion of a learning activity.</span></p></section>`;
}
function renderCrashCart(){
 const groups=[['Airway & breathing',['Oxygen delivery supplies','Endotracheal tubes','Laryngoscope readiness','Ventilation equipment']],['Circulation',['IV access supplies','Flushes and extension sets','Emergency medication access','CPR documentation sheet']],['Monitoring & workflow',['ECG/monitor leads','Timer visible','Role cards','Restock seal and checklist']]];
 return `<section class="panel"><div class="section-head"><div><span class="eyebrow">Virtual crash cart</span><h2>Readiness before the emergency</h2><p>Select every check that should be completed during routine crash-cart verification.</p></div><button class="primary" id="verifyCrashCart">Verify cart</button></div><div class="crashcart-grid">${groups.map(g=>`<article class="crash-drawer"><h3>${g[0]}</h3>${g[1].map(x=>`<label class="check-row"><input type="checkbox" class="cart-check"> <span>${x}</span></label>`).join('')}</article>`).join('')}</div><div id="crashCartResult" class="safety-note"><strong>Readiness principle</strong><span>Know where equipment is located, confirm function and expiration status, and report missing supplies before an emergency occurs.</span></div></section>`;
}
function renderICUMonitor(){
 return `<section class="panel"><div class="section-head"><div><span class="eyebrow">Serial reassessment</span><h2>ICU monitoring board</h2><p>Review the trend and choose the finding that requires immediate escalation.</p></div></div><div class="icu-table"><div class="icu-row icu-head"><strong>Time</strong><span>HR</span><span>RR / effort</span><span>MM / CRT</span><span>Mentation</span></div><div class="icu-row"><strong>10:00</strong><span>148</span><span>42 / increased</span><span>Pink / 2 sec</span><span>Quiet, responsive</span></div><div class="icu-row"><strong>10:15</strong><span>156</span><span>48 / increased</span><span>Pale pink / 2 sec</span><span>Quiet</span></div><div class="icu-row critical-row"><strong>10:30</strong><span>172</span><span>60 / marked</span><span>Pale / 3 sec</span><span>Less responsive</span></div></div><div class="choice-grid"><button class="case-choice icu-choice" data-correct="false">Wait for the next scheduled check</button><button class="case-choice icu-choice" data-correct="true">Alert the DVM immediately and prepare for reassessment</button><button class="case-choice icu-choice" data-correct="false">Document only after the shift ends</button></div><div id="icuFeedback"></div></section>`;
}
function bindLevel6(){
 document.querySelectorAll('.l6-jump').forEach(b=>b.onclick=()=>{l6State.tab=b.dataset.tab;persistL6();renderLevel6()});
 document.querySelector('#overviewResumeEmergency')?.addEventListener('click',openEmergencyShift);
 document.querySelectorAll('.l6-course-open').forEach(b=>b.onclick=()=>b.dataset.course==='11'?openEmergencyShift():openModal(`<span class="eyebrow">Level 6 lesson preview</span><h1>${l6Courses[+b.dataset.course]}</h1><p>This lesson will use interactive decisions, brief knowledge checks, team-role practice, and competency evidence within the same Hannah Learning System.</p><p class="safety-note"><strong>Clinical governance</strong><span>Detailed protocols, medication guidance, CPR standards, and role permissions require Hannah approval before production.</span></p>`));
 document.querySelectorAll('.l6-case-open').forEach(b=>b.onclick=()=>b.dataset.case==='5'?openEmergencyShift():openModal(`<span class="eyebrow">Emergency scenario</span><h1>${l6Cases[+b.dataset.case][0]}</h1><p>${l6Cases[+b.dataset.case][2]}</p><p>This preview focuses on recognition, communication, stabilization support, reassessment, and escalation—not independent diagnosis or prescribing.</p>`));
 document.querySelectorAll('.triage-select').forEach(sel=>sel.onchange=()=>{const right=sel.value===sel.dataset.correct;document.querySelector('#triage-'+sel.dataset.patient).innerHTML=sel.value?`<span class="badge ${right?'good':'warning'}">${right?'Appropriate priority':'Reassess priority'}</span>`:'';l6State.triage[sel.dataset.patient]=sel.value;persistL6()});
 document.querySelector('#resetTriage')?.addEventListener('click',()=>{l6State.triage={};persistL6();renderLevel6()});
 document.querySelector('#verifyCrashCart')?.addEventListener('click',()=>{const boxes=[...document.querySelectorAll('.cart-check')];const done=boxes.filter(x=>x.checked).length;document.querySelector('#crashCartResult').innerHTML=`<strong>${done===boxes.length?'Cart verification complete':'Continue the check'}</strong><span>${done} of ${boxes.length} readiness items selected.</span>`});
 document.querySelectorAll('.icu-choice').forEach(b=>b.onclick=()=>{document.querySelector('#icuFeedback').innerHTML=`<p class="safety-note"><strong>${b.dataset.correct==='true'?'Escalate now':'Do not delay'}</strong><span>${b.dataset.correct==='true'?'The combined trend shows worsening respiratory effort, perfusion, heart rate, and mentation. Communicate immediately and prepare for directed intervention.':'Worsening trends require prompt communication and reassessment rather than waiting for the next routine interval.'}</span></p>`});
 document.querySelector('#requestL6Validation')?.addEventListener('click',()=>openModal('<span class="eyebrow">Competency validation</span><h1>Request Level 6 observation</h1><p>Select a competency, approved validator, location, and emergency or simulation shift.</p><button class="primary" onclick="document.querySelector(\'#modal\').close()">Submit request</button>'));
}
function openEmergencyShift(){renderEmergencyShift();switchView('level6CaseRunner')}
function renderEmergencyShift(){
 document.querySelector('#l6CaseStepLabel').textContent=l6Stages[l6State.caseStep];
 document.querySelector('#l6CaseProgress').style.width=`${((l6State.caseStep+1)/l6Stages.length)*100}%`;
 document.querySelector('#l6CaseStageNav').innerHTML=l6Stages.map((s,i)=>`<button class="${i===l6State.caseStep?'active':''}" data-l6-step="${i}">${i+1}. ${s}</button>`).join('');
 const stages=[
 `<span class="eyebrow">Two patients arrive together</span><h2>Scan before starting tasks</h2><div class="emergency-arrivals"><article><span class="badge warning">Patient A</span><h3>Milo</h3><p>Cat in carrier, open-mouth breathing, neck extended.</p></article><article><span class="badge neutral">Patient B</span><h3>Cooper</h3><p>Dog non-weight-bearing after a fall; alert and vocal.</p></article></div><div class="choice-grid"><button class="case-choice l6-decision" data-right="true">Alert the medical team about Milo and minimize handling</button><button class="case-choice l6-decision">Begin a complete history with Cooper first</button></div>`,
 `<span class="eyebrow">Triage</span><h2>Assign priority from observable threats</h2><p>Milo has an immediate breathing threat. Cooper is urgent and still requires prompt assessment and repeated observation.</p><div class="triage-summary"><strong>Milo — Immediate</strong><span>Respiratory distress signs</span><strong>Cooper — Urgent</strong><span>Trauma and pain; currently alert</span></div>`,
 `<span class="eyebrow">Primary survey</span><h2>Use a structured first look</h2><div class="abc-grid"><article><strong>A — Airway</strong><p>Is air moving? Is there obstruction or abnormal sound?</p></article><article><strong>B — Breathing</strong><p>Rate, effort, pattern, posture, and oxygenation concerns.</p></article><article><strong>C — Circulation</strong><p>Pulse quality, mucous membranes, CRT, bleeding, and perfusion.</p></article></div><button class="primary" id="recordPrimarySurvey">Record primary survey</button>`,
 `<span class="eyebrow">Team roles</span><h2>Use closed-loop communication</h2><div class="role-board"><label>Team Lead<select><option>DVM / Practitioner</option></select></label><label>Airway / breathing<select><option>Pet Nurse</option></select></label><label>Circulation / procedures<select><option>Pet Nurse</option></select></label><label>Recorder / runner<select><option>Nurse Aide</option></select></label></div><p class="safety-note"><strong>Closed loop</strong><span>Name the person, state the task, receive confirmation, and report when the task is complete.</span></p>`,
 `<span class="eyebrow">DVM-directed stabilization</span><h2>Support care without adding stress</h2><div class="timeline-row"><strong>0:00</strong><span>Medical team alerted; low-stress oxygen support prepared.</span></div><div class="timeline-row"><strong>0:02</strong><span>Focused visual assessment and monitoring initiated.</span></div><div class="timeline-row"><strong>0:05</strong><span>Directed interventions completed and documented.</span></div><p class="safety-note"><strong>Learning boundary</strong><span>Exact oxygen methods, medication protocols, doses, and procedures must follow Hannah-approved emergency standards and DVM direction.</span></p>`,
 `<span class="eyebrow">Reassessment</span><h2>Look for response or deterioration</h2><div class="lab-result-grid"><div class="lab-result"><span>Respiratory rate</span><strong>52 → 44</strong><small>Trend improving</small></div><div class="lab-result"><span>Effort</span><strong>Marked → moderate</strong><small>Still abnormal</small></div><div class="lab-result"><span>Mentation</span><strong>Responsive</strong><small>Continue close monitoring</small></div></div><button class="secondary" id="documentReassessment">Document and communicate</button>`,
 `<span class="eyebrow">New arrival</span><h2>Daisy begins seizing in the lobby</h2><p>The team must protect Daisy, time the event, alert the DVM, and maintain care for Milo and Cooper.</p><div class="choice-grid"><button class="case-choice l6-decision" data-right="true">Call for help, protect Daisy from injury, and start timing</button><button class="case-choice l6-decision">Place hands near Daisy's mouth to check the tongue</button><button class="case-choice l6-decision">Leave Milo unmonitored while everyone responds</button></div>`,
 `<span class="eyebrow">Emergency handoff</span><h2>Make the next team effective</h2><textarea rows="8" style="width:100%" placeholder="Patient and priority → immediate threat → actions completed → response → remaining concerns → next required reassessment"></textarea><button class="primary" id="saveEmergencyHandoff">Save practice handoff</button>`,
 `<span class="eyebrow">Debrief</span><h2>Review the system, not just the outcome</h2><p>The shift required continuous triage, clear role assignment, low-stress stabilization, serial reassessment, and concise handoffs. Emergency readiness depends on team systems established before the crisis.</p><button class="primary" id="completeEmergencyShift">Complete Level 6 preview</button>`
 ];
 document.querySelector('#l6CaseStageContent').innerHTML=stages[l6State.caseStep];
 const patient=['Multiple arrivals','Milo','Milo','Milo','Milo','Milo','Daisy','All patients','All patients'][l6State.caseStep];
 document.querySelector('#activeEmergencyPatient').textContent=patient;
 document.querySelector('#emergencyPriority').textContent=l6State.caseStep===0?'Unassigned':l6State.caseStep<6?'Immediate':l6State.caseStep===6?'Immediate — new arrival':'Multiple priorities';
 document.querySelector('#emergencyTeamStatus').textContent=l6State.caseStep<3?'Mobilizing':'Roles assigned';
 document.querySelector('#emergencyLocation').textContent=l6State.caseStep===6?'Lobby / Triage':l6State.caseStep>6?'ER handoff':'Emergency treatment';
 document.querySelectorAll('[data-l6-step]').forEach(b=>b.onclick=()=>{l6State.caseStep=+b.dataset.l6Step;persistL6();renderEmergencyShift()});
 document.querySelectorAll('.l6-decision').forEach(b=>b.onclick=()=>{b.classList.add('selected');toast(b.dataset.right==='true'?'Priority action recorded':'Reconsider safety and priority')});
 document.querySelector('#recordPrimarySurvey')?.addEventListener('click',()=>toast('Primary survey documented'));
 document.querySelector('#documentReassessment')?.addEventListener('click',()=>toast('Reassessment communicated'));
 document.querySelector('#saveEmergencyHandoff')?.addEventListener('click',()=>toast('Practice handoff saved'));
 document.querySelector('#completeEmergencyShift')?.addEventListener('click',()=>{l6State.completed=true;persistL6();toast('Emergency shift completed')});
}


/* ===== Level 9 — Hospitalized Patient Care ===== */
const l7Courses=[
 {title:'Treatment Plans',focus:'Translate DVM direction into a complete, current, actionable inpatient plan.',objectives:['Identify required plan elements','Verify ownership, frequency, route, and timing','Recognize when a plan requires clarification'],workflow:['Review active orders and patient goals','Confirm every treatment has complete instructions','Assign due times and accountable roles','Reconcile changes immediately','Document clarification and approval'],check:'Which action best prevents an outdated order from remaining active?',answer:'Reconcile the plan immediately after every approved change'},
 {title:'Treatment Timeline',focus:'Use the timeline as the shared source of truth for due, completed, delayed, and reassessed care.',objectives:['Read treatment status at a glance','Record completion in real time','Manage delays and dependencies safely'],workflow:['Review overdue and upcoming items at shift start','Complete only after treatment is performed','Record reason for delay or omission','Link reassessment to the treatment event','Escalate conflicts before care is missed'],check:'When should a treatment be marked complete?',answer:'Immediately after it is actually performed and documented'},
 {title:'Monitoring',focus:'Recognize trends, not isolated numbers, and connect observations to timely reassessment.',objectives:['Perform ordered monitoring consistently','Compare findings with baseline and trend','Escalate meaningful changes promptly'],workflow:['Confirm monitoring frequency and parameters','Observe the whole patient before entering values','Compare with previous findings','Recheck unexpected values','Escalate and document the response'],check:'What is the safest response to an unexpected monitored value?',answer:'Assess the patient, verify the value, compare the trend, and escalate'},
 {title:'Nursing Notes',focus:'Create objective, time-linked notes that communicate patient status, response, and next actions.',objectives:['Separate observation from interpretation','Document response to care','Write notes that support the next caregiver'],workflow:['Record date and time','Describe objective observations','Connect findings to treatments and reassessment','Document communications and directions','State pending actions and follow-up'],check:'Which note is most useful?',answer:'A time-stamped objective note describing findings, response, communication, and next action'},
 {title:'Escalation',focus:'Use stop-the-line authority and closed-loop communication when a hospitalized patient declines or care cannot be completed.',objectives:['Identify clinical and workflow triggers','Use concise escalation language','Confirm that responsibility transfers clearly'],workflow:['Recognize the concern','Stabilize within role and approved protocol','Contact the assigned DVM or escalation path','Use patient, change, concern, and request','Read back directions and document'],check:'When is escalation complete?',answer:'When the concern is received, directions are confirmed, and follow-up ownership is clear'},
 {title:'Shift Handoffs',focus:'Transfer responsibility without losing critical context, due care, risks, or Member commitments.',objectives:['Prepare a structured handoff','Prioritize unstable and time-sensitive patients','Confirm acceptance of responsibility'],workflow:['Update the record before handoff','Lead with patient stability and active concerns','Review due and overdue treatments','Identify pending diagnostics and communications','Use read-back and questions'],check:'What must happen before leaving the shift?',answer:'The receiving caregiver accepts the handoff and all urgent responsibilities are clear'},
 {title:'Discharge Preparation',focus:'Begin discharge planning early so medications, instructions, follow-up, and Member education are accurate and ready.',objectives:['Identify discharge dependencies','Reconcile instructions with the final plan','Use teach-back and document understanding'],workflow:['Track anticipated discharge criteria','Prepare draft instructions and medication list','Confirm final DVM directions','Schedule follow-up and resolve pending items','Review with the Member using teach-back'],check:'When should discharge preparation begin?',answer:'During hospitalization, not after the discharge decision is made'}
];
const l7Cases=[
 ['Declining Hospitalized Patient','Trend recognition, escalation, reassessment'],
 ['Missed Treatment','Delay documentation, patient assessment, recovery plan'],
 ['Updating Treatment Plans','Order reconciliation and timeline synchronization'],
 ['Member Communication','Status update, expectations, and documented follow-up']
];
const l7State=JSON.parse(localStorage.getItem('hannahLevel9')||'{"tab":"overview","caseStep":0,"completed":false,"courseProgress":{},"quizScore":0}');
function persistL7(){localStorage.setItem('hannahLevel9',JSON.stringify(l7State))}
function openLevel7(){switchView('level7');l7State.tab='overview';renderLevel7()}
function openSurgicalDay(){switchView('level7CaseRunner');renderSurgicalDay()}
function level9CourseModal(i){
 const c=l7Courses[i];
 openModal(`<span class="eyebrow">Level 9 lesson ${i+1} of 7</span><h1>${c.title}</h1><div class="detail-card"><strong>Why it matters</strong><span>${c.focus}</span></div><h3>Learning objectives</h3><ul>${c.objectives.map(x=>`<li>${x}</li>`).join('')}</ul><h3>Hannah standard workflow</h3><div class="timeline-list">${c.workflow.map((x,n)=>`<div class="timeline-row"><strong>${n+1}</strong><span>${x}</span></div>`).join('')}</div><h3>Interactive decision point</h3><p>${c.check}</p><div class="choice-grid"><button class="case-choice course-check" data-right="true">${c.answer}</button><button class="case-choice course-check">Wait until the end of the shift to resolve it</button></div><p class="safety-note"><strong>Competency evidence</strong><span>Knowledge check, simulation performance, record review, and direct manager or clinician observation.</span></p><button class="primary" id="completeL9Course" data-course="${i}">Mark lesson preview complete</button>`);
 document.querySelectorAll('.course-check').forEach(b=>b.onclick=()=>{b.classList.add('selected');toast(b.dataset.right==='true'?'Correct — safe workflow selected':'Review the Hannah workflow and choose the action that closes the loop')});
 document.querySelector('#completeL9Course')?.addEventListener('click',e=>{l7State.courseProgress[e.target.dataset.course]=100;persistL7();document.querySelector('#modal').close();renderLevel7();toast('Lesson preview completed')});
}
function renderLevel7(){
 document.querySelectorAll('[data-l7tab]').forEach(b=>b.classList.toggle('active',b.dataset.l7tab===l7State.tab));
 const host=document.querySelector('#level7Content');
 const completed=Object.keys(l7State.courseProgress).length;
 if(l7State.tab==='overview') host.innerHTML=`<div class="level-hero surgery-hero"><div><span class="eyebrow light">Level 9 learning path</span><h2>Hospitalized care is a continuous cycle of plan, action, reassessment, and communication.</h2><p>Level 9 connects the Hospitalization Board, treatment plan, timeline, monitoring, nursing documentation, escalation, handoffs, and discharge preparation in one reliable workflow.</p><div class="button-row"><button class="primary" id="overviewResumeSurgery">Open Luna’s hospitalization</button><button class="ghost" data-open-l7="curriculum">View curriculum</button></div></div><div class="readiness-ring"><strong>${Math.round((completed/7)*80+(l7State.completed?20:0))}%</strong><span>Level progress</span></div></div><div class="metric-grid"><article class="metric"><span>Lessons</span><strong>7</strong><small>Hospitalization workflow</small></article><article class="metric"><span>Simulations</span><strong>4</strong><small>High-risk decisions</small></article><article class="metric"><span>Competencies</span><strong>8</strong><small>Manager validation</small></article><article class="metric"><span>Job aids</span><strong>7</strong><small>Point-of-care tools</small></article></div><div class="dashboard-layout"><section class="panel span-2"><span class="eyebrow">Hospitalized-care cycle</span><h2>Keep the patient, plan, timeline, and team synchronized</h2><div class="pathway-strip">${['Assess','Plan','Schedule','Treat','Monitor','Escalate','Handoff','Discharge'].map((x,i)=>`<div><strong>${i+1}</strong><span>${x}</span></div>`).join('')}</div></section><section class="panel"><span class="eyebrow">Current simulation</span><h2>Luna’s Hospitalization</h2><p>Manage a changing inpatient case across two shifts and a discharge transition.</p><button class="primary full" id="overviewResumeSurgery2">Resume</button></section><section class="panel"><span class="eyebrow">Hannah systems</span><h2>Prototype integration</h2><p>Demonstrates how treatment-plan changes update the timeline, tasks, reassessment, handoff, and discharge readiness.</p></section></div>`;
 if(l7State.tab==='curriculum') host.innerHTML=`<div class="course-grid">${l7Courses.map((c,i)=>`<article class="course-card"><div class="course-top"><span class="course-number">${String(i+1).padStart(2,'0')}</span><span class="badge ${l7State.courseProgress[i]?'good':'neutral'}">${l7State.courseProgress[i]?'Complete':'Lesson'}</span></div><h2>${c.title}</h2><p>${c.focus}</p><div class="progress"><span style="width:${l7State.courseProgress[i]||0}%"></span></div><button class="secondary l7-course-open" data-course="${i}">${l7State.courseProgress[i]?'Review':'Open lesson'}</button></article>`).join('')}</div>`;
 if(l7State.tab==='checklist') host.innerHTML=renderTreatmentPlanBuilder();
 if(l7State.tab==='sterile') host.innerHTML=renderTimelineExercise();
 if(l7State.tab==='recovery') host.innerHTML=renderMonitoringExercise();
 if(l7State.tab==='cases') host.innerHTML=`<div class="case-grid">${l7Cases.map((c,i)=>`<article class="case-card"><span class="case-pill">Simulation ${i+1}</span><h2>${c[0]}</h2><p>${c[1]}</p><button class="secondary l9-sim-open" data-case="${i}">Launch simulation</button></article>`).join('')}</div>`;
 if(l7State.tab==='competencies') host.innerHTML=`<section class="panel"><div class="section-head"><div><span class="eyebrow">Competency Passport</span><h2>Level 9 validation plan</h2></div><button class="primary" id="requestL7Validation">Request observation</button></div><div class="competency-table"><div class="competency-row table-head"><strong>Competency</strong><span>Evidence</span><span>Status</span><span></span></div>${[['Build and reconcile a complete treatment plan','Simulation + record review','Ready'],['Maintain an accurate treatment timeline','Direct observation','Practice'],['Recognize and escalate a declining trend','Simulation + observation','Ready'],['Write objective nursing notes','Record review','Practice'],['Complete a structured shift handoff','Observed handoff','Practice'],['Prepare and teach discharge instructions','Observed communication','Not started']].map(c=>`<div class="competency-row"><strong>${c[0]}</strong><span>${c[1]}</span><span class="badge ${c[2]==='Ready'?'warning':'neutral'}">${c[2]}</span><span></span><button class="secondary">View</button></div>`).join('')}</div></section>`;
 document.querySelectorAll('[data-open-l7]').forEach(b=>b.onclick=()=>{l7State.tab=b.dataset.openL7;persistL7();renderLevel7()});
 document.querySelectorAll('.l7-course-open').forEach(b=>b.onclick=()=>level9CourseModal(+b.dataset.course));
 document.querySelectorAll('.l9-sim-open').forEach(b=>b.onclick=()=>{l7State.caseStep=+b.dataset.case===0?2:+b.dataset.case===1?4:+b.dataset.case===2?1:7;persistL7();openSurgicalDay()});
 document.querySelector('#overviewResumeSurgery')?.addEventListener('click',openSurgicalDay);document.querySelector('#overviewResumeSurgery2')?.addEventListener('click',openSurgicalDay);
 document.querySelector('#requestL7Validation')?.addEventListener('click',()=>openModal('<span class="eyebrow">Competency validation</span><h1>Request Level 9 observation</h1><p>Select the hospitalization competency, approved validator, hospital location, patient-care shift, and supporting evidence.</p><button class="primary" onclick="document.querySelector(\'#modal\').close()">Submit request</button>'));
 bindLevel9Tools();
}
function renderTreatmentPlanBuilder(){
 const rows=[['IV fluid therapy','Continuous','Pet Nurse','Active'],['Prescribed medication','BID','Pet Nurse','Active'],['Pain reassessment','Every 4 hours','Pet Nurse','Active'],['DVM reassessment','Morning rounds','DVM','Active'],['Member update','By 2:00 PM','TC / DVM','Pending']];
 return `<section class="panel"><div class="section-head"><div><span class="eyebrow">Interactive treatment plan</span><h2>Build a complete, actionable plan</h2><p>Review every item for what, who, when, status, and reassessment. Clinical details remain placeholders pending Hannah approval.</p></div><button class="primary" id="validatePlan">Validate plan</button></div><div class="competency-table"><div class="competency-row table-head"><strong>Treatment / task</strong><span>Frequency</span><span>Owner</span><span>Status</span></div>${rows.map(r=>`<div class="competency-row"><strong>${r[0]}</strong><span>${r[1]}</span><span>${r[2]}</span><select class="plan-status"><option>${r[3]}</option><option>Clarification needed</option><option>Held by DVM</option><option>Complete</option></select></div>`).join('')}</div><div id="planResult" class="safety-note"><strong>Plan integrity</strong><span>A treatment plan is not ready until every active item can be understood and performed without guessing.</span></div></section>`;
}
function renderTimelineExercise(){
 const events=[['08:00','Baseline assessment','Completed'],['09:00','Medication due','Completed'],['10:00','Monitoring','Due now'],['10:30','Diagnostic sample','Pending result'],['12:00','Medication due','Upcoming'],['14:00','Member update','Upcoming']];
 return `<section class="panel"><div class="section-head"><div><span class="eyebrow">Treatment timeline</span><h2>Manage due care and plan changes in real time</h2><p>A new DVM order changes monitoring frequency. Select the safest workflow.</p></div></div><div class="timeline-list">${events.map(e=>`<div class="timeline-row"><strong>${e[0]}</strong><span>${e[1]}</span><span class="badge ${e[2]==='Due now'?'warning':'neutral'}">${e[2]}</span></div>`).join('')}</div><div class="choice-grid"><button class="case-choice timeline-choice" data-right="true">Update the active plan, regenerate affected timeline tasks, verify the next due time, and communicate the change</button><button class="case-choice timeline-choice">Write the change in a note and leave the old timeline unchanged</button></div><div id="timelineFeedback"></div></section>`;
}
function renderMonitoringExercise(){
 return `<section class="panel"><div class="section-head"><div><span class="eyebrow">Monitoring & trend recognition</span><h2>See the patient behind the numbers</h2><p>Luna’s latest assessment differs from her established trend. Exact clinical thresholds are intentionally excluded.</p></div><button class="secondary" id="addNursingNote">Write nursing note</button></div><div class="lab-result-grid"><div class="lab-result"><span>Mentation</span><strong>Less responsive</strong><small>Changed from prior check</small></div><div class="lab-result"><span>Respiratory effort</span><strong>Increased</strong><small>Verify and observe patient</small></div><div class="lab-result"><span>Perfusion indicators</span><strong>Changed</strong><small>Trend requires escalation</small></div><div class="lab-result"><span>Comfort</span><strong>Not settled</strong><small>Reassess after intervention</small></div></div><div class="choice-grid"><button class="case-choice monitor-choice" data-right="true">Stay with Luna, verify findings, notify the DVM using closed-loop communication, follow approved directions, and document reassessment</button><button class="case-choice monitor-choice">Enter the values and wait for the next scheduled check</button></div></section>`;
}
function bindLevel9Tools(){
 document.querySelector('#validatePlan')?.addEventListener('click',()=>{document.querySelector('#planResult').innerHTML='<strong>Plan check complete</strong><span>All items have an owner, timing, status, and a clear next action. Any clinical ambiguity still requires DVM clarification.</span>';toast('Treatment plan validated')});
 document.querySelectorAll('.timeline-choice,.monitor-choice').forEach(b=>b.onclick=()=>{b.classList.add('selected');toast(b.dataset.right==='true'?'Safe closed-loop workflow selected':'This option leaves a patient-care loop open')});
 document.querySelector('#addNursingNote')?.addEventListener('click',()=>openModal('<span class="eyebrow">Practice nursing note</span><h1>Document the change objectively</h1><textarea rows="10" style="width:100%" placeholder="Time, objective patient findings, comparison with prior trend, DVM notification, directions received, treatment performed, response, and next reassessment..."></textarea><button class="primary" onclick="document.querySelector(\'#modal\').close()">Save practice note</button>'));
}
function renderSurgicalDay(){
 const labels=['Admission','Plan','Baseline','Decline','Escalation','Plan change','Handoff','Member update','Discharge'];
 document.querySelector('#l7CaseStageNav').innerHTML=labels.map((x,i)=>`<button data-l7-step="${i}" class="${i===l7State.caseStep?'active':''}">${i+1}. ${x}</button>`).join('');
 document.querySelector('#l7CaseStepLabel').textContent=labels[l7State.caseStep];document.querySelector('#l7CaseProgress').style.width=((l7State.caseStep+1)/labels.length*100)+'%';
 const stages=[
 `<span class="eyebrow">Hospital admission</span><h2>Start with a complete patient and plan handoff</h2><p>Luna is admitted for ongoing treatment and monitoring. The admission record contains active concerns, ordered care, pending diagnostics, Member commitments, and DVM instructions.</p><div class="choice-grid"><button class="case-choice l7-decision" data-right="true">Verify two identifiers, current status, active orders, monitoring frequency, due treatments, escalation plan, and communication expectations</button><button class="case-choice l7-decision">Begin care from the schedule and review the full record later</button></div>`,
 `<span class="eyebrow">Treatment plan</span><h2>Convert directions into accountable work</h2><p>One medication order lacks a clearly documented next due time, and the reassessment instruction is incomplete.</p><div class="choice-grid"><button class="case-choice l7-decision" data-right="true">Pause that item, clarify with the DVM, then update the plan and timeline before assigning it</button><button class="case-choice l7-decision">Choose a reasonable time based on the prior shift</button></div>`,
 `<span class="eyebrow">Baseline monitoring</span><h2>Establish the trend before interpreting change</h2><div class="abc-grid"><article><strong>Whole patient</strong><p>Mentation, posture, breathing, comfort, interaction, and elimination.</p></article><article><strong>Ordered measures</strong><p>Collect consistently using approved technique and frequency.</p></article><article><strong>Context</strong><p>Compare with prior findings, treatments, diagnostics, and environment.</p></article></div><button class="primary" id="recordPrep">Record baseline assessment</button>`,
 `<span class="eyebrow">Declining patient simulation</span><h2>Luna no longer matches her baseline</h2><p>Her responsiveness, breathing pattern, comfort, and monitored findings have changed since the last assessment.</p><div class="choice-grid"><button class="case-choice l7-decision" data-right="true">Remain with Luna, verify the findings, call for assistance, and escalate immediately using the approved chain</button><button class="case-choice l7-decision">Document the changes and reassess at the next scheduled interval</button></div><p class="safety-note"><strong>Prototype boundary</strong><span>Exact thresholds, emergency interventions, medications, and DVM orders must come from Hannah-approved clinical protocols.</span></p>`,
 `<span class="eyebrow">Closed-loop escalation</span><h2>Communicate the patient, change, concern, and request</h2><div class="role-board"><label>Patient<input value="Luna — hospitalized patient" readonly></label><label>Change<input value="Meaningful decline from baseline" readonly></label><label>Concern<input value="Patient requires immediate reassessment" readonly></label><label>Request<input value="DVM bedside assessment and directions" readonly></label></div><button class="primary" id="saveCountRecord">Read back and document directions</button>`,
 `<span class="eyebrow">Updating treatment plans</span><h2>The DVM changes the plan</h2><p>Monitoring becomes more frequent, one treatment is held, and a new reassessment task is added.</p><div class="choice-grid"><button class="case-choice l7-decision" data-right="true">Update the approved treatment plan, cancel or hold obsolete tasks, generate new timeline items, verify ownership and timing, and notify the team</button><button class="case-choice l7-decision">Add the new instructions while leaving prior tasks active for reference</button></div>`,
 `<span class="eyebrow">Shift handoff</span><h2>Transfer responsibility without losing risk</h2><div class="timeline-row"><strong>Current stability</strong><span>State the trend and most recent reassessment first.</span></div><div class="timeline-row"><strong>Due care</strong><span>Review upcoming, delayed, held, and conditional tasks.</span></div><div class="timeline-row"><strong>Open loops</strong><span>Pending diagnostics, DVM follow-up, Member update, and discharge barriers.</span></div><button class="primary" id="recordRecovery">Complete read-back handoff</button>`,
 `<span class="eyebrow">Member communication</span><h2>Give an accurate update without overpromising</h2><textarea rows="8" style="width:100%" placeholder="Explain Luna’s current status, what has changed, what the team is doing, what remains uncertain, when the next update will occur, and who will provide it..."></textarea><button class="primary" id="saveSurgicalDischarge">Save practice communication</button>`,
 `<span class="eyebrow">Discharge preparation</span><h2>Close every patient-care and Member communication loop</h2><p>Luna meets DVM-directed discharge criteria. Reconcile final medications, instructions, warning signs, follow-up, pending results, and contact information.</p><div class="choice-grid"><button class="case-choice l7-decision" data-right="true">Review final DVM directions, use Member teach-back, document understanding, and confirm all pending follow-up ownership</button><button class="case-choice l7-decision">Provide the printed instructions and ask whether the Member has questions</button></div><button class="primary" id="completeSurgicalDay">Complete Level 9 simulation</button>`
 ];
 document.querySelector('#l7CaseStageContent').innerHTML=stages[l7State.caseStep];
 const phases=['Admission','Planning','Monitoring','Declining','Escalation','Plan update','Handoff','Communication','Discharge'];
 const locations=['Hospitalization Intake','Hospitalization Board','Treatment Area','Treatment Area','Treatment Area','Hospitalization Board','Treatment Area','Communication Desk','Discharge Room'];
 document.querySelector('#surgeryPhase').textContent=phases[l7State.caseStep];document.querySelector('#surgeryLocation').textContent=locations[l7State.caseStep];document.querySelector('#surgerySafety').textContent=l7State.caseStep<3?'Plan active':l7State.caseStep<6?'Escalation active':'Transition controlled';
 document.querySelectorAll('[data-l7-step]').forEach(b=>b.onclick=()=>{l7State.caseStep=+b.dataset.l7Step;persistL7();renderSurgicalDay()});
 document.querySelectorAll('.l7-decision').forEach(b=>b.onclick=()=>{b.classList.add('selected');toast(b.dataset.right==='true'?'Safe hospitalization action recorded':'This choice leaves a safety or communication loop open')});
 document.querySelector('#recordPrep')?.addEventListener('click',()=>toast('Baseline assessment documented'));document.querySelector('#saveCountRecord')?.addEventListener('click',()=>toast('Directions read back and documented'));document.querySelector('#recordRecovery')?.addEventListener('click',()=>toast('Structured handoff completed'));document.querySelector('#saveSurgicalDischarge')?.addEventListener('click',()=>toast('Member communication saved'));document.querySelector('#completeSurgicalDay')?.addEventListener('click',()=>{l7State.completed=true;persistL7();toast('Level 9 simulation completed')});
}

// Intercept Medical Academy actions before the generic prototype modal.
document.addEventListener('click',e=>{
 const academy=e.target.closest('.academy-open');
 if(academy&&academy.dataset.title==='Medical Academy'){e.preventDefault();e.stopImmediatePropagation();openMedicalAcademy()}
},true);
// Intercept Member Services Academy actions before the generic prototype modal.
document.addEventListener('click',e=>{
 const academy=e.target.closest('.academy-open');
 if(academy&&academy.dataset.title==='Member Services Academy'){e.preventDefault();e.stopImmediatePropagation();openMemberServicesAcademy()}
},true);
// Resume routes to a real course when the active role has one; otherwise it keeps
// the existing Medical Academy prototype behavior.
document.querySelector('#resumeLessonBtn')?.addEventListener('click',e=>{
 if(liveCourseForRole(state.role)) return;
 e.stopImmediatePropagation();openMedicalAcademy();
},true);
document.querySelector('#openLevel5Btn')?.addEventListener('click',()=>openLevel5());
document.querySelector('#backToMedicalAcademy')?.addEventListener('click',openMedicalAcademy);
document.querySelector('#resumeBellaBtn')?.addEventListener('click',openBellaCase);
document.querySelector('#exitLevel5Case')?.addEventListener('click',()=>openLevel5());
document.querySelector('#level5ResourcesBtn')?.addEventListener('click',()=>openModal('<span class="eyebrow">Level 5 resources</span><h1>Internal Medicine resource library</h1><p>Approved Hannah protocols, Diagnostic Workflow Hub pathways, case job aids, and clinical references will appear here. Content not supported by approved sources remains clearly marked as pending review.</p>'));
document.querySelector('#openAskHannahCase')?.addEventListener('click',()=>{switchView('ask');document.querySelector('#askInput').value='How should I present Bella’s vomiting case to the DVM?'});
document.querySelectorAll('[data-l5tab]').forEach(b=>b.onclick=()=>{l5State.tab=b.dataset.l5tab;persist();renderLevel5()});

document.querySelector('#backToMedicalAcademyL6')?.addEventListener('click',openMedicalAcademy);
document.querySelector('#resumeEmergencyBtn')?.addEventListener('click',openEmergencyShift);
document.querySelector('#exitLevel6Case')?.addEventListener('click',()=>openLevel6());
document.querySelector('#level6ResourcesBtn')?.addEventListener('click',()=>openModal('<span class="eyebrow">Level 6 resources</span><h1>Emergency & Critical Care resource library</h1><p>Approved triage criteria, CPR standards, crash-cart checklists, emergency drug protocols, oxygen-support procedures, hospitalization standards, and role permissions will appear here after clinical review.</p><p class="safety-note"><strong>Prototype boundary</strong><span>This build intentionally avoids inventing doses, critical thresholds, or treatment protocols not supported by Hannah-approved sources.</span></p>'));
document.querySelector('#openAskHannahEmergency')?.addEventListener('click',()=>{switchView('ask');document.querySelector('#askInput').value='What is the approved Hannah emergency triage and escalation workflow?'});
document.querySelectorAll('[data-l6tab]').forEach(b=>b.onclick=()=>{l6State.tab=b.dataset.l6tab;persistL6();renderLevel6()});

document.querySelector('#backToMedicalAcademyL7')?.addEventListener('click',openMedicalAcademy);
document.querySelector('#resumeSurgeryBtn')?.addEventListener('click',openSurgicalDay);
document.querySelector('#exitLevel7Case')?.addEventListener('click',()=>openLevel7());
document.querySelector('#level7ResourcesBtn')?.addEventListener('click',()=>openModal('<span class="eyebrow">Level 9 resources</span><h1>Hospitalized Patient Care job-aid library</h1><p>Treatment-plan checklist, timeline status guide, monitoring trend sheet, nursing-note template, escalation script, shift-handoff checklist, and discharge-readiness guide.</p><p class="safety-note"><strong>Clinical governance</strong><span>Production content must use Hannah-approved hospitalization, monitoring, escalation, documentation, medication, discharge, and role-permission standards.</span></p>'));
document.querySelector('#openAskHannahSurgery')?.addEventListener('click',()=>{switchView('ask');document.querySelector('#askInput').value='What is the approved Hannah hospitalized-patient treatment plan, monitoring, escalation, handoff, and discharge workflow?'});
document.querySelectorAll('[data-l7tab]').forEach(b=>b.onclick=()=>{l7State.tab=b.dataset.l7tab;persistL7();renderLevel7()});


/* ===== Levels 10–12 Complete Prototype ===== */
const upperLevels={
 10:{title:'Member Communication',subtitle:'Clear information. Shared decisions. Compassionate follow-through.',tabs:['Overview','Lessons','Practice Lab','Simulations','Competencies'],courses:[
  {title:'Medical Education',why:'Members make better decisions when medical information is organized, understandable, and connected to their Pet.',objectives:['Explain medical concepts in plain language','Check understanding without judgment','Separate known facts from uncertainty'],foundation:'Use short segments, familiar words, visual support, and teach-back. Avoid jargon or explain it immediately.',workflow:['Confirm what the Member already understands','State the main message first','Explain what is known, suspected, and still being evaluated','Connect information to the Pet and next decision','Ask the Member to explain the plan in their own words'],decision:'The Member nods but cannot describe the plan. What should you do?',answer:'Re-explain the key point in a different way and use teach-back again',job:'Plain-language medical education checklist'},
  {title:'Delivering Diagnostic Recommendations',why:'A recommendation is easier to evaluate when the Member understands the clinical question, value, limits, and next step.',objectives:['Present the clinical question before the test','Explain benefits and limitations','Confirm the decision and document it'],foundation:'Diagnostic conversations should explain what the team is trying to learn, how the result may change care, and what uncertainty may remain.',workflow:['Summarize the current concern','Name the recommended diagnostic and clinical question','Explain how results may affect the plan','Discuss timing, limitations, and alternatives within role','Confirm the Member decision and document'],decision:'The Member asks, “Do we really need this test?”',answer:'Explain the question the test is intended to answer and how the result could change care',job:'Diagnostic recommendation conversation map'},
  {title:'Financial Discussions',why:'Transparent financial conversations reduce surprises while protecting trust and access to informed choices.',objectives:['Discuss cost without judgment','Separate medical recommendation from payment logistics','Escalate financial exceptions appropriately'],foundation:'Use neutral language, confirm what is included, avoid assumptions about affordability, and never promise unapproved discounts or outcomes.',workflow:['Confirm the recommended plan is understood','Review the authorized estimate or financial information','Pause for questions','Discuss approved alternatives only with the appropriate clinician','Confirm authorization, declined items, and next steps'],decision:'A Member says the recommendation is more than expected.',answer:'Acknowledge the concern, review the approved information clearly, and involve the appropriate clinician for medical alternatives',job:'Financial discussion and authorization checklist'},
  {title:'Difficult Conversations',why:'Concerns handled with calm structure can restore trust and reveal what the Member needs most.',objectives:['De-escalate without becoming defensive','Identify the underlying concern','Set a clear next step and owner'],foundation:'Listen first, acknowledge impact, gather facts, avoid speculation, and make realistic commitments.',workflow:['Create space and listen without interruption','Reflect the concern and impact','Clarify facts and desired resolution','State what you can do now and what requires review','Confirm owner, timing, and follow-up'],decision:'A Member is angry and repeats the same concern.',answer:'Acknowledge the impact, summarize the concern, and clarify the specific outcome they are seeking',job:'Difficult-conversation response guide'},
  {title:'End-of-Life Communication',why:'Compassionate, unhurried communication helps families understand options and feel supported during an emotionally difficult time.',objectives:['Use clear and compassionate language','Avoid euphemisms that create confusion','Support choice and privacy without pressure'],foundation:'Follow clinician direction, use the Pet and Member’s preferred names, pause often, and never rush or overstate certainty.',workflow:['Confirm the clinician has explained the medical situation','Ask what the Member understands and needs','Use direct, compassionate language','Explain the process and choices within role','Confirm wishes, privacy needs, and next steps'],decision:'The Member asks whether euthanasia means their Pet will suffer.',answer:'Respond compassionately, explain the process within your role, and involve the clinician for medical details',job:'End-of-life communication and room-readiness guide'},
  {title:'Discharge Instructions',why:'Discharge succeeds only when the Member can carry out the plan and knows what should trigger follow-up.',objectives:['Reconcile instructions with the final plan','Prioritize key home-care actions','Use teach-back and document understanding'],foundation:'Written instructions support—not replace—a structured conversation. Highlight medications, feeding, activity, warning signs, and follow-up.',workflow:['Verify final DVM directions and medication list','Organize instructions by what to do today, later, and if concerned','Demonstrate unfamiliar tasks when needed','Use teach-back for medications and warning signs','Document understanding and unresolved questions'],decision:'The Member says they will read the instructions at home.',answer:'Review the highest-risk instructions now and use teach-back before departure',job:'Discharge excellence checklist'}],
 simulations:[['Explaining an uncertain diagnosis','Educate without overpromising and identify the next decision.'],['Diagnostic recommendation and cost concern','Separate medical value, financial information, and approved alternatives.'],['Difficult service-recovery conversation','Listen, clarify impact, and establish ownership.'],['End-of-life and discharge communication','Use compassionate clarity, privacy, and teach-back.']],competencies:['Uses plain language and teach-back','Presents diagnostic value and limitations','Discusses finances neutrally and accurately','De-escalates and identifies the underlying concern','Uses compassionate end-of-life language','Delivers complete discharge education']},
 11:{title:'Advanced Medicine',subtitle:'Advanced pattern recognition, specialty support, and complex patient coordination.',tabs:['Overview','Lessons','Case Conference','ICU Lab','Competencies'],courses:[
  {title:'Oncology',why:'Complex cancer cases require accurate staging support, symptom monitoring, safe handling, and coordinated communication.',objectives:['Describe staging and treatment goals at a high level','Recognize common supportive-care needs','Follow hazardous-drug safety requirements'],foundation:'Production content must be approved by Hannah clinical leadership and applicable safety standards.',workflow:['Confirm diagnosis, staging plan, and treatment intent','Prepare ordered diagnostics and safe-handling controls','Monitor patient response and adverse effects','Document trends and escalation concerns','Coordinate Member updates and follow-up'],decision:'A patient receiving chemotherapy develops a meaningful new symptom.',answer:'Assess within role, use required safety precautions, and escalate promptly to the supervising clinician',job:'Oncology visit and monitoring checklist'},
  {title:'Neurology',why:'Neurologic patients can deteriorate quickly and benefit from consistent examination, localization support, and serial trends.',objectives:['Recognize major neurologic presentation categories','Perform consistent clinician-directed observations','Escalate meaningful neurologic change'],foundation:'Use approved neurologic assessment methods; do not infer diagnosis from one sign.',workflow:['Identify presenting complaint and immediate stability','Record mentation, gait, posture, cranial observations, and pain as directed','Compare with baseline and prior findings','Protect patient safety and mobility','Escalate and document change'],decision:'A hospitalized neurologic patient is less responsive than baseline.',answer:'Remain with the patient, verify the change, protect safety, and escalate immediately',job:'Serial neurologic observation sheet'},
  {title:'Ophthalmology',why:'Eye conditions may be painful and vision-threatening, so precise observation and timely escalation matter.',objectives:['Recognize urgent ocular warning signs','Support approved examination and diagnostics','Protect the eye and prevent delays'],foundation:'Avoid pressure or manipulation when globe integrity is uncertain; follow clinician direction and approved protocols.',workflow:['Identify pain, vision concern, trauma, discharge, redness, or globe change','Protect from self-trauma','Prepare ordered ocular diagnostics and supplies','Document findings consistently','Escalate worsening pain, vision, or structural concern'],decision:'A patient’s eye appears suddenly enlarged and painful.',answer:'Prevent self-trauma and obtain immediate clinician assessment',job:'Urgent ocular assessment support guide'},
  {title:'Cardiology',why:'Cardiac patients require careful low-stress assessment, trend recognition, medication accuracy, and discharge education.',objectives:['Recognize common perfusion and breathing concerns','Collect reliable serial measurements','Support medication and follow-up accuracy'],foundation:'Respiratory effort, perfusion, comfort, and trends often matter more than a single isolated number.',workflow:['Use low-stress observation before handling','Collect ordered cardiovascular and respiratory measures','Compare trends with treatments and diagnostics','Escalate meaningful deterioration','Reconcile medications and home monitoring at discharge'],decision:'A cardiac patient’s resting breathing pattern worsens.',answer:'Minimize stress, reassess, and escalate promptly rather than waiting for the next routine check',job:'Cardiac monitoring trend guide'},
  {title:'Ultrasound',why:'Reliable preparation, patient positioning, image labeling, and documentation improve diagnostic usefulness.',objectives:['Prepare patient and equipment correctly','Support efficient image acquisition','Maintain accurate labels and records'],foundation:'Image interpretation is limited to qualified clinicians; support team members focus on preparation, acquisition assistance, and documentation.',workflow:['Confirm indication, patient, and ordered study','Prepare equipment, patient, and positioning','Support safe restraint or sedation workflow','Label and save images accurately','Document completion and follow-up owner'],decision:'The saved images have incomplete patient labels.',answer:'Stop and correct labeling before the study is finalized or shared',job:'Ultrasound preparation and image-management checklist'},
  {title:'Advanced Anesthesia',why:'Higher-risk patients require individualized preparation, vigilant monitoring, rapid communication, and deliberate recovery.',objectives:['Connect patient risk to monitoring plans','Recognize concerning trends early','Support structured anesthesia handoffs'],foundation:'Exact drugs, doses, thresholds, and interventions must follow approved protocols and DVM direction.',workflow:['Review patient risk, procedure, and contingency plan','Verify equipment, monitoring, and emergency readiness','Record continuous trends and interventions','Communicate changes using closed loop','Transfer to recovery with risks and next reassessment'],decision:'Two monitored values and patient appearance worsen together.',answer:'Verify equipment while immediately alerting the anesthetist and preparing directed support',job:'Advanced anesthesia readiness and handoff guide'},
  {title:'ICU',why:'ICU safety depends on integrated plans, high-frequency reassessment, accurate documentation, and rapid escalation.',objectives:['Prioritize competing ICU tasks','Interpret trends in context','Coordinate team communication and Member updates'],foundation:'Use the active treatment plan and timeline as shared sources of truth.',workflow:['Verify active problems, goals, and monitoring frequency','Organize time-critical and conditional tasks','Perform and document serial reassessments','Escalate deviations and update the plan','Complete structured handoff and open-loop review'],decision:'Two ICU patients need attention at the same time.',answer:'Triage immediate risk, call for help, and redistribute tasks with explicit ownership',job:'ICU prioritization and open-loop checklist'},
  {title:'Mechanical Ventilation',why:'When applicable, ventilated patients require specialized equipment competency, continuous monitoring, and immediate escalation.',objectives:['Describe ventilation workflow roles','Recognize equipment and patient alarms','Support documentation and emergency response'],foundation:'This module is conditional and must only be deployed if Hannah provides mechanical ventilation with approved equipment, protocols, training, and clinical oversight.',workflow:['Verify indication, team roles, equipment, and backup plan','Complete equipment and circuit checks','Monitor patient, ventilator, and ordered diagnostics','Respond to alarms using approved troubleshooting sequence','Document changes and communicate continuously'],decision:'A ventilator alarm sounds and the patient changes clinically.',answer:'Call for immediate help, assess the patient first, and follow the approved alarm response sequence',job:'Mechanical ventilation readiness checklist'}],
 simulations:[['Complex oncology follow-up','Identify adverse-effect concerns and coordinate staging or supportive-care follow-up.'],['Neurologic decline','Compare serial findings and escalate deterioration.'],['High-risk anesthesia event','Verify equipment, recognize trends, and use closed-loop response.'],['Two-patient ICU prioritization','Triage risk and redistribute care without losing open loops.']],competencies:['Supports complex specialty workflows within role','Collects consistent serial assessments','Recognizes and escalates specialty red flags','Maintains advanced anesthesia monitoring records','Prioritizes ICU care and open loops','Uses specialty-specific safety controls']},
 12:{title:'Hannah Standards of Excellence',subtitle:'One connected operating model from first concern through documented follow-through.',tabs:['Overview','Standards','Workflow Map','Quality Audit','Competencies'],courses:[
  {title:'Diagnostic Workflow Hub',why:'The Hub standardizes diagnostic choices, approvals, documentation, and follow-through around presenting complaints.',objectives:['Navigate by presenting complaint','Use approved pathways and permissions','Close result and follow-up loops'],foundation:'Start with the complaint and clinical question—not an assumed diagnosis.',workflow:['Select the presenting complaint or symptom','Review approved pathway and decision points','Complete required request or approval','Place authorized orders using the correct role and PIN','Document results, interpretation owner, and follow-up'],decision:'A requested outside test is not on the approved pathway.',answer:'Pause and follow the outside diagnostic approval process before ordering',job:'Diagnostic Workflow Hub quick guide'},
  {title:'Hannahware Clinical Documentation',why:'The clinical record is the shared legal and patient-care account of what was observed, decided, done, and communicated.',objectives:['Document contemporaneously and objectively','Connect assessment, plan, and follow-up','Correct errors without obscuring history'],foundation:'Use approved templates and role permissions; avoid unsupported conclusions or copied-forward inaccuracies.',workflow:['Confirm correct Member and Pet','Record relevant history and objective observations','Document clinician assessment and active plan','Record treatments, response, communications, and authorizations','Review for completeness and route open follow-up'],decision:'A copied note contains information that is no longer accurate.',answer:'Correct the current note and preserve an accurate audit trail rather than leaving the error in place',job:'Clinical documentation quality checklist'},
  {title:'Hospitalization Board',why:'The board keeps patient status, plan, ownership, timing, and open risks visible across the team.',objectives:['Maintain accurate patient status','Use the board during huddles and handoffs','Resolve discrepancies with the treatment plan'],foundation:'The board is a coordination surface; the approved medical record and active plan remain authoritative.',workflow:['Add or verify the patient at admission','Display current status, location, clinician, and care ownership','Review due, delayed, held, and conditional care','Update changes and escalation status promptly','Reconcile at handoff and discharge'],decision:'The board and treatment plan show different monitoring frequencies.',answer:'Stop and reconcile the discrepancy with the active clinician-directed plan',job:'Hospitalization Board reconciliation guide'},
  {title:'Treatment Timeline',why:'A synchronized timeline turns treatment-plan changes into actionable tasks with clear ownership.',objectives:['Generate accurate tasks from the plan','Handle late, held, changed, and missed care','Preserve an auditable timeline'],foundation:'Never leave obsolete tasks active after a plan change.',workflow:['Verify each order, frequency, start time, and conditions','Generate timeline tasks and assign ownership','Record completion, response, delay, hold, or variance','Update tasks immediately when the plan changes','Escalate missed or unsafe care and document resolution'],decision:'A DVM reduces treatment frequency.',answer:'Update the plan and regenerate or cancel affected timeline tasks so only current care remains active',job:'Treatment Timeline status and exception guide'},
  {title:'Outside Diagnostic Approval',why:'Approval controls protect clinical appropriateness, cost oversight, and complete records.',objectives:['Identify tests requiring approval','Complete required submission before processing','Track the decision and result owner'],foundation:'Only authorized roles place orders, and required forms and approvals must be complete.',workflow:['Identify the clinical question and proposed outside test','Use the Diagnostic Workflow Hub','Submit the required approval form','Obtain documented authorization','Place the order and track result review and Member communication'],decision:'The sample is ready but approval is missing.',answer:'Do not process the outside test until the required approval workflow is complete',job:'Outside diagnostic approval checklist'},
  {title:'Medical Records Workflow',why:'A centralized request process protects privacy, tracks authorization and payment, and prevents requests from being lost.',objectives:['Initiate a request correctly','Prepare the Member for authorization','Locate request status'],foundation:'Do not place medical-record requests in Slack.',workflow:['Open the Member profile and Active Hannah Pets','Select Medical Records Request for each Pet','Confirm the Member email','Prepare the Member for the payment authorization email','Use the report and Member Communication to check status'],decision:'A Member says they already submitted a request.',answer:'Check the Medical Records Request Report, then Member Communication if it is not listed',job:'Medical records request quick guide'},
  {title:'Cycle of Service in Medical',why:'Consistent ownership from arrival through departure reduces waiting, confusion, and missed communication.',objectives:['Clarify ownership at each touchpoint','Manage flow and Member expectations','Close clinical and service loops'],foundation:'The Treatment Coordinator supports traffic and communication, but every team member owns the experience.',workflow:['Prepare for arrival and identify urgency','Complete welcome, history, and handoff','Coordinate exam-room and treatment flow','Update the Member during delays or changes','Complete discharge, follow-up, and room readiness'],decision:'The team is delayed and the Member has not received an update.',answer:'Provide an honest update, next checkpoint, and clear owner before the Member must ask',job:'Medical Cycle of Service checklist'},
  {title:'Discharge Excellence',why:'A complete discharge protects the patient after leaving and helps the Member act confidently.',objectives:['Reconcile the final plan','Use teach-back','Assign all pending follow-up'],foundation:'Departure is not complete until medication, warning-sign, follow-up, and communication loops are closed.',workflow:['Verify discharge criteria and final directions','Reconcile medications and written instructions','Review home care, warning signs, and follow-up','Use teach-back and answer questions','Document understanding and pending ownership'],decision:'A diagnostic result is still pending at discharge.',answer:'Name the result, who will review it, who will contact the Member, and the expected follow-up process',job:'Discharge Excellence audit tool'},
  {title:'Phone Triage Standards',why:'Prompt, structured phone response can reduce dangerous delays and improve hospital readiness.',objectives:['Answer and route calls promptly','Recognize emergency warning signs','Complete contextual handoffs'],foundation:'All calls should be answered within three rings; medical advice and disposition must stay within role.',workflow:['Answer promptly with the approved greeting','Identify caller, Pet, location, and main concern','Recognize urgency and involve medical team','Give approved direction without exceeding role','Document and hand off context, symptoms, and ETA'],decision:'A caller describes breathing difficulty and pale gums.',answer:'Keep the caller engaged, alert medical team, and direct immediate evaluation using the approved emergency workflow',job:'Phone triage and high-volume call guide'},
  {title:'Quality Assurance Audits',why:'Audits convert standards into measurable reliability and targeted coaching.',objectives:['Audit evidence objectively','Distinguish isolated error from system pattern','Assign corrective action and follow-up'],foundation:'Use defined criteria, representative samples, and respectful feedback; avoid changing standards after reviewing results.',workflow:['Define the standard and evidence source','Select the review period and sample','Score each criterion consistently','Analyze individual and system contributors','Assign correction, owner, due date, and re-audit'],decision:'An audit reveals repeated missing approvals across both hospitals.',answer:'Address immediate cases, analyze the shared process, coach accountable roles, and schedule a documented re-audit',job:'Quality assurance audit worksheet'}],
 simulations:[['Presenting complaint to approved diagnostic pathway','Navigate the Hub, permissions, approval, and follow-up.'],['Hospitalized patient system reconciliation','Align board, plan, timeline, notes, and handoff.'],['Medical records and Member communication','Initiate, track, and explain the centralized request.'],['Quality audit and corrective action','Score evidence, identify patterns, and assign re-audit ownership.']],competencies:['Uses Diagnostic Workflow Hub correctly','Documents complete and objective clinical records','Reconciles hospitalization board, plan, and timeline','Completes outside diagnostic approval','Initiates and tracks medical records requests','Applies Cycle of Service and phone standards','Delivers discharge excellence','Performs objective quality audits']}
};
let upperState=JSON.parse(localStorage.getItem('hlsLevels10to12')||'{}');
[10,11,12].forEach(n=>upperState[n]??={tab:'Overview',completedCourses:[],completedSimulations:[],competencies:[]});
const saveUpper=()=>localStorage.setItem('hlsLevels10to12',JSON.stringify(upperState));
function openUpperLevel(n,tab){if(tab)upperState[n].tab=tab;saveUpper();renderUpperLevel(n);switchView('level'+n)}
function renderUpperLevel(n){
 const d=upperLevels[n],s=upperState[n],host=document.querySelector('#level'+n+'Content'),tabs=document.querySelector(`.upper-tabs[data-level="${n}"]`);if(!host||!tabs)return;
 tabs.innerHTML=d.tabs.map(t=>`<button class="chip ${s.tab===t?'active':''}" data-upper-tab="${t}" data-level="${n}">${t}</button>`).join('');
 tabs.querySelectorAll('[data-upper-tab]').forEach(b=>b.onclick=()=>{s.tab=b.dataset.upperTab;saveUpper();renderUpperLevel(n)});
 const pct=Math.round(((s.completedCourses.length/d.courses.length)*70)+((s.completedSimulations.length/d.simulations.length)*20)+((s.competencies.length/d.competencies.length)*10));
 if(s.tab==='Overview')host.innerHTML=`<div class="upper-hero level-${n}-hero"><div><span class="eyebrow light">${d.title} learning path</span><h2>${d.subtitle}</h2><p>Every lesson includes why it matters, measurable objectives, foundational knowledge, the Hannah workflow, an interactive decision, assessment evidence, simulation practice, competency validation, and a job aid.</p><div class="button-row"><button class="primary upper-jump" data-tab="${n===12?'Standards':'Lessons'}">Open curriculum</button><button class="ghost upper-jump" data-tab="Simulations">Practice simulations</button></div></div><div class="readiness-ring"><strong>${pct}%</strong><span>Course progress</span></div></div><div class="metric-grid"><article class="metric"><span>Lessons</span><strong>${d.courses.length}</strong><small>Structured modules</small></article><article class="metric"><span>Simulations</span><strong>${d.simulations.length}</strong><small>Applied practice</small></article><article class="metric"><span>Competencies</span><strong>${d.competencies.length}</strong><small>Objective validation</small></article><article class="metric"><span>Job aids</span><strong>${d.courses.length}</strong><small>Point-of-work support</small></article></div><section class="panel"><span class="eyebrow">Learner framework</span><h2>One consistent lesson experience</h2><div class="framework-grid">${['Why it matters','Learning objectives','Foundational knowledge','Hannah workflow','Clinical demonstration','Interactive decisions','Knowledge check','Simulation','Competency validation','Job aids'].map((x,i)=>`<article><strong>${i+1}</strong><span>${x}</span></article>`).join('')}</div></section>`;
 if(s.tab==='Lessons'||s.tab==='Standards')host.innerHTML=`<div class="upper-course-grid">${d.courses.map((c,i)=>`<article class="upper-course-card"><span class="eyebrow">Lesson ${i+1}</span><h2>${c.title}</h2><p>${c.why}</p><div class="card-footer"><span class="badge ${s.completedCourses.includes(i)?'good':'neutral'}">${s.completedCourses.includes(i)?'Complete':'Ready'}</span><button class="primary upper-course-open" data-level="${n}" data-course="${i}">${s.completedCourses.includes(i)?'Review':'Open lesson'}</button></div></article>`).join('')}</div>`;
 if(s.tab==='Practice Lab'||s.tab==='Case Conference'||s.tab==='Workflow Map')host.innerHTML=renderUpperLab(n);
 if(s.tab==='ICU Lab')host.innerHTML=renderUpperICU();
 if(s.tab==='Quality Audit')host.innerHTML=renderQualityAudit();
 if(s.tab==='Simulations')host.innerHTML=`<div class="upper-course-grid">${d.simulations.map((x,i)=>`<article class="upper-course-card simulation-card"><span class="eyebrow">Simulation ${i+1}</span><h2>${x[0]}</h2><p>${x[1]}</p><div class="card-footer"><span class="badge ${s.completedSimulations.includes(i)?'good':'warning'}">${s.completedSimulations.includes(i)?'Complete':'Interactive'}</span><button class="primary upper-sim-open" data-level="${n}" data-sim="${i}">Launch</button></div></article>`).join('')}</div>`;
 if(s.tab==='Competencies')host.innerHTML=`<section class="panel"><div class="section-head"><div><span class="eyebrow">Competency Passport</span><h2>Observed-performance validation</h2></div><strong>${s.competencies.length} of ${d.competencies.length} ready</strong></div>${d.competencies.map((x,i)=>`<div class="competency-check"><div><strong>${x}</strong><span>Evidence: lesson assessment + simulation + direct observation or record review</span></div><button class="${s.competencies.includes(i)?'secondary':'primary'} upper-comp" data-level="${n}" data-comp="${i}">${s.competencies.includes(i)?'Ready for manager review':'Request validation'}</button></div>`).join('')}</section>`;
 host.querySelectorAll('.upper-jump').forEach(b=>b.onclick=()=>{s.tab=b.dataset.tab;saveUpper();renderUpperLevel(n)});host.querySelectorAll('.upper-course-open').forEach(b=>b.onclick=()=>openUpperCourse(+b.dataset.level,+b.dataset.course));host.querySelectorAll('.upper-sim-open').forEach(b=>b.onclick=()=>openUpperSimulation(+b.dataset.level,+b.dataset.sim));host.querySelectorAll('.upper-comp').forEach(b=>b.onclick=()=>{const i=+b.dataset.comp;if(!s.competencies.includes(i))s.competencies.push(i);saveUpper();renderUpperLevel(n);toast('Competency evidence submitted for manager review')});
 bindUpperLab(n);
}
function openUpperCourse(n,i){const c=upperLevels[n].courses[i],s=upperState[n];openModal(`<span class="eyebrow">${upperLevels[n].title} • Lesson ${i+1}</span><h1 class="modal-title">${c.title}</h1><div class="detail-card"><strong>Why it matters</strong><span>${c.why}</span></div><h3>Learning objectives</h3><ul>${c.objectives.map(x=>`<li>${x}</li>`).join('')}</ul><h3>Foundational knowledge</h3><p>${c.foundation}</p><h3>Hannah standard workflow</h3><div class="timeline-list">${c.workflow.map((x,k)=>`<div class="timeline-row"><strong>${k+1}</strong><span>${x}</span></div>`).join('')}</div><h3>Interactive decision point</h3><p>${c.decision}</p><div class="choice-grid"><button class="case-choice upper-course-choice" data-right="true">${c.answer}</button><button class="case-choice upper-course-choice">Continue without clarifying or documenting</button></div><div class="detail-card"><strong>Knowledge check & simulation evidence</strong><span>Correct decision, rationale, documentation quality, and role-appropriate escalation.</span></div><div class="detail-card"><strong>Job aid</strong><span>${c.job}</span></div><button class="primary" id="completeUpperCourse">Complete lesson</button>`);document.querySelectorAll('.upper-course-choice').forEach(b=>b.onclick=()=>{b.classList.add('selected');toast(b.dataset.right==='true'?'Correct — safe, clear, and role appropriate':'Review the workflow and close the communication or safety loop')});document.querySelector('#completeUpperCourse').onclick=()=>{if(!s.completedCourses.includes(i))s.completedCourses.push(i);saveUpper();document.querySelector('#modal').close();renderUpperLevel(n);toast('Lesson completed and evidence saved')}}
function openUpperSimulation(n,i){const sim=upperLevels[n].simulations[i],s=upperState[n];openModal(`<span class="eyebrow">Level ${n} simulation ${i+1}</span><h1>${sim[0]}</h1><p>${sim[1]}</p><div class="simulation-steps"><article><strong>1. Recognize</strong><span>Identify the patient, Member, workflow, or safety concern.</span></article><article><strong>2. Decide</strong><span>Choose the approved Hannah action within role.</span></article><article><strong>3. Communicate</strong><span>Use plain language, closed-loop handoff, or teach-back.</span></article><article><strong>4. Document</strong><span>Record the decision, authorization, response, and follow-up owner.</span></article></div><h3>Decision</h3><div class="choice-grid"><button class="case-choice upper-sim-choice" data-right="true">Use the approved workflow, clarify ownership, and document the outcome</button><button class="case-choice upper-sim-choice">Rely on memory and assume another team member will follow through</button></div><textarea id="upperSimNote" rows="5" style="width:100%;margin-top:14px" placeholder="Document your communication, decision, and follow-up plan..."></textarea><button class="primary" id="completeUpperSim">Complete simulation</button>`);document.querySelectorAll('.upper-sim-choice').forEach(b=>b.onclick=()=>{b.classList.add('selected');toast(b.dataset.right==='true'?'Best response selected':'This choice leaves an open safety or accountability loop')});document.querySelector('#completeUpperSim').onclick=()=>{if(!s.completedSimulations.includes(i))s.completedSimulations.push(i);saveUpper();document.querySelector('#modal').close();renderUpperLevel(n);toast('Simulation evidence recorded')}}
function renderUpperLab(n){if(n===10)return `<section class="panel"><span class="eyebrow">Communication practice lab</span><h2>Turn clinical language into Member-centered education</h2><div class="role-board"><label>Clinical phrase<input id="clinicalPhrase" value="The diagnostic result is inconclusive"></label><label>Member-centered version<input id="plainPhrase" placeholder="Rewrite in clear language"></label></div><button class="primary lab-action">Check response</button><div class="feedback-box lab-feedback">Explain what the result did and did not show, what remains uncertain, and the next recommended step.</div></section>`;if(n===11)return `<section class="panel"><span class="eyebrow">Advanced case conference</span><h2>Prioritize the complex patient</h2><div class="clinical-priority-grid">${[['Respiratory effort worsening','Immediate reassessment and escalation'],['New neurologic change','Protect patient and escalate'],['Incomplete image labels','Correct before finalizing'],['Pending Member update','Assign owner and timing']].map((x,i)=>`<button class="priority-card lab-priority" data-order="${i+1}"><strong>${x[0]}</strong><span>${x[1]}</span></button>`).join('')}</div><div class="feedback-box lab-feedback">Select concerns to practice a risk-first case conference.</div></section>`;return `<section class="panel"><span class="eyebrow">Connected workflow map</span><h2>Follow a presenting complaint through closed-loop care</h2><div class="workflow-map">${['Phone triage','Presenting complaint','Diagnostic Workflow Hub','Authorization / approval','Clinical documentation','Treatment plan / timeline','Discharge / follow-up','Quality audit'].map((x,i)=>`<button class="workflow-node lab-priority"><strong>${i+1}</strong><span>${x}</span></button>`).join('<span class="workflow-arrow">→</span>')}</div><div class="feedback-box lab-feedback">Every handoff must preserve patient identity, decision, authorization, status, owner, and next action.</div></section>`}
function renderUpperICU(){return `<section class="panel"><span class="eyebrow">ICU prioritization lab</span><h2>Resolve simultaneous risk without losing ownership</h2><div class="icu-lab-grid">${[['Patient A','Breathing effort increased','Immediate'],['Patient B','Time-critical treatment due','Urgent'],['Patient C','Member update promised','Time-bound'],['Patient D','Routine bedding change','Can delegate']].map(x=>`<article><span>${x[0]}</span><strong>${x[1]}</strong><button class="secondary icu-priority">${x[2]}</button></article>`).join('')}</div><p class="safety-note"><strong>Expected approach</strong><span>Call for help, address immediate physiologic risk, redistribute time-critical tasks, and explicitly assign the communication loop.</span></p></section>`}
function renderQualityAudit(){return `<section class="panel"><span class="eyebrow">Quality assurance audit</span><h2>Outside diagnostic approval sample</h2><div class="audit-table"><div class="audit-row audit-head"><strong>Case</strong><strong>Hub used</strong><strong>Approval</strong><strong>Result owner</strong><strong>Score</strong></div>${[['Case 101','Yes','Yes','Yes','Pass'],['Case 102','Yes','No','Yes','Fail'],['Case 103','No','No','No','Fail'],['Case 104','Yes','Yes','No','Fail']].map(x=>`<div class="audit-row">${x.map((v,i)=>`<span class="${i===4?(v==='Pass'?'flag-normal':'flag-high'):''}">${v}</span>`).join('')}</div>`).join('')}</div><div class="role-board"><label>System finding<textarea>Approval and follow-up ownership are inconsistent.</textarea></label><label>Corrective action<textarea>Coach required roles, reconcile open cases, and re-audit a defined sample.</textarea></label></div><button class="primary lab-action">Save audit action plan</button></section>`}
function bindUpperLab(n){document.querySelectorAll('.lab-action').forEach(b=>b.onclick=()=>toast(n===12?'Audit action plan saved':'Practice response reviewed'));document.querySelectorAll('.lab-priority,.icu-priority').forEach(b=>b.onclick=()=>{b.classList.toggle('selected');toast('Decision point recorded')})}
document.querySelectorAll('.upper-back').forEach(b=>b.onclick=openMedicalAcademy);document.querySelectorAll('.upper-resume').forEach(b=>b.onclick=()=>openUpperLevel(+b.dataset.level,upperLevels[+b.dataset.level].tabs[1]));document.querySelectorAll('.upper-resources').forEach(b=>b.onclick=()=>{const n=+b.dataset.level,d=upperLevels[n];openModal(`<span class="eyebrow">Level ${n} job-aid library</span><h1>${d.title}</h1>${d.courses.map(c=>`<div class="list-item"><div><strong>${c.job}</strong><span>${c.title}</span></div><button class="secondary">Preview</button></div>`).join('')}<p class="safety-note"><strong>Governance</strong><span>Production job aids must be reviewed, version-controlled, role-aware, and linked to current Hannah policies and clinical standards.</span></p>`) });
[10,11,12].forEach(renderUpperLevel);


// Foundations Academy integration
const foundationsCourseDetails={
  2:{title:"Understanding the Hannah Model",items:["Why Hannah exists","Membership, TLC, and the Pet-specific addendum","Why Hannah is not insurance","Ownership, companionship, and control","Medical decision making","Shared responsibilities","Explain, Verify, or Refer","Cooper's Hannah Journey","Final assessment and manager teach-back"]}
};
const backFromFoundations=document.querySelector('#backFromFoundations');if(backFromFoundations)backFromFoundations.onclick=()=>switchView('academies');
const guide=document.querySelector('#openFoundationsGuide');if(guide)guide.onclick=()=>openModal(`<span class="eyebrow">Foundations Academy</span><h1 class="modal-title">Welcome to Hannah</h1><p>This academy establishes the culture, language, judgment, and professional expectations shared by every Hannah role.</p><div class="detail-card"><strong>Sequence</strong><span>Complete the lessons in order. Lesson completion is followed by manager validation and competency evidence.</span></div><div class="detail-card"><strong>Current build</strong><span>Lessons 1–6 are fully interactive.</span></div>`);
const validation=document.querySelector('#openValidationGuide');if(validation)validation.onclick=()=>openModal(`<span class="eyebrow">Manager validation</span><h1 class="modal-title">Foundations teach-back</h1><div class="list-item"><span>Explain Hannah's mission and why the model exists.</span><span class="badge neutral">Discuss</span></div><div class="list-item"><span>Use the Hannah principles in a realistic decision.</span><span class="badge neutral">Scenario</span></div><div class="list-item"><span>Explain when to answer, verify, or refer.</span><span class="badge neutral">Teach-back</span></div><div class="list-item"><span>Identify the appropriate role or department for common questions.</span><span class="badge neutral">Validate</span></div>`);
document.querySelectorAll('.foundation-preview').forEach(b=>b.onclick=()=>{const d=foundationsCourseDetails[+b.dataset.course];openModal(`<span class="eyebrow">Foundations Academy • Lesson ${b.dataset.course}</span><h1 class="modal-title">${d.title}</h1>${d.items.map((x,i)=>`<div class="list-item"><span>${i+1}. ${x}</span><span class="badge ${b.dataset.course==='2'?'warning':'neutral'}">${b.dataset.course==='2'?'Curriculum ready':'Planned'}</span></div>`).join('')}`)});

renderMedicalAcademy();renderLevel5();renderLevel6();renderLevel7();applyHashRoute();
})();


/* ===== Hannah Medical Academy — Level 2 (Patient Assessment) generic lesson player ===== */
(()=>{
let currentCourse={slug:'patient-assessment',label:'Patient Assessment'};
/* Lessons still in development are not in the database yet; live lessons are loaded from Supabase. */
const plannedLessonsBySlug={
 'patient-assessment':[],
 'medical-foundations':[],
 'clinical-diagnostics':[],
 'clinical-skills':[]
};
function plannedLessonsFor(slug){return plannedLessonsBySlug[slug]||[]}
/* Optional fixed display order per course (mixes live + planned lesson slugs/ids). Falls back to live-then-planned order when a course has no entry here. */
const courseOrderBySlug={
 'medical-foundations':['medical-terminology','reproductive-anatomy','anatomy-and-physiology','understanding-canine-communication'],
 'clinical-diagnostics':['sample-collection','imaging-support','case-presentation','laboratory-procedures'],
 'clinical-skills':['medication-safety','asepsis-infection-prevention','catheter-care']
};
function applyCourseOrder(slug,tiles){
 const order=courseOrderBySlug[slug]; if(!order)return tiles;
 return [...tiles].sort((a,b)=>{
  const ia=order.indexOf(a.slug), ib=order.indexOf(b.slug);
  return (ia===-1?999:ia)-(ib===-1?999:ib);
 });
}

/* ---- Hannahware documentation widget (config now travels inside lesson content) ---- */
function wireHwWidget(cfg){
 const root=document.querySelector(`[data-hwid="${cfg.id}"]`); if(!root)return;
 root.querySelectorAll(`[data-hwstate="${cfg.id}"]`).forEach(r=>r.onchange=()=>{
  const detail=root.querySelector(`#hwdetail-${cfg.id}`);
  if(detail)detail.hidden=r.value!=='ABN';
 });
 const saveBtn=root.querySelector(`[data-hwsave="${cfg.id}"]`);
 if(saveBtn)saveBtn.onclick=()=>{
  const state=root.querySelector(`[data-hwstate="${cfg.id}"]:checked`)?.value;
  const fb=root.querySelector(`#hwfeedback-${cfg.id}`);
  if(!state){fb.innerHTML='<div class="feedback"><p><strong>Select a status first.</strong> Every row in Hannahware needs a WNL, ABN, STA, or CNA status before it can be saved.</p></div>';return;}
  let ok=state===cfg.correctState;
  if(state==='ABN'&&ok){
   const checked=[...root.querySelectorAll(`[data-hwfind="${cfg.id}"]:checked`)].map(c=>c.value);
   const required=cfg.correctFindings||[];
   const missing=required.filter(f=>!checked.includes(f));
   const extra=checked.filter(f=>!required.includes(f));
   if(missing.length||extra.length)ok=false;
   if(ok&&cfg.durationOptions){
    const dur=root.querySelector(`[data-hwdur="${cfg.id}"]:checked`)?.value;
    if(dur!==cfg.correctDuration)ok=false;
   }
  }
  fb.innerHTML=`<div class="feedback"><p><strong>${ok?'Correct — saved to Hannahware.':'Not quite — review the dialogue and try again.'}</strong> ${cfg.explanation}</p></div>`;
  root.classList.toggle('done',ok);
  toast(ok?'Entry saved to Hannahware':'Review the entry before saving');
 };
}

/* ---- Anatomy & Physiology widgets (all markup and copy travel inside lesson content) ---- */
function anatReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function anatSay(el,state,text){if(!el)return;el.className='anat-feedback'+(state?' is-'+state:'');el.textContent=text||''}
function wireAnatomyWidgets(root){
 if(!root)return;

 root.querySelectorAll('[data-anat-flip] .anat-flip-card').forEach(card=>{
  card.onclick=()=>card.setAttribute('aria-pressed',card.classList.toggle('is-flipped')?'true':'false');
 });

 root.querySelectorAll('[data-anat-tabs]').forEach(w=>{
  const tabs=[...w.querySelectorAll('[data-anat-tab]')];
  const panels=[...w.querySelectorAll('[data-anat-panel]')];
  const select=key=>{
   tabs.forEach(t=>{const on=t.dataset.anatTab===key;t.classList.toggle('is-active',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1});
   panels.forEach(p=>{p.hidden=p.dataset.anatPanel!==key});
  };
  tabs.forEach((t,i)=>{
   t.onclick=()=>select(t.dataset.anatTab);
   t.onkeydown=e=>{
    let n=-1;
    if(e.key==='ArrowRight')n=(i+1)%tabs.length;
    else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
    else if(e.key==='Home')n=0;
    else if(e.key==='End')n=tabs.length-1;
    if(n<0)return;
    e.preventDefault();select(tabs[n].dataset.anatTab);tabs[n].focus();
   };
  });
 });

 root.querySelectorAll('[data-anat-spinner]').forEach(w=>{
  const wheel=w.querySelector('[data-anat-wheel]'),spin=w.querySelector('[data-anat-spin]');
  const rem=w.querySelector('[data-anat-remaining]'),reset=w.querySelector('[data-anat-spin-reset]');
  const ready=w.querySelector('[data-anat-plane-result="ready"]');
  const all=[...w.querySelectorAll('[data-anat-plane-result][data-anat-angle]')];
  if(!wheel||!spin||!all.length)return;
  let pool=all.slice(),rotation=0,busy=false;
  const show=el=>[ready,...all].forEach(r=>{if(r)r.hidden=r!==el});
  const paint=()=>{
   if(rem)rem.textContent=pool.length
    ?(w.dataset.anatRemainingTpl||'').replace('{n}',pool.length).replace('{s}',pool.length===1?'':'s')
    :(w.dataset.anatRemainingDone||'');
   spin.disabled=!pool.length;
   spin.textContent=pool.length?(w.dataset.anatSpinLabel||spin.textContent):(w.dataset.anatSpinDone||spin.textContent);
  };
  spin.onclick=()=>{
   if(busy||!pool.length)return;
   busy=true;spin.disabled=true;
   const pick=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
   const quick=anatReduced();
   rotation+=1080+(360-(+pick.dataset.anatAngle||0));
   wheel.style.transition=quick?'none':'';
   wheel.style.transform='rotate('+rotation+'deg)';
   setTimeout(()=>{show(pick);busy=false;paint()},quick?0:1050);
  };
  if(reset)reset.onclick=()=>{
   pool=all.slice();rotation=0;busy=false;
   wheel.style.transition=anatReduced()?'none':'';
   wheel.style.transform='rotate(0deg)';
   show(ready);paint();
  };
  show(ready);paint();
 });

 root.querySelectorAll('[data-anat-match]').forEach(w=>{
  const cards=[...w.querySelectorAll('.anat-match-card')];
  const zones=[...w.querySelectorAll('.anat-match-zone')];
  const fb=w.querySelector('[data-anat-match-feedback]');
  if(!cards.length||!zones.length)return;
  const blank=new Map();
  zones.forEach(z=>blank.set(z,z.querySelector('[data-anat-slot]').textContent));
  let picked=null;
  const deselect=()=>{cards.forEach(c=>{c.classList.remove('is-selected');c.setAttribute('aria-pressed','false')});picked=null};
  const cardIn=z=>cards.find(c=>c.dataset.anatIn===z.dataset.anatZone);
  const empty=z=>{z.querySelector('[data-anat-slot]').textContent=blank.get(z);z.classList.remove('is-filled','is-correct','is-wrong')};
  const free=c=>{delete c.dataset.anatIn;c.classList.remove('is-assigned')};
  const place=(card,zone)=>{
   const prev=cardIn(zone); if(prev&&prev!==card)free(prev);
   if(card.dataset.anatIn){const pz=zones.find(z=>z.dataset.anatZone===card.dataset.anatIn); if(pz)empty(pz)}
   card.dataset.anatIn=zone.dataset.anatZone;card.classList.add('is-assigned');
   zone.querySelector('[data-anat-slot]').textContent=card.textContent;
   zone.classList.add('is-filled');zone.classList.remove('is-correct','is-wrong');
   deselect();
  };
  cards.forEach(c=>{
   c.onclick=()=>{const was=c.classList.contains('is-selected');deselect();if(!was){c.classList.add('is-selected');c.setAttribute('aria-pressed','true');picked=c}};
   c.ondragstart=e=>{e.dataTransfer.setData('text/plain',c.dataset.anatKey);c.classList.add('is-dragging')};
   c.ondragend=()=>c.classList.remove('is-dragging');
  });
  zones.forEach(z=>{
   z.onclick=()=>{if(picked){place(picked,z);return}const c=cardIn(z);if(c){free(c);empty(z)}};
   z.ondragover=e=>{e.preventDefault();z.classList.add('is-over')};
   z.ondragleave=()=>z.classList.remove('is-over');
   z.ondrop=e=>{e.preventDefault();z.classList.remove('is-over');const c=cards.find(x=>x.dataset.anatKey===e.dataTransfer.getData('text/plain'));if(c)place(c,z)};
  });
  const check=w.querySelector('[data-anat-match-check]');
  if(check)check.onclick=()=>{
   let placed=0,ok=0;
   zones.forEach(z=>{
    z.classList.remove('is-correct','is-wrong');
    const c=cardIn(z); if(!c)return;
    placed++;
    if(c.dataset.anatKey===z.dataset.anatZone){ok++;z.classList.add('is-correct')}else z.classList.add('is-wrong');
   });
   if(placed<zones.length)anatSay(fb,'bad',fb&&fb.dataset.msgIncomplete);
   else if(ok===zones.length)anatSay(fb,'good',fb&&fb.dataset.msgAll);
   else anatSay(fb,'bad',fb&&(fb.dataset.msgPartial||'').replace('{n}',ok));
  };
  const rst=w.querySelector('[data-anat-match-reset]');
  if(rst)rst.onclick=()=>{cards.forEach(free);zones.forEach(empty);deselect();anatSay(fb,'','')};
 });

 root.querySelectorAll('[data-anat-sequence]').forEach(w=>{
  const bank=w.querySelector('[data-anat-seq-bank]'),zone=w.querySelector('[data-anat-seq-zone]');
  const fb=w.querySelector('[data-anat-seq-feedback]'),chips=[...w.querySelectorAll('.anat-chip')];
  if(!bank||!zone||!chips.length)return;
  const total=chips.length;
  const paint=()=>zone.classList.toggle('is-empty',!zone.querySelector('.anat-chip'));
  chips.forEach(chip=>{
   chip.onclick=()=>{
    if(chip.parentElement===zone)return;
    zone.appendChild(chip);paint();
    const ranks=[...zone.children].map(x=>+x.dataset.anatRank);
    if(!ranks.every((r,i)=>r===i))anatSay(fb,'bad',fb&&fb.dataset.msgWrong);
    else if(ranks.length===total)anatSay(fb,'good',fb&&fb.dataset.msgDone);
    else anatSay(fb,'good',fb&&(fb.dataset.msgPartial||'').replace('{n}',total-ranks.length));
   };
  });
  const rst=w.querySelector('[data-anat-seq-reset]');
  if(rst)rst.onclick=()=>{chips.forEach(c=>bank.appendChild(c));paint();anatSay(fb,'','')};
  paint();
 });

 root.querySelectorAll('[data-anat-hotspots]').forEach(w=>{
  const spots=[...w.querySelectorAll('[data-anat-region]')];
  const fb=w.querySelector('[data-anat-hotspot-feedback]'),target=w.dataset.anatTarget;
  spots.forEach(b=>{
   b.onclick=()=>{
    const ok=b.dataset.anatRegion===target;
    b.classList.add(ok?'is-correct':'is-wrong');
    anatSay(fb,ok?'good':'bad',ok?w.dataset.msgCorrect:w.dataset.msgWrong);
    if(ok){spots.forEach(x=>{x.disabled=true});w.classList.add('is-done')}
    else setTimeout(()=>b.classList.remove('is-wrong'),800);
   };
  });
 });
}

/* ---- Data access ---- */
const bundledCourseLessonFallbacks={
 'medical-foundations':[
  {slug:'medical-terminology',title:'Medical Terminology',summary:'Word roots, prefixes, and suffixes used to build and decode veterinary medical terms, organized by body system and ending with a completion-based mastery review.',sort_order:1,path:'assets/data/medical-foundations/medical-terminology.json'},
  {slug:'reproductive-anatomy',title:'Reproductive Anatomy',summary:'Female and male reproductive anatomy in dogs and cats, the four-phase estrous cycle, and clinical connections to breeding soundness, pregnancy, and reproductive health examinations.',sort_order:2,path:'assets/data/medical-foundations/reproductive-anatomy.json'},
  {slug:'anatomy-and-physiology',title:'Anatomy & Physiology',summary:'Foundational animal anatomy and physiology: levels of biological organization from cells to organ systems, directional terminology and body planes, the major organ systems, and animal classification, applied in a guided clinical scenario.',sort_order:3,path:'assets/data/medical-foundations/anatomy-and-physiology.json'},
  {slug:'understanding-canine-communication',title:'Understanding Canine Communication',summary:'Reading canine body language in the clinic: the three channels dogs communicate through, ear carriage, eyes and gaze, the mouth, tail carriage, behavioural interpretation, aggressive behaviour, and a graded twenty-one question end-of-lesson assessment.',sort_order:4,path:'assets/data/medical-foundations/understanding-canine-communication.json',localOnly:true}
 ],
 /* Bundled-only lessons ship with the package and are not published to the lessons table yet.
    They are merged into their course hub alongside live lessons and keep progress in this browser. */
 'clinical-diagnostics':[
  {slug:'sample-collection',title:'Sample Collection',summary:'Blood, urine, fecal, and ear sample collection: venipuncture sites and technique, cystocentesis and free catch urine, ear swab cytology, needles, syringes and sharps safety, blood tube selection, a fifteen-point recap, and a graded end-of-course assessment.',sort_order:1,path:'assets/data/clinical-diagnostics/sample-collection.json',localOnly:true},
  {slug:'imaging-support',title:'Imaging Support',summary:'Support the imaging team safely: radiography workflow and image quality, ALARA radiation safety, positioning and restraint support, ultrasound preparation, CT/MRI and contrast readiness, emergency imaging prioritization, and a graded twelve-question final assessment.',sort_order:2,path:'assets/data/clinical-diagnostics/imaging-support.json',localOnly:true},
  {slug:'case-presentation',title:'Case Presentation',summary:'Present a case clearly and safely: the anatomy of a strong presentation, sorting relevant history and objective data, SBAR and veterinary I-PASS handoffs, observation versus interpretation and scope boundaries, closed-loop communication and PACE escalation, a case presentation lab, and a graded twelve-question final assessment.',sort_order:3,path:'assets/data/clinical-diagnostics/case-presentation.json',localOnly:true},
  {slug:'laboratory-procedures',title:'Laboratory Procedures',summary:'In-house laboratory procedures from the supplied Laboratory Procedures course: four section bands of key terms across hematology, blood chemistry, urinalysis and additional tests, ten instructional modules covering hematology analyzers and manual differentials, blood smear preparation and evaluation, PCV and total solids, chemistry testing, SNAP tests, urinalysis, fecal analysis, therapeutic drug monitoring and ear cytology, four supplied videos with five replacement-ready placeholders, and a five-question final assessment at 70 percent (4 of 5 correct).',sort_order:4,path:'assets/data/clinical-diagnostics/laboratory-procedures.json',localOnly:true}
 ],
 /* Clinical Skills & Treatment Delivery ships bundled-only for now: the course has no Supabase
    course row yet, so its lessons load from the package and keep progress in this browser. */
 'clinical-skills':[
  {slug:'medication-safety',title:'Medication Safety',summary:'The Hannah SAFE PAWS medication workflow: how medication errors happen, DVM order verification and patient identity, safe preparation, labeling and storage, the independent concentration and dose double-check, hazardous-drug and controlled-substance safety, administration, monitoring and adverse-reaction escalation, near-miss response, Member teach-back, a printable job aid, and a graded twelve-question final assessment at 80 percent.',sort_order:1,path:'assets/data/clinical-skills/medication-safety.json',localOnly:true},
  {slug:'asepsis-infection-prevention',title:'Asepsis and Infection Prevention',summary:'The Hannah C.L.E.A.N. Path for preventing contamination: medical versus surgical asepsis, the chain of infection, hand hygiene and PPE, cleaning, disinfection and sterilization with label-based dilution and wet contact time, room, kennel, equipment and isolation workflows, Pet skin prep, sterile supplies and sterile fields, sharps and waste, six required breach scenarios, a printable job aid, and a ten-question knowledge check at 80 percent.',sort_order:2,path:'assets/data/clinical-skills/asepsis-infection-prevention.json',localOnly:true},
  {slug:'catheter-care',title:'Catheter Care',summary:'The Hannah CLEAR LINES habit for peripheral IV and urinary catheter care: components and advanced-line recognition, hand hygiene, PPE and aseptic non-touch technique, structured IV site and dressing assessment, line tracing and order verification, closed dependent urinary drainage, contamination, disconnection, infiltration and absent-output response, sharps, spill and hazardous-drug boundaries, objective documentation, handoff and Member communication, four Hannah video placeholders, a printable job aid, and a ten-question knowledge check at 80 percent.',sort_order:3,path:'assets/data/clinical-skills/catheter-care.json',localOnly:true}
 ]
};
const bundledLessonFallbackBySlug=Object.fromEntries(Object.values(bundledCourseLessonFallbacks).flat().map(def=>[def.slug,def]));
const bundledLessonFallbackCourseBySlug=Object.fromEntries(Object.entries(bundledCourseLessonFallbacks).flatMap(([courseSlug,defs])=>defs.map(def=>[def.slug,courseSlug])));
const lessonCache={};
const lessonStates={};
const courseSlugByLessonSlug={};
const courseSnapshotLoadPromises={};
let courseLessons=[];
let activeSlug=null;

/* A published row may omit optional content sections; fill them in once here so every render path
   can treat them as present. Mirrors the defaults in the Content Studio normalizer. */
function normalizeLessonRow(row){
 if(!row)return row;
 if(typeof row.content==='string'){
  try{row.content=JSON.parse(row.content)}catch(e){}
 }
 if(!row.content||typeof row.content!=='object')row.content={};
 const c=row.content;
 ['modules','cases','stations','checklistItems','certRows'].forEach(k=>{if(!Array.isArray(c[k]))c[k]=[]});
 return row;
}

/* Courses with no published Supabase course row load entirely from the bundled package. */
const BUNDLED_ONLY_COURSE_SLUGS=new Set([]);
function isBundledOnlyCourse(slug){return BUNDLED_ONLY_COURSE_SLUGS.has(slug)&&!!(bundledCourseLessonFallbacks[slug]||[]).length}
function allowedCourseLessonsFor(slug){return courseOrderBySlug[slug]||null}
function filterCourseLessons(slug,lessons){
 const allow=allowedCourseLessonsFor(slug);
 return allow?lessons.filter(lesson=>allow.includes(lesson.slug)):lessons;
}
function isSupabaseUnavailable(error){
 if(typeof error?.status==='number'&&error.status>=500)return true;
 const msg=[error?.message,error?.details,error?.hint,typeof error==='string'?error:''].filter(Boolean).join(' ');
 return /Failed to fetch|Load failed|NetworkError|network request failed|timed out|timeout|temporarily unavailable|Service Unavailable|502|503|504/i.test(msg);
}
function fallbackCourseForLesson(slug){return bundledLessonFallbackCourseBySlug[slug]||null}
function shouldUseBundledFallback(courseSlug,error){
 const defs=courseSlug&&bundledCourseLessonFallbacks[courseSlug];
 return !!(defs&&defs.length&&isSupabaseUnavailable(error));
}
function isBundledFallbackLesson(lesson){return !!lesson?.fallbackOnly}
function isLocalOnlyLesson(lesson){return !!lesson?.localOnly}
/* Bundled-only lessons are merged into a course even when Supabase responds normally, because no
   published row exists for them yet. Live rows always win if a lesson with the same slug appears. */
function bundledOnlyDefsFor(slug){return (bundledCourseLessonFallbacks[slug]||[]).filter(def=>def.localOnly)}
async function mergeBundledOnlyLessons(slug,lessons){
 const defs=bundledOnlyDefsFor(slug).filter(def=>!lessons.some(lesson=>lesson.slug===def.slug));
 if(!defs.length)return lessons;
 const merged=[...lessons];
 for(const def of defs){
  const cached=lessonCache[def.slug];
  const lesson=cached&&isBundledFallbackLesson(cached)?cached:await fetchBundledFallbackLesson(def);
  lessonCache[def.slug]=lesson;
  courseSlugByLessonSlug[def.slug]=slug;
  merged.push(lesson);
 }
 return merged;
}
const LOCAL_LESSON_PROGRESS_PREFIX='hlsLocalLessonProgress:';
function localLessonProgressKey(lesson){return LOCAL_LESSON_PROGRESS_PREFIX+lesson.slug}
function loadLocalLessonState(lesson,st){
 try{
  const raw=localStorage.getItem(localLessonProgressKey(lesson));
  if(!raw)return true;
  const row=JSON.parse(raw);
  const detail=row&&typeof row.detail==='object'?row.detail:{};
  Object.assign(st.moduleProgress,detail.moduleProgress||{});
  Object.assign(st.moduleScores,detail.moduleScores||{});
  (detail.casesCompleted||[]).forEach(id=>{if(!st.casesCompleted.includes(id))st.casesCompleted.push(id)});
  Object.assign(st.checklist,detail.checklist||{});
  if(detail.attested)st.attested=true;
  st.progressRow=row;
 }catch(e){}
 return true;
}
function saveLocalLessonProgress(lesson,st){
 const done=allRequirementsMet(lesson,st);
 const scores=lessonModuleScores(lesson,st);
 const row={
  lesson_id:lesson.id,
  status:done?'completed':'in_progress',
  completed_at:st.progressRow?.completed_at||(done?new Date().toISOString():null),
  quiz_score:scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null,
  detail:{
   moduleProgress:st.moduleProgress,
   moduleScores:st.moduleScores,
   casesCompleted:st.casesCompleted,
   checklist:st.checklist,
   attested:!!st.attested
  }
 };
 try{localStorage.setItem(localLessonProgressKey(lesson),JSON.stringify(row))}
 catch(e){toast('Progress could not be saved on this device');return false}
 st.progressRow=row;
 refreshLevel2ProgressViews(lesson);
 return true;
}

async function fetchBundledFallbackLesson(def){
 const res=await fetch(def.path,{cache:'no-store'});
 if(!res.ok)throw new Error(`Bundled lesson fallback missing: ${def.path}`);
 const content=await res.json();
 return normalizeLessonRow({
  id:`fallback:${def.slug}`,
  slug:def.slug,
  title:def.title,
  summary:def.summary,
  sort_order:def.sort_order,
  status:'published',
  requires_signoff:false,
  fallbackOnly:true,
  localOnly:!!def.localOnly,
  content
 });
}
async function fetchBundledFallbackCourseLessons(slug){
 const defs=bundledCourseLessonFallbacks[slug]||[];
 const lessons=[];
 for(const def of defs){
  const lesson=lessonCache[def.slug]||await fetchBundledFallbackLesson(def);
  lessonCache[def.slug]=lesson;
  courseSlugByLessonSlug[lesson.slug]=slug;
  lessons.push(lesson);
 }
 courseLessons=applyCourseOrder(slug,filterCourseLessons(slug,lessons));
 return courseLessons;
}

function stateFor(slug){
 if(!lessonStates[slug])lessonStates[slug]={tab:'overview',moduleProgress:{},moduleScores:{},caseId:null,caseStep:0,casesCompleted:[],caseDecisions:{},checklist:{},attested:false,signoff:null,progressRow:null,loaded:false,assessment:null};
 return lessonStates[slug];
}
function activeLesson(){return lessonCache[activeSlug]}
function activeState(){return stateFor(activeSlug)}

async function fetchCourseLessons(){
 if(isBundledOnlyCourse(currentCourse.slug))return fetchBundledFallbackCourseLessons(currentCourse.slug);
 try{
  const {data:course,error:cErr}=await sb.from('courses').select('id,slug,title').eq('slug',currentCourse.slug).single();
  if(cErr)throw cErr;
  const {data,error}=await sb.from('lessons_public').select('*').eq('course_id',course.id).order('sort_order',{ascending:true});
  if(error)throw error;
  const rows=await mergeBundledOnlyLessons(currentCourse.slug,(data||[]).map(normalizeLessonRow));
  courseLessons=applyCourseOrder(currentCourse.slug,filterCourseLessons(currentCourse.slug,rows));
  courseLessons.forEach(l=>{lessonCache[l.slug]=l;courseSlugByLessonSlug[l.slug]=currentCourse.slug});
  return courseLessons;
 }catch(error){
 if(!shouldUseBundledFallback(currentCourse.slug,error))throw error;
  return fetchBundledFallbackCourseLessons(currentCourse.slug);
 }
}
async function fetchCourseLessonsBySlug(slug,opts={}){
 if(isBundledOnlyCourse(slug)){
  const prev=courseLessons;
  const lessons=await fetchBundledFallbackCourseLessons(slug);
  if(!(opts.updateActiveCourseLessons||currentCourse?.slug===slug))courseLessons=prev;
  return lessons;
 }
 try{
  const {data:course,error:cErr}=await sb.from('courses').select('id,slug,title').eq('slug',slug).single();
  if(cErr)throw cErr;
  const {data,error}=await sb.from('lessons_public').select('*').eq('course_id',course.id).order('sort_order',{ascending:true});
  if(error)throw error;
  const rows=await mergeBundledOnlyLessons(slug,(data||[]).map(normalizeLessonRow));
  const lessons=applyCourseOrder(slug,filterCourseLessons(slug,rows));
  lessons.forEach(l=>{lessonCache[l.slug]=l;courseSlugByLessonSlug[l.slug]=slug});
  if(opts.updateActiveCourseLessons)courseLessons=lessons;
  return lessons;
 }catch(error){
  if(!shouldUseBundledFallback(slug,error))throw error;
  const lessons=await fetchBundledFallbackCourseLessons(slug);
  if(opts.updateActiveCourseLessons&&currentCourse?.slug===slug)courseLessons=lessons;
  return lessons;
 }
}
async function fetchLesson(slug){
 if(lessonCache[slug]&&!isBundledFallbackLesson(lessonCache[slug]))return lessonCache[slug];
 const bundledOnlyDef=bundledLessonFallbackBySlug[slug];
 if(bundledOnlyDef&&bundledOnlyDef.localOnly){
  const cached=lessonCache[slug];
  lessonCache[slug]=cached&&isBundledFallbackLesson(cached)?cached:await fetchBundledFallbackLesson(bundledOnlyDef);
  courseSlugByLessonSlug[slug]=fallbackCourseForLesson(slug);
  return lessonCache[slug];
 }
 try{
  /* Learner-facing fetch: lessons_public redacts quiz answer keys (see
     redact_lesson_content in the DB). Staff preview of drafts never reaches this branch --
     csPreview seeds the cache directly from Content Studio's own staff-only read. */
  const {data,error}=await sb.from('lessons_public').select('*').eq('slug',slug).single();
  if(error)throw error;
  lessonCache[slug]=normalizeLessonRow(data);
  if(currentCourse?.slug)courseSlugByLessonSlug[slug]=currentCourse.slug;
  return lessonCache[slug];
 }catch(error){
  const def=bundledLessonFallbackBySlug[slug];
  if(!def||!shouldUseBundledFallback(fallbackCourseForLesson(slug),error))throw error;
  lessonCache[slug]=lessonCache[slug]&&isBundledFallbackLesson(lessonCache[slug])?lessonCache[slug]:await fetchBundledFallbackLesson(def);
  courseSlugByLessonSlug[slug]=fallbackCourseForLesson(slug);
  return lessonCache[slug];
 }
}

function allRequirementsMet(lesson,st){
 const c=lesson.content;
 return c.modules.every(m=>st.moduleProgress[m.id])&&c.cases.every(x=>st.casesCompleted.includes(x.id))&&c.checklistItems.every((it,i)=>!!st.checklist[i]);
}
function lessonPercent(lesson,st){
 const c=lesson.content;
 const parts=[];
 if(c.modules&&c.modules.length)parts.push((Object.values(st.moduleProgress).filter(Boolean).length/c.modules.length)*100);
 if(c.checklistItems&&c.checklistItems.length)parts.push((Object.values(st.checklist).filter(Boolean).length/c.checklistItems.length)*100);
 if(c.cases&&c.cases.length)parts.push((st.casesCompleted.length/c.cases.length)*100);
 if(isBookLesson(c)){
  /* Widget pages (formative practice) blend into the book's own share of the overall
     percentage alongside "finished reading" (and "signed the oath" where present) --
     but widget completion is local-only and never substitutes for actually finishing
     the book or signing the oath, which stay their own required slices below. */
  const widgetProg=bookWidgetProgress(lesson,c);
  const readSlices=bookHasOathPage(c)?2:1;
  const totalSlices=readSlices+(widgetProg?1:0);
  let bookPct=0;
  bookPct+=(st.moduleProgress['book']?100:0)/totalSlices;
  if(bookHasOathPage(c))bookPct+=(st.attested?100:0)/totalSlices;
  if(widgetProg)bookPct+=(widgetProg.total?(widgetProg.done/widgetProg.total)*100:0)/totalSlices;
  parts.push(bookPct);
 }
 if(!parts.length)return 0;
 return Math.round(parts.reduce((a,b)=>a+b,0)/parts.length);
}
function moduleQuestionCount(m){return Array.isArray(m?.quiz)?m.quiz.length:0}
function moduleIsManual(m){return m?.mode==='manual'}
function moduleIsReview(m){return m?.mode==='review'}
/* q.hasKey covers the redacted shape served by lessons_public: correct/exp are stripped for
   learners, replaced with this boolean, so scored-vs-ungraded gating still works without ever
   shipping the real key. Staff/Content Studio content still carries the raw q.correct. */
function moduleHasAnswerKey(q){return Number.isInteger(q?.correct)||(Array.isArray(q?.correct)&&q.correct.every(Number.isInteger))||q?.hasKey===true}
function moduleHasAnswerKeys(m){return moduleQuestionCount(m)>0&&m.quiz.every(moduleHasAnswerKey)}
function moduleUsesScoring(m){return !moduleIsManual(m)&&!moduleIsReview(m)&&moduleHasAnswerKeys(m)}
function moduleIsUngradedReview(m){return moduleIsReview(m)&&!moduleHasAnswerKeys(m)}
function lessonScoredModules(lesson){return (lesson?.content?.modules||[]).filter(moduleUsesScoring)}
function lessonModuleScores(lesson,st){
 return lessonScoredModules(lesson).map(m=>st.moduleScores[m.id]).filter(v=>typeof v==='number'&&!Number.isNaN(v));
}
function snapshotModuleState(st,id){
 return{
  progressExists:Object.prototype.hasOwnProperty.call(st.moduleProgress,id),
  progress:st.moduleProgress[id],
  scoreExists:Object.prototype.hasOwnProperty.call(st.moduleScores,id),
  score:st.moduleScores[id]
 };
}
function restoreModuleState(st,id,snap){
 if(snap.progressExists)st.moduleProgress[id]=snap.progress;
 else delete st.moduleProgress[id];
 if(snap.scoreExists)st.moduleScores[id]=snap.score;
 else delete st.moduleScores[id];
}
function moduleQuestionType(q){return q?.type==='multi_select'?'multi_select':'single'}
function moduleSelectionsMatch(selected,correct){
 if(!Array.isArray(selected)||!Array.isArray(correct)||selected.length!==correct.length)return false;
 const a=[...selected].sort((x,y)=>x-y), b=[...correct].sort((x,y)=>x-y);
 return a.every((v,i)=>v===b[i]);
}
function renderModuleQuestion(q,qi,prev){
 const section=q.section&&q.section!==(prev||{}).section?`<h3 class="l2-quiz-section">${q.section}</h3>`:'';
 if(moduleQuestionType(q)==='multi_select'){
  return `${section}
    <div class="l2-quiz-question">
     <h4>${qi+1}. ${q.q}</h4>
     <div id="l2q-${qi}" class="triage-check-group">${q.opts.map((o,oi)=>`<label class="triage-check-option"><input type="checkbox" data-qi="${qi}" data-oi="${oi}"><span>${o}</span></label>`).join('')}</div>
     <button class="secondary triage-inline-submit" data-qi="${qi}" style="margin-top:12px">Record response</button>
     <div id="l2fb-${qi}"></div>
    </div>`;
 }
 return `${section}
    <div class="l2-quiz-question">
     <h4>${qi+1}. ${q.q}</h4>
     <div id="l2q-${qi}">${q.opts.map((o,oi)=>`<button class="decision-option" data-qi="${qi}" data-oi="${oi}">${o}</button>`).join('')}</div>
     <div id="l2fb-${qi}"></div>
    </div>`;
}
function moduleCardMeta(m,score){
 const parts=[`${m.minutes} min`];
 if(moduleIsManual(m))parts.push('manual completion');
 else if(moduleIsUngradedReview(m))parts.push('ungraded review');
 else if(moduleIsReview(m))parts.push('mastery review');
 else parts.push('knowledge check on completion');
 if(moduleUsesScoring(m)&&score!=null)parts.push(`scored ${score}%`);
 return parts.join(' • ');
}
function moduleAssessmentMeta(m,answeredCount){
 const total=moduleQuestionCount(m);
 if(moduleIsManual(m))return{
  eyebrow:'Module completion',
  heading:m.completionHeading||'Review the source content, then mark this module complete.',
  label:'',
  showBar:false
 };
 if(moduleIsUngradedReview(m))return{
  eyebrow:'Ungraded review',
  heading:`Complete all ${total} review ${total===1?'item':'items'}`,
  label:`${answeredCount}/${total} reviewed`,
  showBar:true
 };
 if(moduleIsReview(m))return{
  eyebrow:'Mastery review',
  heading:`Work through all ${total} items`,
  label:`${answeredCount}/${total} answered`,
  showBar:true
 };
 return{
  eyebrow:'Knowledge check',
  heading:`Answer all ${total} questions`,
  label:`${answeredCount}/${total} answered`,
  showBar:false
 };
}
function moduleAnsweredPercent(m,answeredCount){
 const total=moduleQuestionCount(m);
 return total?Math.round(answeredCount/total*100):0;
}

async function loadRemoteState(lesson,st){
 if(isLocalOnlyLesson(lesson))return loadLocalLessonState(lesson,st);
 if(isBundledFallbackLesson(lesson))return false;
 const uid=hlsAuth.user?.id; if(!uid)return false;
 const {data:prog}=await sb.from('lesson_progress').select('*').eq('user_id',uid).eq('lesson_id',lesson.id).maybeSingle();
 if(prog){
  st.progressRow=prog;
  const detail=prog.detail&&typeof prog.detail==='object'?prog.detail:null;
  if(detail&&(detail.moduleProgress||detail.moduleScores||detail.casesCompleted||detail.checklist)){
   Object.assign(st.moduleProgress,detail.moduleProgress||{});
   Object.assign(st.moduleScores,detail.moduleScores||{});
   (detail.casesCompleted||[]).forEach(id=>{if(!st.casesCompleted.includes(id))st.casesCompleted.push(id)});
   Object.assign(st.checklist,detail.checklist||{});
   if(detail.attested)st.attested=true;
  }else if(prog.status==='completed'){
   // Legacy rows saved before the detail column existed: reconstruct a fully-complete
   // state so previously completed lessons don't regress to "not started".
   lesson.content.modules.forEach(m=>{
    st.moduleProgress[m.id]=true;
    if(moduleUsesScoring(m)&&st.moduleScores[m.id]==null)st.moduleScores[m.id]=prog.quiz_score??100;
   });
   lesson.content.cases.forEach(c=>{if(!st.casesCompleted.includes(c.id))st.casesCompleted.push(c.id)});
   lesson.content.checklistItems.forEach((_,i)=>{st.checklist[i]=true});
  }
 }
 const {data:so}=await sb.from('sign_offs').select('*').eq('user_id',uid).eq('lesson_id',lesson.id).order('requested_at',{ascending:false}).limit(1);
 st.signoff=so&&so.length?so[0]:null;
 return true;
}
function courseSnapshotLessons(slug){
 const allowed=allowedCourseLessonsFor(slug);
 const lessons=(allowed&&allowed.length?allowed.map(id=>lessonCache[id]).filter(Boolean):Object.values(lessonCache).filter(lesson=>courseSlugByLessonSlug[lesson.slug]===slug));
 return applyCourseOrder(slug,filterCourseLessons(slug,lessons));
}
async function ensureCourseSnapshotLoaded(slug){
 const cachedLessons=courseSnapshotLessons(slug);
 const needsLessonRows=!cachedLessons.length;
 const needsRemoteState=cachedLessons.some(lesson=>!stateFor(lesson.slug).loaded);
 if(!needsLessonRows&&!needsRemoteState)return buildCourseProgressSnapshot(slug,cachedLessons);
 if(courseSnapshotLoadPromises[slug])return courseSnapshotLoadPromises[slug];
 courseSnapshotLoadPromises[slug]=(async()=>{
  const lessons=needsLessonRows
   ?await fetchCourseLessonsBySlug(slug,{updateActiveCourseLessons:currentCourse?.slug===slug})
   :cachedLessons;
  for(const lesson of lessons){
   const st=stateFor(lesson.slug);
   if(!st.loaded)st.loaded=await loadRemoteState(lesson,st);
  }
  return buildCourseProgressSnapshot(slug,lessons);
 })().finally(()=>{delete courseSnapshotLoadPromises[slug]});
 return courseSnapshotLoadPromises[slug];
}
function buildCourseProgressSnapshot(slug,lessons){
 const planned=plannedLessonsFor(slug);
 let tiles=lessons.map(l=>({live:true,slug:l.slug,title:l.title,desc:l.summary||'',pct:lessonPercent(l,stateFor(l.slug))})).concat(planned.map(l=>({live:false,slug:l.id,title:l.title,desc:l.desc,pct:0})));
 tiles=applyCourseOrder(slug,tiles);
 const livePct=tiles.filter(t=>t.live).reduce((a,t)=>a+t.pct,0);
 const hubPct=tiles.length?Math.round(livePct/tiles.length):0;
 return{lessons,planned,tiles,hubPct};
}
function paintLevel2Hub(snapshot){
 const grid=document.querySelector('#level2LessonGrid'); if(!grid)return;
 const ring=document.querySelector('#level2HubProgressRing'); if(ring)ring.innerHTML=`<strong>${snapshot.hubPct}%</strong><span>Course progress</span>`;
 const heroHeading=document.querySelector('#courseHubHeroHeading');
 const heroBody=document.querySelector('#courseHubHeroBody');
 const desc=document.querySelector('#courseHubDesc');
 if(!snapshot.lessons.length&&!snapshot.planned.length){
  if(heroHeading)heroHeading.textContent='This course is being built.';
  if(heroBody)heroBody.textContent='Lessons for this course will appear here once they are published in Content Studio.';
  if(desc)desc.textContent='Lessons for this course join the Hannah Learning System as they are built and clinically reviewed.';
 }else{
  if(heroHeading)heroHeading.textContent=snapshot.lessons.length?`${snapshot.lessons[snapshot.lessons.length-1].title} is live now.`:'New lessons are on the way.';
  if(heroBody)heroBody.textContent=snapshot.planned.length?`The remaining ${snapshot.planned.length} ${currentCourse.label} lessons join this course as they're built and clinically reviewed.`:'All published lessons for this course are shown below.';
  {const skillCount=snapshot.lessons.length+snapshot.planned.length;if(desc)desc.textContent=`${skillCount} core skill${skillCount===1?'':'s'} every team member builds in this course.`;}
 }
 const tiles=snapshot.tiles;
 grid.innerHTML=tiles.map((t,i)=>{
  const n=i+1;
  const badge=t.live?(t.pct>=100?'good':'warning'):'neutral';
  const badgeLabel=t.live?(t.pct>=100?'Complete':t.pct>0?'In progress':'Start here'):'Coming soon';
  const cta=t.live?(t.pct>0?'Continue lesson':'Start lesson'):'Coming soon';
  return `<article class="level-card ${t.live?'':'locked'}" data-lesson="${t.slug}"><div class="section-head"><div class="level-number">${n}</div><span class="badge ${badge}">${badgeLabel}</span></div><h2>${t.title}</h2><p>${t.desc}</p><div class="progress"><span style="width:${t.pct}%"></span></div><div class="card-footer"><strong>${t.pct}%</strong><button class="${t.live?'primary':'secondary'} l2-lesson-open" data-lesson="${t.slug}" data-live="${t.live}" ${t.live?'':'disabled'}>${cta}</button></div></article>`;
 }).join('');
 if(!tiles.length){
  grid.innerHTML=`<section class="panel"><span class="eyebrow">${escapeHtml(currentCourse.label)}</span><h2>No lessons published yet</h2><p>This course doesn't have any published lessons in the Hannah Learning System yet. Check back soon, or ask a manager to publish a lesson in Content Studio.</p></section>`;
 }
 document.querySelectorAll('.l2-lesson-open').forEach(b=>b.onclick=()=>{
  const tile=tiles.find(x=>x.slug===b.dataset.lesson);
  if(tile&&tile.live)renderLessonPlayer(tile.slug,'overview');
  else if(tile)openModal(`<span class="eyebrow">${escapeHtml(currentCourse.label)} • Coming soon</span><h1 class="modal-title">${tile.title}</h1><p>${tile.desc}</p><p class="safety-note"><strong>In development</strong><span>This lesson is planned for ${escapeHtml(currentCourse.label)} and will appear here once built and clinically reviewed.</span></p><button class="primary" onclick="document.querySelector('#modal').close()">Close</button>`);
 });
}
function refreshLevel2ProgressViews(lesson){
 if(!lesson)return;
 if(activeSlug===lesson.slug&&activeLesson())paintLesson();
 const courseSlug=courseSlugByLessonSlug[lesson.slug]||currentCourse.slug||fallbackCourseForLesson(lesson.slug);
 const hasCourseSnapshot=currentCourse?.slug===courseSlug||courseLessons.some(item=>item.slug===lesson.slug);
 if(courseSlug&&hasCourseSnapshot){
  const snapshotLessons=currentCourse?.slug===courseSlug&&courseLessons.length?courseLessons:courseSnapshotLessons(courseSlug);
  if(snapshotLessons.length){
   paintCourseHubHeader();
   paintLevel2Hub(buildCourseProgressSnapshot(courseSlug,snapshotLessons));
  }
 }
 window.refreshMedicalAcademy?.();
}
async function saveProgress(lesson,st,opts={}){
 if(isLocalOnlyLesson(lesson))return saveLocalLessonProgress(lesson,st);
 if(isBundledFallbackLesson(lesson)){toast('Progress sync is unavailable while live lesson data is offline');return false}
 const uid=hlsAuth.user?.id; if(!uid)return false;
 /* lesson_progress has no client-writable INSERT/UPDATE policy (see
    20260906040000_close_lesson_progress_direct_write_path.sql) -- every real write happens via
    the record-completion / submit-assessment-attempt edge functions, called directly at the
    point of action (see recordCompletionRemotely, finalizeModuleAttemptRemotely,
    completeManualModule, saveTriageReviewModule). This function is now read-only: it re-fetches
    the server's current row and hydrates local state from it, mirroring loadRemoteState(), so
    every caller that used to rely on saveProgress() to persist a change still sees consistent
    UI afterward. */
 try{
  const {data:prog,error}=await sb.from('lesson_progress').select('*').eq('user_id',uid).eq('lesson_id',lesson.id).maybeSingle();
  if(error){toast('Progress could not be refreshed');return false}
  if(prog){
   st.progressRow=prog;
   const detail=prog.detail&&typeof prog.detail==='object'?prog.detail:null;
   if(detail&&(detail.moduleProgress||detail.moduleScores||detail.casesCompleted||detail.checklist)){
    Object.assign(st.moduleProgress,detail.moduleProgress||{});
    Object.assign(st.moduleScores,detail.moduleScores||{});
    (detail.casesCompleted||[]).forEach(id=>{if(!st.casesCompleted.includes(id))st.casesCompleted.push(id)});
    Object.assign(st.checklist,detail.checklist||{});
    if(detail.attested)st.attested=true;
   }
  }
  refreshLevel2ProgressViews(lesson);
  return true;
 }catch(error){
  toast('Progress could not be refreshed');
  return false;
 }
}
async function requestSignoff(lesson,st){
 if(isBundledFallbackLesson(lesson)){toast('Sign-off requests are unavailable while live lesson data is offline');return null}
 const uid=hlsAuth.user?.id; if(!uid)return null;
 const {data,error}=await sb.from('sign_offs').insert({user_id:uid,lesson_id:lesson.id,status:'pending',competency_id:lesson.competency_id||null}).select().single();
 if(error){toast('Sign-off request could not be submitted');return null}
 st.signoff=data;
 return data;
}

/* ---- Course hub (generic — works for any course slug) ----
   level2Hub is shared across every academy's courses, so its eyebrow and back
   button adapt to whichever academy owns the current course. Courses not listed
   fall back to the original Medical Academy behavior (unchanged). */
const courseAcademyContext={
 'member-service-success':{eyebrow:'Hannah Member Services Academy',backLabel:'← Member Services Academy',backAction:()=>window.openMemberServicesAcademy()},
 'the-heart-of-hannah':{eyebrow:'Foundations Academy',backLabel:'← Foundations Academy',backAction:()=>switchView('foundationsAcademy')},
 'understanding-the-hannah-model':{eyebrow:'Foundations Academy',backLabel:'← Foundations Academy',backAction:()=>switchView('foundationsAcademy')},
 'one-hannah-locations-teams':{eyebrow:'Foundations Academy',backLabel:'← Foundations Academy',backAction:()=>switchView('foundationsAcademy')},
 'professionalism-culture':{eyebrow:'Foundations Academy',backLabel:'← Foundations Academy',backAction:()=>switchView('foundationsAcademy')},
 'safety-security':{eyebrow:'Foundations Academy',backLabel:'← Foundations Academy',backAction:()=>switchView('foundationsAcademy')},
 'hannahware-basics':{eyebrow:'Foundations Academy',backLabel:'← Foundations Academy',backAction:()=>switchView('foundationsAcademy')}
};
const defaultCourseAcademyContext={eyebrow:'Hannah Medical Academy',backLabel:'← Medical Academy',backAction:()=>window.openMedicalAcademy()};
function paintCourseHubHeader(){
 const set=(sel,txt)=>{const el=document.querySelector(sel);if(el&&txt!=null)el.textContent=txt};
 const ctx=courseAcademyContext[currentCourse.slug]||defaultCourseAcademyContext;
 set('#courseHubEyebrow',ctx.eyebrow);
 set('#courseHubTitle',currentCourse.label);
 set('#courseHubHeroEyebrow','Course progress');
 set('#backToAcademiesL2','← '+currentCourse.label);
 const backBtn=document.querySelector('#backToMedicalAcademyFromL2Hub');
 if(backBtn){backBtn.textContent=ctx.backLabel;backBtn.onclick=ctx.backAction}
}
async function openCourseHub(slug,label){currentCourse={slug,label};paintCourseHubHeader();switchView('level2Hub');await renderLevel2Hub();scrollViewTop()}
async function openLevel2Hub(){return openCourseHub('patient-assessment','Patient Assessment')}
async function renderLevel2Hub(){
 const grid=document.querySelector('#level2LessonGrid'); if(!grid)return;
 let lessons=[];
 try{lessons=await fetchCourseLessons()}
 catch(e){grid.innerHTML=`<section class="panel"><span class="eyebrow">${escapeHtml(currentCourse.label)}</span><h2>We couldn't load this course</h2><p>${escapeHtml(e.message||'Unknown error')}</p></section>`;return}
 for(const l of lessons){const st=stateFor(l.slug);if(!st.loaded)st.loaded=await loadRemoteState(l,st)}
 paintLevel2Hub(buildCourseProgressSnapshot(currentCourse.slug,lessons));
}
window.openLevel2Hub=openLevel2Hub;
window.openCourseHub=openCourseHub;
window.setCourseContext=(slug,label)=>{currentCourse={slug,label}};
window.ensureCourseSnapshotLoaded=ensureCourseSnapshotLoaded;
window.getCourseProgressSnapshot=slug=>{
 const lessons=(currentCourse?.slug===slug&&courseLessons.length)?courseLessons:courseSnapshotLessons(slug);
 return buildCourseProgressSnapshot(slug,lessons);
};

/* ---- Generic lesson player ---- */
async function renderLessonPlayer(lessonSlug,tab){
 activeSlug=lessonSlug;
 const st=stateFor(lessonSlug);
 if(tab)st.tab=tab;
 switchView('level2');
 const host=document.querySelector('#level2Content'); if(!host)return;
 let lesson;
 try{lesson=await fetchLesson(lessonSlug)}
 catch(e){host.innerHTML=`<section class="panel"><span class="eyebrow">Lesson unavailable</span><h2>We couldn't load this lesson</h2><p>${escapeHtml(e.message||'Unknown error')}</p></section>`;scrollViewTop();return}
 if(!st.loaded)st.loaded=await loadRemoteState(lesson,st)
 paintLesson();
 scrollViewTop();
}
window.renderLessonPlayer=renderLessonPlayer;
// Content Studio preview needs the true unredacted saved row (drafts included), not the
// learner-facing lessons_public fetch that fetchLesson() falls back to on a cache miss.
window.seedLessonCache=(slug,lesson)=>{
 if(!slug||!lesson)return;
 lessonCache[slug]=lesson;
 delete lessonStates[slug];
};
// Content Studio edits a lesson out from under the player's cache; let it drop stale copies.
window.invalidateLessonCache=slug=>{
 if(slug){delete lessonCache[slug];delete lessonStates[slug];delete courseSlugByLessonSlug[slug]}
 else{
  Object.keys(lessonCache).forEach(k=>delete lessonCache[k]);
  Object.keys(lessonStates).forEach(k=>delete lessonStates[k]);
  Object.keys(courseSlugByLessonSlug).forEach(k=>delete courseSlugByLessonSlug[k]);
 }
};

function paintLessonHeader(lesson){
 const h=lesson.content.header||{};
 const set=(sel,txt)=>{const el=document.querySelector(sel);if(el&&txt!=null)el.textContent=txt};
 /* Lessons without a stored header.eyebrow (e.g. Member Service Success) would otherwise
    leave whatever academy's eyebrow text was last painted on screen. Fall back to the
    current course's academy context instead of a stale Medical Academy default. */
 set('#lessonEyebrow',h.eyebrow||(courseAcademyContext[currentCourse.slug]||defaultCourseAcademyContext).eyebrow);
 set('#lessonTitle',h.title||lesson.title);
 set('#lessonSubtitle',h.subtitle||lesson.summary);
 set('#backToAcademiesL2','← '+currentCourse.label);
}

/* The tab strip is static markup shared by every lesson, so visibility is recomputed on each paint
   rather than set once — otherwise one lesson's hidden tabs leak into the next. */
function lessonTabVisible(c,tab){
 if(tab==='cases')return c.cases.length>0;
 /* Book-type lessons (flip-book reader ported from the old standalone Foundations Course
    1/2 pages) replace the generic module grid with a paginated reader -- show the Book tab
    and hide Curriculum instead, rather than trying to force pages into module cards. */
 if(tab==='book')return isBookLesson(c);
 if(tab==='curriculum')return !isBookLesson(c);
 if(tab==='skillslab')return c.stations.length>0||c.checklistItems.length>0||hasText(c.skillsLab);
 if(tab==='certification')return c.certRows.length>0||hasText(c.certification);
 /* Random-draw assessment (content.assessment) -- separate from the fixed per-module quizzes,
    so it gets its own tab rather than being folded into Curriculum. */
 if(tab==='assessment')return isAssessmentLesson(c);
 return true;
}
function hasText(o){return !!o&&Object.values(o).some(v=>typeof v==='string'&&v.trim())}
function isBookLesson(c){return !!(c&&c.book&&Array.isArray(c.book.pages)&&c.book.pages.length>0)}
function bookHasOathPage(c){return isBookLesson(c)&&c.book.pages.some(p=>p&&p.kind==='oath')}
function isAssessmentLesson(c){return !!(c&&c.assessment&&Array.isArray(c.assessment.bank)&&c.assessment.bank.length>0)}
/* Book reader UI prefs (current page, bookmark, font scale) are a per-device reading
   convenience, not a compliance record -- kept in localStorage only, same as the legacy
   standalone book pages did. Real completion (finished reading / signed oath) is written
   through the governed record-completion edge function further down, same as every other
   module type, and IS synced to the server. */
const bookPrefsCache={};
function bookPrefsKey(slug){return `hls.book.${slug}`}
function loadBookPrefs(slug){
 if(bookPrefsCache[slug])return bookPrefsCache[slug];
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(bookPrefsKey(slug))||'{}')||{}}catch(e){saved={}}
 bookPrefsCache[slug]=Object.assign({page:0,fontScale:1,bookmark:null},saved);
 return bookPrefsCache[slug];
}
function saveBookPrefs(slug){
 try{localStorage.setItem(bookPrefsKey(slug),JSON.stringify(bookPrefsCache[slug]||{}))}catch(e){/* ignore storage errors */}
}
/* Widget pages (kind:'widget') are formative/practice, not graded -- their completion
   state (flipped, sorted, scenario choice made, etc.) lives in the same local-only
   bookPrefs blob as reading position/bookmark/font-scale, under a per-page-id map, so it
   survives reloads but never touches recordCompletionRemotely. bookWidgetProgress() below
   folds that local map into the book's own completion percentage alongside "pages read". */
function bookWidgetState(slug,pageId){
 const prefs=loadBookPrefs(slug);
 if(!prefs.widgets)prefs.widgets={};
 if(!prefs.widgets[pageId])prefs.widgets[pageId]={};
 return prefs.widgets[pageId];
}
function saveBookWidgetState(slug){saveBookPrefs(slug)}
function bookWidgetIsDone(state){return !!(state&&state.done)}
function bookWidgetPages(c){return isBookLesson(c)?c.book.pages.filter(p=>p&&p.kind==='widget'&&p.widget&&p.widget.type):[]}
function bookWidgetProgress(lesson,c){
 const pages=bookWidgetPages(c);
 if(!pages.length)return null;
 const prefs=loadBookPrefs(lesson.slug);
 const done=pages.filter(p=>bookWidgetIsDone(prefs.widgets&&prefs.widgets[p.id])).length;
 return{done,total:pages.length};
}

function paintLesson(){
 const lesson=activeLesson(),st=activeState();
 if(!lesson)return;
 const c=lesson.content;
 paintLessonHeader(lesson);
 if(!lessonTabVisible(c,st.tab))st.tab='overview';
 document.querySelectorAll('[data-l2tab]').forEach(b=>{
  const visible=lessonTabVisible(c,b.dataset.l2tab);
  b.hidden=!visible;
  b.classList.toggle('active',visible&&b.dataset.l2tab===st.tab);
 });
 const host=document.querySelector('#level2Content'); if(!host)return;
 const pct=lessonPercent(lesson,st);
 const ring=document.querySelector('#l2ProgressRing'); if(ring)ring.innerHTML=`<strong>${pct}%</strong><span>Complete</span>`;

 if(st.tab==='overview'){
  const o=c.overview||{};
  host.innerHTML=`<div class="l5-dashboard-grid">
   <section class="panel span-2">
    <span class="eyebrow">${o.eyebrow||'Why this matters'}</span>
    <h2>${o.heading||''}</h2>
    <p>${o.intro||''}</p>
    <ul class="l2-obj-list">
     ${(o.objectives||[]).map(x=>`<li>${x}</li>`).join('')}
    </ul>
    <p class="safety-note" style="margin-top:16px"><strong>${o.connectsForwardTitle||'How this course connects forward'}</strong><span>${o.connectsForward||''}</span></p>
   </section>
   <section class="panel">
    <span class="eyebrow">Your progress</span>
    <h2>${pct}% complete</h2>
    <div class="progress"><span style="width:${pct}%"></span></div>
    ${isBookLesson(c)
      ?`<div class="list-item"><span>Book</span><strong>${st.moduleProgress['book']?'Read':`Page ${(loadBookPrefs(lesson.slug).page||0)+1} of ${c.book.pages.length}`}</strong></div>${bookHasOathPage(c)?`<div class="list-item"><span>Oath</span><strong>${st.attested?'Signed':'Not signed'}</strong></div>`:''}`
      :`<div class="list-item"><span>Modules complete</span><strong>${Object.values(st.moduleProgress).filter(Boolean).length} of ${c.modules.length}</strong></div>`}
    ${c.cases.length?`<div class="list-item"><span>Case studies complete</span><strong>${st.casesCompleted.length} of ${c.cases.length}</strong></div>`:''}
    ${c.checklistItems.length?`<div class="list-item"><span>Skills checklist</span><strong>${Object.values(st.checklist).filter(Boolean).length} of ${c.checklistItems.length}</strong></div>`:''}
    <div class="card-footer"><button class="primary l2-jump" data-tab="${isBookLesson(c)?'book':'curriculum'}">${isBookLesson(c)?'Continue reading':'Continue curriculum'}</button></div>
   </section>
  </div>`;
 }
 if(st.tab==='book'){
  host.innerHTML=renderBookReader(lesson,c,st);
 }
 if(st.tab==='curriculum'){
  host.innerHTML=`<div class="l2-module-grid">${c.modules.map(m=>{
   const done=!!st.moduleProgress[m.id];
   const score=st.moduleScores[m.id];
   return `<article class="l2-module-card"><div class="section-head"><div class="l2-module-num">${m.id}</div><span class="badge ${done?'good':'neutral'}">${done?'Complete':'Not started'}</span></div><h3>${m.title}</h3><p>${moduleCardMeta(m,score)}</p><button class="${done?'secondary':'primary'} l2-open-module" data-module="${m.id}">${done?'Review module':'Open module'}</button></article>`;
  }).join('')}</div>`;
 }
 if(st.tab==='cases'){
  host.innerHTML=`<div class="l2-case-list">${c.cases.map(x=>{
   const done=st.casesCompleted.includes(x.id);
   return `<article class="clinical-case"><span class="eyebrow">${x.species}</span><h2>${x.title}</h2><p>${x.history}</p><span class="badge ${done?'good':'neutral'}">${done?'Completed':'Not started'}</span><br><button class="${done?'secondary':'primary'} l2-open-case" data-case="${x.id}">${done?'Review case':'Open case'}</button></article>`;
  }).join('')}</div>`;
 }
 if(st.tab==='skillslab'){
  const checkedCount=Object.values(st.checklist).filter(Boolean).length;
  host.innerHTML=`<section class="panel">
   <span class="eyebrow">Hands-on skills lab</span><h2>${(c.skillsLab&&c.skillsLab.heading)||'Rotating stations'}</h2>
   <div class="l2-station-grid">${c.stations.map(s=>`<article class="l2-station-card"><div class="l2-station-icon">${s.icon}</div><h3>${s.title}</h3><p>${s.desc}</p><span class="badge neutral">${s.time}</span></article>`).join('')}</div>
  </section>
  <section class="panel" style="margin-top:18px">
   <div class="section-head"><div><span class="eyebrow">Skills checklist / rubric</span><h2>Facilitator sign-off — ${checkedCount}/${c.checklistItems.length} complete (${c.checklistItems.length?Math.round((checkedCount/c.checklistItems.length)*100):0}%)</h2></div></div>
   <div class="checklist-grid">${c.checklistItems.map((item,i)=>`<label class="l2-check-row ${st.checklist[i]?'done':''}"><input type="checkbox" data-l2-check="${i}" ${st.checklist[i]?'checked':''}><span>${item.t} ${item.critical?'<span class=\\"badge risk\\">Critical</span>':'<span class=\\"badge neutral\\">Non-critical</span>'}</span></label>`).join('')}</div>
   <p class="safety-note" style="margin-top:14px"><strong>Pass standard</strong><span>All critical items must be marked complete, and no safety-critical item may be missed.</span></p>
  </section>`;
 }
 if(st.tab==='certification'){
  const cert=c.certification||{};
  const scores=lessonModuleScores(lesson,st);
  const modAvg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0;
  const modulesComplete=c.modules.every(m=>st.moduleProgress[m.id]);
  const moduleReqMet=modulesComplete&&modAvg>=85;
  const criticalDone=c.checklistItems.every((item,i)=>!item.critical||st.checklist[i]);
  const soStatus=st.signoff?.status;
  const signoffLabel=soStatus==='approved'?'Approved ✓':soStatus==='pending'?'Pending facilitator approval':soStatus==='rejected'?'Sign-off rejected — request again':'Request sign-off';
  host.innerHTML=`<section class="panel">
   <div class="section-head"><div><span class="eyebrow">Competency passport</span><h2>${cert.passportTitle||lesson.title}</h2><p>${cert.certificationTitle||''}</p></div><button class="primary" id="requestL2Validation" ${soStatus==='pending'||soStatus==='approved'?'disabled':''}>${signoffLabel}</button></div>
   <div class="l2-cert-table">
    <div class="l2-cert-head"><span>Requirement</span><span>Status</span><span>Passing criterion</span></div>
    ${c.certRows.map((r,i)=>{
      let status='In progress';
      if(i===1)status=moduleReqMet?'Met':modulesComplete?(scores.length?`${modAvg}% avg`:'Met'):`${Object.values(st.moduleProgress).filter(Boolean).length}/${c.modules.length} modules`;
      if(i===4)status=criticalDone?'Met':'Incomplete';
      if(i===5)status=st.attested?'Signed':'Not signed';
      const good=status==='Met'||status==='Signed';
      return `<div class="l2-cert-row"><strong>${r.req}</strong><span class="badge ${good?'good':'warning'}">${status}</span><span>${r.criterion}</span></div>`;
    }).join('')}
   </div>
   <label class="l2-check-row ${st.attested?'done':''}" style="margin-top:16px"><input type="checkbox" id="l2AttestCheck" ${st.attested?'checked':''}><span>${cert.attestation||''}</span></label>
   <p class="safety-note" style="margin-top:14px"><strong>${cert.nextTitle||'What comes next in Patient Assessment'}</strong><span>${cert.next||''}</span></p>
  </section>`;
 }
 if(st.tab==='assessment'){
  host.innerHTML=renderAssessmentTab(lesson,c,st);
  if(!st.assessment)loadAssessmentDraw(lesson);
 }
 wireLessonPlayer();
}

/* ---- Book module type (paginated reader, ported from the legacy standalone Foundations
   Course 1/2 flip-book pages) ----
   content.book = { pages: [ { id, kind: 'text'|'video'|'oath', chapter?, heading?, html,
     videoUrl?, videoPoster?, attestationLabel? } ] }
   Reading position/bookmark/font size are local-only (see loadBookPrefs above). Finishing the
   book and signing an oath page are real completion events written through the same governed
   record-completion edge function every other module type already uses -- 'module_complete'
   with item_key 'book' for finishing, 'attestation' for the oath (self-attestation only, per
   the earlier decision -- never routed through sign_offs/manager review). */
function renderBookReader(lesson,c,st){
 const pages=c.book.pages;
 const prefs=loadBookPrefs(lesson.slug);
 const idx=Math.min(Math.max(prefs.page||0,0),pages.length-1);
 const page=pages[idx]||{};
 const isFirst=idx===0,isLast=idx===pages.length-1;
 const bookDone=!!st.moduleProgress['book'];
 const progressPct=pages.length?Math.round(((idx+1)/pages.length)*100):0;
 const fontScale=prefs.fontScale||1;
 const kind=page.kind||'text';
 const isOath=kind==='oath';
 const isWidget=kind==='widget';
 const isGraduation=kind==='graduation';
 const isSignoffRequest=kind==='signoff-request';
 return `<div class="book-reader" style="--book-font-scale:${fontScale}">
  <div class="book-reader-toolbar">
   <div class="book-reader-progress"><span>Page ${idx+1} of ${pages.length}</span><div class="progress"><span style="width:${progressPct}%"></span></div></div>
   <div class="book-reader-controls">
    <button class="secondary book-font-dec" type="button" aria-label="Decrease text size">A-</button>
    <button class="secondary book-font-inc" type="button" aria-label="Increase text size">A+</button>
    <button class="secondary book-print" type="button" aria-label="Print this book">Print</button>
    <button class="secondary book-bookmark" type="button" aria-label="Save my place">${prefs.bookmark===idx?'Bookmarked ✓':'Bookmark this page'}</button>
    ${prefs.bookmark!=null&&prefs.bookmark!==idx?`<button class="secondary book-resume" type="button" aria-label="Resume from bookmark">Resume (p.${prefs.bookmark+1})</button>`:''}
   </div>
  </div>
  <article class="book-page" data-page="${idx}" data-kind="${escapeHtml(kind)}">
   ${page.chapter?`<span class="eyebrow">${escapeHtml(page.chapter)}</span>`:''}
   ${page.heading?`<h1>${escapeHtml(page.heading)}</h1>`:''}
   ${kind==='contents'?renderBookContentsNav(pages,idx):''}
   <div class="book-page-body">${page.html||''}</div>
   ${page.videoUrl?`<div class="book-page-video"><video controls preload="metadata" src="${escapeHtml(page.videoUrl)}"${page.videoPoster?` poster="${escapeHtml(page.videoPoster)}"`:''}></video></div>`:''}
   ${kind==='reflection'?renderBookReflectionBlock(lesson,page):''}
   ${kind==='activity'&&page.checklist?renderBookChecklistBlock(lesson,page):''}
   ${isWidget?renderBookWidget(lesson,page):''}
   ${isGraduation?'<div class="confetti-stage" aria-hidden="true"></div>':''}
   ${isOath?renderBookOathBlock(st,page):''}
   ${isSignoffRequest?renderBookSignoffBlock(lesson,st,page):''}
  </article>
  <div class="book-reader-nav">
   <button class="secondary book-prev" type="button" ${isFirst?'disabled':''}>← Previous page</button>
   ${isLast
     ?`<button class="primary book-finish" type="button" ${bookDone?'disabled':''}>${bookDone?'Marked complete ✓':'Finish and mark complete'}</button>`
     :`<button class="primary book-next" type="button">Next page →</button>`}
  </div>
 </div>`;
}
/* Contents page: jump-to-chapter list. Pages without a chapter are skipped; "future"
   (not-yet-reached) chapters are shown greyed out and inert, matching the legacy
   .book-contents "future" treatment -- reachability is simply "has the reader already
   been at or past that page index", the same forward-progress signal the legacy static
   site used, kept simple since the book has no separate per-chapter unlock gate. */
function renderBookContentsNav(pages,currentIdx){
 const seen=new Set();
 const entries=pages.map((p,i)=>({p,i})).filter(({p})=>{
  if(!p||!p.chapter)return false;
  if(seen.has(p.chapter))return false;
  seen.add(p.chapter);
  return true;
 });
 if(!entries.length)return '';
 return `<ol class="book-contents">${entries.map(({p,i})=>{
  const future=i>currentIdx+1;
  const current=p.chapter===((pages[currentIdx]||{}).chapter);
  return `<li class="${future?'future':''} ${current?'current':''}"><button type="button" class="book-contents-link" data-goto-page="${i}" ${future?'disabled':''}><span>${escapeHtml(p.chapter)}</span><span>${p.heading?escapeHtml(p.heading):''}</span></button></li>`;
 }).join('')}</ol>`;
}
function renderBookOathBlock(st,page){
 const signed=!!st.attested;
 return `<div class="book-oath-block">
  <label class="cs-field"><span>Type your full name to sign</span><input type="text" id="bookOathName" placeholder="Your full name" ${signed?'disabled':''} value="${signed?escapeHtml(st.oathName||''):''}"></label>
  <label class="l2-check-row"><input type="checkbox" id="bookOathCheck" ${signed?'checked disabled':''}><span>${escapeHtml(page.attestationLabel||'I have read and accept this.')}</span></label>
  <button class="primary" id="bookOathSign" type="button" ${signed?'disabled':''}>${signed?'Signed ✓':'Sign the oath'}</button>
  ${signed?`<p class="safety-note"><strong>Signed</strong><span>Recorded to your account${st.attestedAt?` on ${csFmtDate(st.attestedAt)}`:''}.</span></p>`:''}
 </div>`;
}

/* Reflection pages (kind:'reflection') are pure journaling with no compliance meaning --
   the written text is saved locally only (bookPrefs.reflections map keyed by page.id),
   the same local-only pattern as reading position/widget state, never sent to the server. */
function renderBookReflectionBlock(lesson,page){
 const prefs=loadBookPrefs(lesson.slug);
 const saved=(prefs.reflections&&prefs.reflections[page.id])||'';
 return `<label class="reflection-label" for="reflection-${escapeHtml(page.id)}">${escapeHtml(page.reflectionPrompt||'Your reflection')}</label>
 <textarea id="reflection-${escapeHtml(page.id)}" data-reflection-page="${escapeHtml(page.id)}" rows="7">${escapeHtml(saved)}</textarea>
 <div class="reflection-actions"><button type="button" class="secondary save-reflection">Save reflection</button><span class="reflection-status" role="status" aria-live="polite">Saved</span></div>`;
}
function wireBookReflection(slug,page){
 const ta=document.querySelector(`[data-reflection-page="${page.id}"]`);
 const btn=document.querySelector('.save-reflection');
 const status=document.querySelector('.reflection-status');
 if(!ta||!btn)return;
 btn.addEventListener('click',()=>{
  const prefs=loadBookPrefs(slug);
  if(!prefs.reflections)prefs.reflections={};
  prefs.reflections[page.id]=ta.value;
  saveBookPrefs(slug);
  if(status){status.classList.add('show');setTimeout(()=>status.classList.remove('show'),2200)}
  toast('Reflection saved');
 });
}
/* Activity/checklist pages (kind:'activity' with page.checklist:[{id,label}]) -- local-only
   progress, same pattern as reflections/widgets. Does not touch st.checklist (that array is
   reserved for the lesson's own skills-lab rubric, a different, remotely-synced concept). */
function renderBookChecklistBlock(lesson,page){
 const prefs=loadBookPrefs(lesson.slug);
 const checked=(prefs.checklists&&prefs.checklists[page.id])||{};
 const items=page.checklist||[];
 const doneCount=items.filter(it=>checked[it.id]).length;
 return `<div class="challenge-list" data-checklist-page="${escapeHtml(page.id)}">${items.map(it=>`<label><input type="checkbox" data-checklist-item="${escapeHtml(it.id)}" ${checked[it.id]?'checked':''}><span>${escapeHtml(it.label)}</span></label>`).join('')}</div>
 <div class="challenge-progress"><span>${doneCount} of ${items.length}</span><progress max="${items.length}" value="${doneCount}"></progress></div>`;
}
function wireBookChecklist(slug,page){
 document.querySelectorAll('[data-checklist-item]').forEach(cb=>{
  cb.addEventListener('change',()=>{
   const prefs=loadBookPrefs(slug);
   if(!prefs.checklists)prefs.checklists={};
   if(!prefs.checklists[page.id])prefs.checklists[page.id]={};
   prefs.checklists[page.id][cb.dataset.checklistItem]=cb.checked;
   saveBookPrefs(slug);
   paintLesson();
  });
 });
}
/* Graduation pages (kind:'graduation') -- confetti celebration, ported from the legacy
   standalone Foundations Course 1 celebration effect. Respects prefers-reduced-motion by
   skipping generation entirely, same as the legacy site did. */
function fireBookConfetti(){
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const stage=document.querySelector('.confetti-stage');
 if(!stage||stage.dataset.fired==='1')return;
 stage.dataset.fired='1';
 const symbols=['●','◆','♥','★','🐾'];
 const colors=['var(--orange)','var(--blue)','var(--green)','var(--navy2)','var(--yellow)'];
 const frag=document.createDocumentFragment();
 for(let i=0;i<72;i++){
  const piece=document.createElement('span');
  piece.className='confetti-piece';
  piece.textContent=symbols[Math.floor(Math.random()*symbols.length)];
  piece.style.setProperty('--x',`${Math.random()*100}%`);
  piece.style.setProperty('--c',colors[Math.floor(Math.random()*colors.length)]);
  piece.style.setProperty('--size',`${12+Math.random()*14}px`);
  piece.style.setProperty('--duration',`${4+Math.random()*3}s`);
  piece.style.setProperty('--drift',`${(Math.random()*200)-100}px`);
  piece.style.setProperty('--spin',`${Math.random()*720}deg`);
  frag.appendChild(piece);
 }
 stage.appendChild(frag);
 setTimeout(()=>{stage.innerHTML=''},6500);
}

/* Facilitator sign-off request pages (kind:'signoff-request', page.checklist:[{id,label}]) --
   ported from the legacy standalone Foundations Course 2 "Facilitator Sign-Off" page, but
   upgraded from a fake local-only confirm button to the same governed sign_offs-table
   workflow every other competency-passport lesson already uses (requestSignoff(lesson,st) +
   st.signoff, reviewed by a manager through the existing decide-sign-off edge function).
   The checklist itself stays local-only (loadBookPrefs prefs.checklists[page.id], same as
   activity pages) since it's the facilitator's own live verification checklist, not a graded
   record -- the governed step is the sign-off *request* itself. */
function renderBookSignoffBlock(lesson,st,page){
 const prefs=loadBookPrefs(lesson.slug);
 const checked=(prefs.checklists&&prefs.checklists[page.id])||{};
 const items=page.checklist||[];
 const doneCount=items.filter(it=>checked[it.id]).length;
 const allChecked=items.length>0&&doneCount===items.length;
 const status=st.signoff?.status;
 const locked=status==='pending'||status==='approved';
 const statusLine=status==='approved'?'<p class="signoff-status-line is-approved"><strong>Approved ✓</strong> A facilitator has signed off on this lesson.</p>'
  :status==='pending'?'<p class="signoff-status-line is-pending">Sign-off requested — awaiting facilitator approval.</p>'
  :status==='rejected'?'<p class="signoff-status-line is-rejected">Sign-off request was not approved. Review with your facilitator, then request again.</p>'
  :'';
 const btnLabel=status==='pending'?'Request pending…':status==='approved'?'Approved ✓':'Request Facilitator Sign-Off';
 return `<div class="book-signoff-block" data-signoff-page="${escapeHtml(page.id)}">
  <div class="challenge-list" data-checklist-page="${escapeHtml(page.id)}">${items.map(it=>`<label><input type="checkbox" data-checklist-item="${escapeHtml(it.id)}" ${checked[it.id]?'checked':''} ${locked?'disabled':''}><span>${escapeHtml(it.label)}</span></label>`).join('')}</div>
  <div class="challenge-progress"><span>${doneCount} of ${items.length} complete</span><progress max="${items.length}" value="${doneCount}"></progress></div>
  ${statusLine}
  <button class="primary" id="bookSignoffRequest" type="button" ${(!allChecked||locked)?'disabled':''}>${btnLabel}</button>
  ${!allChecked&&!status?'<p class="small-note">Check every item above before requesting facilitator sign-off.</p>':''}
 </div>`;
}

/* ---- Book widget page kind (kind:'widget') -- formative/practice interactions ----
   page.widget = { type:'flip-card'|'scenario-card'|'sorter'|'flowchart'|'roleplay'|
   'knowledge-check', ... }. Exact per-type field shapes are documented in
   BOOK_WIDGETS_HANDOFF.md. Every widget's local completion state lives in
   bookWidgetState(slug,page.id) (see above) and is written via saveBookWidgetState --
   never recordCompletionRemotely, since these are formative practice, not the graded
   final assessment. */
function renderBookWidget(lesson,page){
 const w=page.widget||{};
 const state=bookWidgetState(lesson.slug,page.id);
 switch(w.type){
  case 'flip-card':return renderFlipCardWidget(w,state);
  case 'knowledge-check':return renderKnowledgeCheckWidget(w,state);
  case 'scenario-card':return renderScenarioCardWidget(w,state);
  case 'sorter':return renderSorterWidget(w,state);
  case 'flowchart':return renderFlowchartWidget(w,state);
  case 'roleplay':return renderRoleplayWidget(w,state);
  default:return '';
 }
}
function renderFlipCardWidget(w,state){
 const flipped=!!state.flipped;
 return `<div class="book-widget" data-widget="flip-card">
  <button type="button" class="flip-card ${flipped?'flipped':''}" aria-pressed="${flipped}">
   <span>${escapeHtml(flipped?(w.back||''):(w.front||''))}</span>
   <span class="flip-card-cue">${flipped?(w.backCue||'Tap to flip back'):(w.frontCue||'Tap to flip')}</span>
  </button>
 </div>`;
}
function renderKnowledgeCheckChoices(choices,chosen){
 return `<div class="quiz-choices">${(choices||[]).map((ch,i)=>{
  const isChosen=chosen===i;
  const showState=chosen!=null&&(ch.correct||isChosen);
  const cls=showState?(ch.correct?'right':'wrong'):'';
  return `<button type="button" class="quiz-choice ${isChosen?'chosen':''} ${cls}" data-choice-idx="${i}">${escapeHtml(ch.text||'')}</button>`;
 }).join('')}</div>`;
}
function renderKnowledgeCheckResult(choices,chosen){
 if(chosen==null)return '<p class="kc-result" role="status" aria-live="polite"></p>';
 const ch=(choices||[])[chosen]||{};
 const correct=!!ch.correct;
 return `<p class="kc-result ${correct?'is-correct':'is-incorrect'}" role="status" aria-live="polite">${correct?'✓ Correct.':'✗ Not quite.'} ${escapeHtml(ch.explain||'')}</p>`;
}
function renderKnowledgeCheckWidget(w,state){
 const chosen=Number.isInteger(state.chosen)?state.chosen:null;
 return `<div class="book-widget knowledge-check" data-widget="knowledge-check">
  <p class="kc-prompt">${escapeHtml(w.prompt||'')}</p>
  ${renderKnowledgeCheckChoices(w.choices,chosen)}
  ${renderKnowledgeCheckResult(w.choices,chosen)}
 </div>`;
}
function renderScenarioCardWidget(w,state){
 const chosen=Number.isInteger(state.chosen)?state.chosen:null;
 return `<div class="book-widget" data-widget="scenario-card">
  <div class="scenario-card"><p>${w.scenario||''}</p></div>
  <div class="knowledge-check">
   <p class="kc-prompt">${escapeHtml(w.prompt||'')}</p>
   ${renderKnowledgeCheckChoices(w.choices,chosen)}
   ${renderKnowledgeCheckResult(w.choices,chosen)}
  </div>
 </div>`;
}
function renderSorterWidget(w,state){
 const placements=state.placements||{};
 const chips=w.chips||[],buckets=w.buckets||[];
 const placedCount=Object.keys(placements).length;
 const correctCount=Object.keys(placements).filter(chipId=>{
  const chip=chips.find(x=>x.id===chipId);
  return chip&&placements[chipId]===chip.category;
 }).length;
 const pool=chips.filter(ch=>!placements[ch.id]);
 const chipBtn=ch=>`<button type="button" class="sort-chip ${state.active===ch.id?'selected':''}" data-chip="${escapeHtml(ch.id)}">${escapeHtml(ch.label)}</button>`;
 const placedChipBtn=ch=>{
  const correct=placements[ch.id]===ch.category;
  return `<button type="button" class="sort-chip placed ${correct?'is-correct':'is-wrong'}" data-chip="${escapeHtml(ch.id)}">${escapeHtml(ch.label)}</button>`;
 };
 const statusText=placedCount===chips.length&&chips.length
  ?(correctCount===chips.length?'All placed — nice work!':`${correctCount} of ${chips.length} placed correctly`)
  :`${placedCount} of ${chips.length} placed`;
 return `<div class="book-widget sorter" data-widget="sorter">
  ${w.instructions?`<p class="book-widget-instructions">${escapeHtml(w.instructions)}</p>`:''}
  <div class="sort-chips">${pool.map(chipBtn).join('')}</div>
  <div class="sort-buckets">${buckets.map(b=>`<div class="sort-bucket" data-bucket="${escapeHtml(b.id)}" role="button" tabindex="0"><h3>${escapeHtml(b.label)}</h3><div class="bucket-items">${chips.filter(ch=>placements[ch.id]===b.id).map(placedChipBtn).join('')}</div></div>`).join('')}</div>
  <p class="sort-status" role="status" aria-live="polite">${statusText}</p>
 </div>`;
}
function renderFlowchartWidget(w,state){
 const order=state.order||[];
 const steps=w.steps||[];
 const displaySteps=state.shuffled||steps;
 const done=order.length===steps.length;
 return `<div class="book-widget" data-widget="flowchart">
  ${w.instructions?`<p class="book-widget-instructions">${escapeHtml(w.instructions)}</p>`:''}
  <div class="sequence-activity" data-shake="${state.shake?'1':'0'}">${displaySteps.map(s=>`<button type="button" ${order.includes(s.id)?'disabled':''} class="${order.includes(s.id)?'selected':''} ${state.shake===s.id?'needs-reset':''}" data-step="${escapeHtml(s.id)}">${escapeHtml(s.label)}</button>`).join('')}</div>
  <p class="activity-status" aria-live="polite">${done?'Correct order! See the summary below.':(w.hint||'Tap the steps in the correct order.')}</p>
  ${done?`<blockquote class="activity-reveal">${escapeHtml(w.revealText||steps.map(s=>s.label).join(' → '))}</blockquote>`:''}
 </div>`;
}
function renderRoleplayWidget(w,state){
 const turns=w.turns||[];
 const chosen=state.chosen||{};
 return `<div class="book-widget" data-widget="roleplay">
  ${turns.map((t,ti)=>{
   const c=Number.isInteger(chosen[ti])?chosen[ti]:null;
   return `<div class="roleplay-turn" data-turn="${ti}">
    <span class="roleplay-turn-label">${escapeHtml(t.label||`Turn ${ti+1}`)}</span>
    <div class="scenario-card"><p>${t.scenario||''}</p></div>
    <div class="knowledge-check">
     <p class="kc-prompt">${escapeHtml(t.prompt||'')}</p>
     ${renderKnowledgeCheckChoices(t.choices,c)}
     ${renderKnowledgeCheckResult(t.choices,c)}
    </div>
   </div>`;
  }).join('')}
 </div>`;
}
/* Widget wiring dispatcher -- called from wireBookReader whenever the current page is
   kind:'widget'. Each per-type wire function mutates the same live state object returned
   by bookWidgetState (a reference into prefs.widgets[page.id]), sets state.done once the
   interaction is complete, persists via saveBookWidgetState, and repaints -- the same
   full-repaint-on-interaction pattern the rest of the book reader already uses for
   page-turn/bookmark/font-size, so no separate DOM-patching path is needed. */
function wireBookWidget(lesson,page){
 const w=page.widget||{};
 switch(w.type){
  case 'flip-card':return wireFlipCardWidget(lesson,page,w);
  case 'knowledge-check':return wireKnowledgeCheckWidget(lesson,page,w);
  case 'scenario-card':return wireScenarioCardWidget(lesson,page,w);
  case 'sorter':return wireSorterWidget(lesson,page,w);
  case 'flowchart':return wireFlowchartWidget(lesson,page,w);
  case 'roleplay':return wireRoleplayWidget(lesson,page,w);
 }
}
function wireFlipCardWidget(lesson,page,w){
 const slug=lesson.slug;
 document.querySelector('.flip-card')?.addEventListener('click',()=>{
  const state=bookWidgetState(slug,page.id);
  state.flipped=!state.flipped;
  state.done=true;
  saveBookWidgetState(slug);
  paintLesson();
 });
}
/* Shared by knowledge-check / scenario-card / roleplay -- a chosen answer index is
   "done" the moment any choice is picked (the legacy behaviour explicitly lets the
   Member change their answer as often as they like; the correct answer stays visible
   once revealed, which the render function already handles via the chosen-index check). */
function wireKnowledgeCheckWidget(lesson,page,w){
 const slug=lesson.slug;
 document.querySelectorAll('.quiz-choice').forEach(btn=>{
  btn.addEventListener('click',()=>{
   const state=bookWidgetState(slug,page.id);
   state.chosen=+btn.dataset.choiceIdx;
   state.done=true;
   saveBookWidgetState(slug);
   paintLesson();
  });
 });
}
function wireScenarioCardWidget(lesson,page,w){wireKnowledgeCheckWidget(lesson,page,w)}
function wireSorterWidget(lesson,page,w){
 const slug=lesson.slug;
 const chips=w.chips||[],buckets=w.buckets||[];
 document.querySelectorAll('.sort-chip:not(.placed)').forEach(chip=>{
  chip.addEventListener('click',()=>{
   const state=bookWidgetState(slug,page.id);
   state.active=state.active===chip.dataset.chip?null:chip.dataset.chip;
   saveBookWidgetState(slug);
   paintLesson();
  });
 });
 const place=(chipId,bucketId)=>{
  const state=bookWidgetState(slug,page.id);
  if(!state.placements)state.placements={};
  state.placements[chipId]=bucketId;
  state.active=null;
  state.done=Object.keys(state.placements).length===chips.length;
  saveBookWidgetState(slug);
  paintLesson();
 };
 document.querySelectorAll('.sort-bucket').forEach(bucket=>{
  const activate=()=>{
   const state=bookWidgetState(slug,page.id);
   if(state.active)place(state.active,bucket.dataset.bucket);
  };
  bucket.addEventListener('click',activate);
  bucket.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});
 });
 document.querySelectorAll('.sort-chip.placed').forEach(chip=>{
  chip.addEventListener('click',()=>{
   const state=bookWidgetState(slug,page.id);
   if(state.placements)delete state.placements[chip.dataset.chip];
   state.done=chips.length>0&&Object.keys(state.placements||{}).length===chips.length;
   saveBookWidgetState(slug);
   paintLesson();
  });
 });
}
function wireFlowchartWidget(lesson,page,w){
 const slug=lesson.slug;
 const steps=w.steps||[];
 document.querySelectorAll('.sequence-activity button:not(:disabled)').forEach(btn=>{
  btn.addEventListener('click',()=>{
   const state=bookWidgetState(slug,page.id);
   if(!state.shuffled)state.shuffled=steps.slice().sort(()=>Math.random()-0.5);
   if(!state.order)state.order=[];
   const stepId=btn.dataset.step;
   const expected=steps[state.order.length]&&steps[state.order.length].id;
   if(stepId===expected){
    state.order.push(stepId);
    state.shake=null;
    state.done=state.order.length===steps.length;
   }else{
    state.shake=stepId;
    setTimeout(()=>{const s=bookWidgetState(slug,page.id);if(s.shake===stepId){s.shake=null;saveBookWidgetState(slug);paintLesson()}},450);
   }
   saveBookWidgetState(slug);
   paintLesson();
  });
 });
}
function wireRoleplayWidget(lesson,page,w){
 const slug=lesson.slug;
 const turns=w.turns||[];
 document.querySelectorAll('.roleplay-turn').forEach(turnEl=>{
  const ti=+turnEl.dataset.turn;
  turnEl.querySelectorAll('.quiz-choice').forEach(btn=>{
   btn.addEventListener('click',()=>{
    const state=bookWidgetState(slug,page.id);
    if(!state.chosen)state.chosen={};
    state.chosen[ti]=+btn.dataset.choiceIdx;
    state.done=turns.every((t,i)=>Number.isInteger(state.chosen[i]));
    saveBookWidgetState(slug);
    paintLesson();
   });
  });
 });
}
function wireBookReader(lesson,c,st){
 if(!isBookLesson(c))return;
 const slug=lesson.slug,pages=c.book.pages,prefs=loadBookPrefs(slug);
 const go=idx=>{prefs.page=Math.min(Math.max(idx,0),pages.length-1);saveBookPrefs(slug);paintLesson()};
 const page=pages[Math.min(Math.max(prefs.page||0,0),pages.length-1)]||{};
 document.querySelector('.book-prev')?.addEventListener('click',()=>go(prefs.page-1));
 document.querySelector('.book-next')?.addEventListener('click',()=>go(prefs.page+1));
 document.querySelector('.book-bookmark')?.addEventListener('click',()=>{prefs.bookmark=prefs.page;saveBookPrefs(slug);toast('Bookmarked this page');paintLesson()});
 document.querySelector('.book-resume')?.addEventListener('click',()=>{if(prefs.bookmark!=null)go(prefs.bookmark)});
 document.querySelector('.book-font-inc')?.addEventListener('click',()=>{prefs.fontScale=Math.min(Math.round(((prefs.fontScale||1)+0.1)*10)/10,1.5);saveBookPrefs(slug);paintLesson()});
 document.querySelector('.book-font-dec')?.addEventListener('click',()=>{prefs.fontScale=Math.max(Math.round(((prefs.fontScale||1)-0.1)*10)/10,0.8);saveBookPrefs(slug);paintLesson()});
 document.querySelector('.book-print')?.addEventListener('click',()=>window.print());
 document.querySelectorAll('[data-goto-page]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.gotoPage)));
 if(page.kind==='reflection')wireBookReflection(slug,page);
 if(page.kind==='activity'&&page.checklist)wireBookChecklist(slug,page);
 if(page.kind==='signoff-request'&&page.checklist)wireBookChecklist(slug,page);
 if(page.kind==='widget')wireBookWidget(lesson,page);
 if(page.kind==='graduation')fireBookConfetti();
 document.querySelector('.book-finish')?.addEventListener('click',async e=>{
  const btn=e.currentTarget;btn.disabled=true;btn.textContent='Saving…';
  if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
   st.moduleProgress['book']=true;toast('Book marked complete');await saveProgress(lesson,st);paintLesson();return;
  }
  try{
   const result=await recordCompletionRemotely(lesson.id,'module_complete','book',{});
   Object.assign(st.moduleProgress,result.moduleProgress||{book:true});
   toast('Book marked complete');
  }catch(error){
   toast(error.message||'Could not save this — check your connection and try again.');
   btn.disabled=false;btn.textContent='Finish and mark complete';
   return;
  }
  paintLesson();
 });
 document.querySelector('#bookOathSign')?.addEventListener('click',async()=>{
  const nameInput=document.querySelector('#bookOathName'),checkInput=document.querySelector('#bookOathCheck');
  const name=(nameInput?.value||'').trim();
  if(!name){toast('Type your full name to sign');return}
  if(!checkInput?.checked){toast('Check the box to confirm before signing');return}
  const btn=document.querySelector('#bookOathSign');btn.disabled=true;btn.textContent='Signing…';
  if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
   st.attested=true;st.oathName=name;st.attestedAt=new Date().toISOString();
   toast('Oath signed');await saveProgress(lesson,st);paintLesson();return;
  }
  try{
   const result=await recordCompletionRemotely(lesson.id,'attestation','attestation',{checked:true,signed_name:name});
   st.attested=typeof result.attested==='boolean'?result.attested:true;
   st.oathName=name;st.attestedAt=new Date().toISOString();
   toast('Oath signed');
  }catch(error){
   toast(error.message||'Could not save your signature — check your connection and try again.');
   btn.disabled=false;btn.textContent='Sign the oath';
   return;
  }
  paintLesson();
 });
 document.querySelector('#bookSignoffRequest')?.addEventListener('click',async()=>{
  const btn=document.querySelector('#bookSignoffRequest');btn.disabled=true;btn.textContent='Submitting…';
  if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
   toast('Sign-off requests are unavailable while live lesson data is offline');
   btn.disabled=false;btn.textContent='Request Facilitator Sign-Off';
   return;
  }
  const row=await requestSignoff(lesson,st);
  if(!row){btn.disabled=false;btn.textContent='Request Facilitator Sign-Off';return}
  toast('Sign-off requested');
  paintLesson();
 });
}
/* ---- Random-draw assessment module type (content.assessment) ----
   content.assessment = { id?, drawCount, passPercent, bank: [ { id, type, module?, prompt,
     options?/answer? (mc|truefalse|scenario), sequence? (ordering), pairs? (matching),
     explanation? } ] } -- ported UX from the legacy standalone Foundations Course 2 final
   assessment (academies/foundations/course-2/app.js buildAttempt/questionMarkup/resultsMarkup),
   but the client here holds NO answer keys and computes NO score itself. The full bank +
   answer keys never reach the browser for a DB-backed lesson (see redact_lesson_content --
   bank[] arrives with hasKey/itemCount/terms+definitions only, answer/sequence/pairs stripped).
   The server (start-assessment-draw) rolls a random drawCount-question subset per attempt,
   returns display-only fields, and submit-quiz-answer / submit-assessment-attempt score
   everything -- st.assessment below is transient render state only, never a source of truth
   and never written to lesson_progress. */
function assessmentConfig(c){return c&&c.assessment?c.assessment:{drawCount:30,passPercent:90,bank:[]}}
async function loadAssessmentDraw(lesson){
 const st=stateFor(lesson.slug);
 if(st.assessment&&st.assessment.loading)return;
 /* The random-draw assessment is a governed, server-scored mechanism (assessment_draws +
    quiz_responses + assessment_attempts) that only exists for real Supabase-backed lessons --
    bundled-fallback and local-only lessons (used when Supabase is unreachable or a lesson has
    no published row yet) have no such server-side row to draw from. */
 if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
  st.assessment={loading:false,error:"The final assessment requires a connection to Hannah's servers. Check your connection and try again.",draw:null,answers:{},submitting:false,result:null};
  if(activeState()===st)paintLesson();
  return;
 }
 st.assessment={loading:true,error:null,draw:null,answers:{},submitting:false,result:null};
 try{
  const {data,error}=await sb.functions.invoke('start-assessment-draw',{body:{lesson_id:lesson.id}});
  if(error)throw error;
  st.assessment={loading:false,error:null,draw:data,answers:Object.fromEntries(Object.entries(data.answered||{}).map(([qid,a])=>[qid,a.selected])),submitting:false,result:null};
 }catch(error){
  const message=await extractFunctionErrorMessage(error,'Could not load the assessment — check your connection and try again.');
  st.assessment={loading:false,error:message,draw:null,answers:{},submitting:false,result:null};
 }
 if(activeState()===st)paintLesson();
}
const ASSESS_TYPE_LABEL={mc:'Multiple choice',truefalse:'True or false',scenario:'Scenario',ordering:'Put in order',matching:'Matching'};
function assessAnsweredCount(draw,answers){
 return draw.questions.filter(q=>{
  const a=answers[q.id];
  if(a==null)return false;
  if(q.type==='ordering')return Array.isArray(a)&&a.length===(q.steps||[]).length;
  if(q.type==='matching')return (q.terms||[]).every(term=>a&&a[term]);
  return typeof a==='string'&&a.length>0;
 }).length;
}
function assessQuestionMarkup(q,index,answers){
 const answer=answers[q.id];
 const head=`<p class="assess-q-head"><span class="assess-q-number">Question ${index+1}</span><span class="assess-q-type">${escapeHtml(ASSESS_TYPE_LABEL[q.type]||q.type)}</span></p><p class="assess-q-prompt">${escapeHtml(q.prompt||'')}</p>`;
 if(q.type==='ordering'){
  const picked=Array.isArray(answer)?answer:[];
  const pool=(q.steps||[]).filter(step=>!picked.includes(step)).map(step=>`<button type="button" class="order-step" data-step="${escapeHtml(step)}">${escapeHtml(step)}</button>`).join('');
  const chosen=picked.map((step,pos)=>`<li><span class="order-rank">${pos+1}</span>${escapeHtml(step)}</li>`).join('');
  return `<li class="assess-q" data-qid="${escapeHtml(q.id)}">${head}<ol class="order-picked">${chosen}</ol><div class="order-pool">${pool}</div><button type="button" class="secondary order-clear">Clear order</button></li>`;
 }
 if(q.type==='matching'){
  const rows=(q.terms||[]).map(term=>{
   const selected=answer?answer[term]:'';
   const options=(q.choices||[]).map(choice=>`<option value="${escapeHtml(choice)}"${choice===selected?' selected':''}>${escapeHtml(choice)}</option>`).join('');
   return `<label class="match-row"><span class="match-term">${escapeHtml(term)}</span><select class="match-select" data-term="${escapeHtml(term)}"><option value="">Choose…</option>${options}</select></label>`;
  }).join('');
  return `<li class="assess-q" data-qid="${escapeHtml(q.id)}">${head}<div class="match-grid">${rows}</div></li>`;
 }
 const choices=(q.opts||[]).map(opt=>`<button type="button" class="assess-choice${opt===answer?' chosen':''}" data-value="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`).join('');
 return `<li class="assess-q" data-qid="${escapeHtml(q.id)}">${head}<div class="assess-choices">${choices}</div></li>`;
}
function assessAnswerLabel(type,answer,terms){
 if(answer==null)return 'No answer given';
 if(type==='ordering')return Array.isArray(answer)&&answer.length?answer.join(' → '):'No answer given';
 if(type==='matching')return (terms||[]).map(term=>`${term} → ${(answer&&answer[term])||'—'}`).join('; ');
 return answer;
}
function assessCorrectLabel(type,correctAnswer){
 if(type==='ordering')return Array.isArray(correctAnswer)?correctAnswer.join(' → '):'';
 if(type==='matching')return correctAnswer&&typeof correctAnswer==='object'?Object.entries(correctAnswer).map(([term,def])=>`${term} → ${def}`).join('; '):'';
 return correctAnswer;
}
function renderAssessmentTab(lesson,c,st){
 const cfg=assessmentConfig(c);
 const state=st.assessment;
 if(!state||state.loading){
  return `<section class="panel"><span class="eyebrow">Final assessment</span><h2>Loading your assessment…</h2><p class="assess-intro">Preparing a ${cfg.drawCount||30}-question draw from the question bank.</p></section>`;
 }
 if(state.error){
  return `<section class="panel"><span class="eyebrow">Final assessment</span><h2>Could not load the assessment</h2><p class="assess-intro">${escapeHtml(state.error)}</p><button class="primary" id="assessRetryLoad">Try again</button></section>`;
 }
 const draw=state.draw;
 const total=draw.questions.length;
 if(state.result){
  const r=state.result;
  const rows=draw.questions.map((q,index)=>{
   const answer=state.answers[q.id];
   const detail=state.resultDetail&&state.resultDetail[q.id];
   const right=!!(detail&&detail.correct);
   const terms=q.terms;
   return `<li class="review-item ${right?'was-right':'was-wrong'}"><p class="review-head"><span class="review-badge">${right?'✓':'✗'}</span> Question ${index+1} · ${escapeHtml(ASSESS_TYPE_LABEL[q.type]||q.type)}</p><p class="review-prompt">${escapeHtml(q.prompt||'')}</p><p class="review-line"><strong>Your answer:</strong> ${escapeHtml(String(assessAnswerLabel(q.type,answer,terms)))}</p>${detail&&detail.correct_answer!==undefined?`<p class="review-line"><strong>Correct answer:</strong> ${escapeHtml(String(assessCorrectLabel(q.type,detail.correct_answer)))}</p>`:''}${detail&&detail.explanation?`<p class="review-why">${escapeHtml(detail.explanation)}</p>`:''}</li>`;
  }).join('');
  return `<section class="panel"><span class="eyebrow">Final assessment</span><h2>Attempt ${r.attempt_number} result</h2>
   <div class="assess-scorecard ${r.passed?'did-pass':'did-fail'}"><p class="assess-score">${r.correct_count} of ${r.total_questions} correct · ${r.score}%</p><p class="assess-verdict">${r.passed?`Passed — you met the ${r.threshold}% standard. Take this result to your facilitator for sign-off.`:`Not yet at ${r.threshold}%. Review the explanations below, then retake the assessment when you are ready.`}</p></div>
   <div class="assess-results"><ol class="review-list">${rows}</ol></div>
   <div class="assess-actions"><button class="primary" id="assessRetake">Retake assessment</button></div>
  </section>`;
 }
 const answeredCount=assessAnsweredCount(draw,state.answers);
 return `<section class="panel">
  <span class="eyebrow">Final assessment</span><h2>Attempt ${draw.attempt_number} — ${draw.draw_count} questions</h2>
  <p class="assess-intro">Passing score: ${draw.pass_percent}%. Question types: multiple choice, true or false, scenario, ordering and matching. You may retake as many times as needed.</p>
  <p class="assess-intro" id="assessProgress">${answeredCount} of ${total} answered</p>
  <div class="assess-body"><ol class="assess-list">${draw.questions.map((q,index)=>assessQuestionMarkup(q,index,state.answers)).join('')}</ol></div>
  <div class="assess-actions"><button class="primary" id="assessSubmit" ${state.submitting?'disabled':''}>${state.submitting?'Submitting…':'Submit assessment'}</button></div>
 </section>`;
}
async function checkAssessmentAnswerRemotely(lessonId,assessmentId,questionId,attemptNumber,response){
 const {data,error}=await sb.functions.invoke('submit-quiz-answer',{
  body:{lesson_id:lessonId,assessment_id:assessmentId,question_id:questionId,attempt_number:attemptNumber,response}
 });
 if(error)throw error;
 return data;
}
async function finalizeAssessmentAttemptRemotely(lessonId,assessmentId,attemptNumber){
 const {data,error}=await sb.functions.invoke('submit-assessment-attempt',{
  body:{lesson_id:lessonId,assessment_id:assessmentId,attempt_number:attemptNumber}
 });
 if(error)throw error;
 return data;
}
function wireAssessmentTab(lesson,c,st){
 if(!isAssessmentLesson(c))return;
 const state=st.assessment;
 const host=document.querySelector('#level2Content');
 if(!host)return;
 document.querySelector('#assessRetryLoad')?.addEventListener('click',()=>{st.assessment=null;paintLesson()});
 document.querySelector('#assessRetake')?.addEventListener('click',()=>{st.assessment=null;paintLesson()});
 if(!state||state.loading||state.error||state.result)return;
 const draw=state.draw;
 host.querySelectorAll('.assess-q').forEach(item=>{
  const qid=item.dataset.qid;
  const q=draw.questions.find(x=>x.id===qid);
  if(!q)return;
  item.querySelectorAll('.assess-choice').forEach(choice=>choice.addEventListener('click',async()=>{
   state.answers[qid]=choice.dataset.value;
   item.querySelectorAll('.assess-choice').forEach(other=>other.classList.remove('chosen'));
   choice.classList.add('chosen');
   await saveAssessmentAnswer(lesson,st,qid,choice.dataset.value);
  }));
  item.querySelectorAll('.match-select').forEach(select=>select.addEventListener('change',async()=>{
   const current=state.answers[qid]&&typeof state.answers[qid]==='object'?state.answers[qid]:{};
   if(select.value)current[select.dataset.term]=select.value;
   else delete current[select.dataset.term];
   state.answers[qid]=current;
   await saveAssessmentAnswer(lesson,st,qid,current);
  }));
  item.querySelectorAll('.order-step').forEach(step=>step.addEventListener('click',async()=>{
   const current=Array.isArray(state.answers[qid])?state.answers[qid]:[];
   if(current.includes(step.dataset.step))return;
   current.push(step.dataset.step);
   state.answers[qid]=current;
   const complete=current.length===(q.steps||[]).length;
   repaintAssessmentQuestion(item,q,draw.questions.indexOf(q),state);
   if(complete)await saveAssessmentAnswer(lesson,st,qid,current);
  }));
  item.querySelector('.order-clear')?.addEventListener('click',()=>{
   state.answers[qid]=[];
   repaintAssessmentQuestion(item,q,draw.questions.indexOf(q),state);
  });
 });
 document.querySelector('#assessSubmit')?.addEventListener('click',async()=>{
  const total=draw.questions.length;
  const unanswered=total-assessAnsweredCount(draw,state.answers);
  if(unanswered>0&&!window.confirm(`${unanswered} question${unanswered===1?' is':'s are'} still unanswered. Submit anyway?`))return;
  const btn=document.querySelector('#assessSubmit');
  state.submitting=true;if(btn){btn.disabled=true;btn.textContent='Submitting…'}
  try{
   const detail={};
   for(const q of draw.questions){
    const answer=state.answers[q.id];
    if(answer==null||(Array.isArray(answer)&&answer.length===0))continue;
    try{
     detail[q.id]=await checkAssessmentAnswerRemotely(lesson.id,draw.assessment_id,q.id,draw.attempt_number,answer);
    }catch(e){/* leave this question unscored client-side -- the server rejects an incomplete
                 finalize below and the learner can retry answering it */}
   }
   const result=await finalizeAssessmentAttemptRemotely(lesson.id,draw.assessment_id,draw.attempt_number);
   state.resultDetail=detail;
   state.result=result;
   state.submitting=false;
   toast(result.passed?'Assessment passed':'Assessment submitted');
  }catch(error){
   state.submitting=false;
   toast(error.message||'Could not submit the assessment — check your connection and try again.');
  }
  paintLesson();
 });
}
function repaintAssessmentQuestion(item,q,index,state){
 const replacement=document.createElement('div');
 replacement.innerHTML=assessQuestionMarkup(q,index,state.answers);
 const fresh=replacement.firstElementChild;
 item.replaceWith(fresh);
 const lesson=activeLesson(),st=activeState();
 wireAssessmentTab(lesson,lesson.content,st);
 const progress=document.querySelector('#assessProgress');
 if(progress){const draw=state.draw;progress.textContent=`${assessAnsweredCount(draw,state.answers)} of ${draw.questions.length} answered`}
}
async function saveAssessmentAnswer(lesson,st,questionId,response){
 const state=st.assessment;
 const draw=state.draw;
 const progress=document.querySelector('#assessProgress');
 if(progress)progress.textContent=`${assessAnsweredCount(draw,state.answers)} of ${draw.questions.length} answered`;
 try{
  await checkAssessmentAnswerRemotely(lesson.id,draw.assessment_id,questionId,draw.attempt_number,response);
 }catch(error){
  toast(error.message||'Could not save this answer — check your connection and try again.');
 }
}
function wireLessonPlayer(){
 const lesson=activeLesson(),st=activeState(),c=lesson?.content;
 if(c)wireBookReader(lesson,c,st);
 if(c)wireAssessmentTab(lesson,c,st);
 document.querySelectorAll('.l2-jump').forEach(b=>b.onclick=()=>{st.tab=b.dataset.tab;paintLesson()});
 document.querySelectorAll('.l2-open-module').forEach(b=>b.onclick=()=>openLessonModule(+b.dataset.module));
 document.querySelectorAll('.l2-open-case').forEach(b=>b.onclick=()=>openLessonCase(+b.dataset.case));
 document.querySelectorAll('[data-l2-check]').forEach(cb=>cb.onchange=async()=>{
  const idx=cb.dataset.l2Check,nextChecked=cb.checked;
  if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
   st.checklist[idx]=nextChecked;
   paintLesson();
   toast(nextChecked?'Checklist item marked complete':'Checklist item unchecked');
   await saveProgress(lesson,st);
   return;
  }
  cb.disabled=true;
  try{
   const result=await recordCompletionRemotely(lesson.id,'checklist_item',idx,{checked:nextChecked});
   if(result.checklist)Object.assign(st.checklist,result.checklist);
   toast(nextChecked?'Checklist item marked complete':'Checklist item unchecked');
  }catch(error){
   toast(error.message||'Could not save this checklist item');
  }
  paintLesson();
  await saveProgress(lesson,st);
 });
 document.querySelector('#l2AttestCheck')?.addEventListener('change',async e=>{
  const nextChecked=e.target.checked;
  if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
   st.attested=nextChecked;paintLesson();
   toast(nextChecked?'Attestation signed':'Attestation removed');
   await saveProgress(lesson,st);
   return;
  }
  e.target.disabled=true;
  try{
   const result=await recordCompletionRemotely(lesson.id,'attestation','attestation',{checked:nextChecked});
   st.attested=typeof result.attested==='boolean'?result.attested:st.attested;
   toast(st.attested?'Attestation signed':'Attestation removed');
  }catch(error){
   toast(error.message||'Could not save the attestation');
  }
  paintLesson();
  await saveProgress(lesson,st);
 });
 document.querySelector('#requestL2Validation')?.addEventListener('click',async()=>{
  const cert=lesson.content.certification||{};
  const c2=lesson.content;
  const modulesComplete=c2.modules.every(m=>st.moduleProgress[m.id]);
  const modScores=lessonModuleScores(lesson,st);
  const modAvgOk=modScores.length&&Math.round(modScores.reduce((a,b)=>a+b,0)/modScores.length)>=85;
  const criticalDone=c2.checklistItems.every((item,i)=>!item.critical||st.checklist[i]);
  if(!modulesComplete||!modAvgOk||!criticalDone||!st.attested){
   openModal(`<span class="eyebrow">Competency validation</span><h1>Request sign-off</h1><p>Complete every knowledge-check module (85% average or higher), every critical skills-lab checklist item, and sign the attestation before requesting facilitator sign-off.</p><button class="primary" onclick="document.querySelector('#modal').close()">Close</button>`);
   return;
  }
  const row=await requestSignoff(lesson,st);
  if(!row)return;
  paintLesson();
  openModal(`<span class="eyebrow">Competency validation</span><h1>Request sign-off</h1><p>${cert.signoffBody||''}</p><button class="primary" onclick="document.querySelector('#modal').close()">Submit request</button>`);
  toast('Sign-off requested');
 });
}

/* ---- Clinical Diagnostics — Sample Collection interactions ---- */
function scReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function wireSampleCollectionWidgets(root){
 if(!root)return;

 /* Click-to-reveal flashcards: key terms and colour-coded blood tubes. */
 root.querySelectorAll('[data-sc-flip]').forEach(card=>{
  if(card.dataset.scFlipReady==='1')return;
  card.dataset.scFlipReady='1';
  const front=card.querySelector('.sc-flip-face--front');
  const back=card.querySelector('.sc-flip-face--back');
  const term=card.dataset.scFront||'';
  const detail=card.dataset.scBack||'';
  const paint=open=>{
   card.setAttribute('aria-expanded',open?'true':'false');
   card.classList.toggle('is-flipped',open);
   if(front)front.setAttribute('aria-hidden',open?'true':'false');
   if(back)back.setAttribute('aria-hidden',open?'false':'true');
   card.setAttribute('aria-label',open
    ?`${term}. ${detail} Select to hide again.`
    :`${term}. Select to reveal details.`);
  };
  paint(card.getAttribute('aria-expanded')==='true');
  card.addEventListener('click',()=>paint(card.getAttribute('aria-expanded')!=='true'));
 });

 /* Step-through recap: one point at a time, Back / Next / counter. */
 root.querySelectorAll('[data-sc-stepper]').forEach(w=>{
  if(w.dataset.scStepperReady==='1')return;
  w.dataset.scStepperReady='1';
  const steps=[...w.querySelectorAll('[data-sc-step]')];
  if(!steps.length)return;
  const total=steps.length;
  const prev=w.querySelector('[data-sc-prev]');
  const next=w.querySelector('[data-sc-next]');
  const counter=w.querySelector('[data-sc-counter]');
  const bar=w.querySelector('[data-sc-step-bar]');
  const done=w.querySelector('[data-sc-done]');
  let index=0;
  const show=(n,focus)=>{
   index=Math.max(0,Math.min(total-1,n));
   const last=index===total-1;
   steps.forEach((step,i)=>{step.hidden=i!==index});
   const current=steps[index];
   current.classList.remove('is-entering');
   if(!scReduced()){void current.offsetWidth;current.classList.add('is-entering')}
   if(counter)counter.textContent=`Point ${index+1} of ${total}`;
   if(bar)bar.style.width=`${((index+1)/total*100).toFixed(2)}%`;
   if(prev){
    prev.disabled=index===0;
    prev.setAttribute('aria-label',index===0?'Back is unavailable on the first recap point':`Go back to recap point ${index} of ${total}`);
   }
   if(next){
    next.disabled=last;
    next.innerHTML=last?'All points reviewed':'Next <span class="sc-recap-arrow" aria-hidden="true">&rarr;</span>';
    next.setAttribute('aria-label',last
     ?`Point ${total} of ${total} is the final recap point`
     :`Reveal recap point ${index+2} of ${total}`);
   }
   if(done)done.hidden=!last;
   if(focus)current.focus({preventScroll:false});
  };
  prev?.addEventListener('click',()=>show(index-1,true));
  next?.addEventListener('click',()=>show(index+1,true));
  w.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='ArrowRight'){e.preventDefault();show(index+1,true)}
   else if(e.key==='ArrowLeft'){e.preventDefault();show(index-1,true)}
   else if(e.key==='Home'){e.preventDefault();show(0,true)}
   else if(e.key==='End'){e.preventDefault();show(total-1,true)}
  });
  show(0,false);
 });
}

/* ---- Medical Foundations — Understanding Canine Communication interactions ---- */
function ccReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function wireCanineWidgets(root){
 if(!root)return;

 /* Progressively revealed "What to watch for" observation checklists. */
 root.querySelectorAll('[data-cc-watch]').forEach(block=>{
  if(block.dataset.ccWatchReady==='1')return;
  block.dataset.ccWatchReady='1';
  const items=[...block.querySelectorAll('[data-cc-watch-item]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-cc-watch-counter]');
  const bar=block.querySelector('[data-cc-watch-bar]');
  const prevBtn=block.querySelector('[data-cc-watch-prev]');
  const nextBtn=block.querySelector('[data-cc-watch-next]');
  const done=block.querySelector('[data-cc-watch-done]');
  let shown=0;
  const paint=(focusIdx)=>{
   items.forEach((li,i)=>{li.hidden=i>=shown});
   if(counter)counter.textContent=`${shown} of ${total} revealed`;
   if(bar)bar.style.width=`${Math.round((shown/total)*100)}%`;
   if(prevBtn)prevBtn.disabled=shown===0;
   if(nextBtn){
    nextBtn.disabled=shown>=total;
    nextBtn.textContent=shown===0?'Reveal first cue':shown>=total?'All cues revealed':'Reveal next cue';
   }
   if(done)done.hidden=shown<total;
   if(typeof focusIdx==='number'&&items[focusIdx])items[focusIdx].focus({preventScroll:ccReduced()});
  };
  nextBtn?.addEventListener('click',()=>{if(shown>=total)return;shown+=1;paint(shown-1)});
  prevBtn?.addEventListener('click',()=>{if(shown<=0)return;shown-=1;paint()});
  paint();
 });

 wireCanineAssessment(root);
}
/* One-question-at-a-time pager layered over the shared quiz engine. The engine still owns
   answer handling, scoring, and progress saving — this only controls what is visible. */
function wireCanineAssessment(root){
 if(!root.querySelector('[data-cc-assessment]'))return;
 const container=root.querySelector('#l2QuizContainer');
 if(!container||container.dataset.ccPagerReady==='1')return;
 const questions=[...container.querySelectorAll('.l2-quiz-question')];
 const total=questions.length;
 if(!total)return;
 container.dataset.ccPagerReady='1';
 container.classList.add('cc-quiz-paged');
 const result=root.querySelector('#l2QuizResult');
 const qiFor=(el,fallback)=>{const hit=el.querySelector('[data-qi]');return hit?+hit.dataset.qi:fallback};
 const qids=questions.map((el,i)=>qiFor(el,i));
 const answered=i=>!!quizAnswers[qids[i]];
 const allAnswered=()=>qids.every(qi=>!!quizAnswers[qi]);

 const head=document.createElement('div');
 head.className='cc-quiz-head';
 head.innerHTML=`<div class="cc-quiz-head-row"><p class="sc-kicker">Question navigator</p><p class="cc-quiz-counter" data-cc-q-counter role="status" aria-live="polite"></p></div><div class="progress cc-quiz-progress"><span data-cc-q-bar style="width:0%"></span></div>`;
 container.parentNode.insertBefore(head,container);
 const nav=document.createElement('div');
 nav.className='cc-quiz-nav';
 nav.innerHTML=`<button type="button" class="secondary cc-quiz-btn" data-cc-q-prev>Previous</button><p class="cc-quiz-hint" data-cc-q-hint role="status" aria-live="polite"></p><button type="button" class="primary cc-quiz-btn" data-cc-q-next>Next</button>`;
 container.parentNode.insertBefore(nav,container.nextSibling);
 const counter=head.querySelector('[data-cc-q-counter]');
 const bar=head.querySelector('[data-cc-q-bar]');
 const prevBtn=nav.querySelector('[data-cc-q-prev]');
 const nextBtn=nav.querySelector('[data-cc-q-next]');
 const hint=nav.querySelector('[data-cc-q-hint]');
 questions.forEach(el=>{el.setAttribute('tabindex','-1')});

 let cur=Math.max(0,qids.findIndex(qi=>!quizAnswers[qi]));
 if(allAnswered())cur=total-1;
 if(result&&!allAnswered())result.classList.add('cc-quiz-veiled');

 const paint=()=>{
  questions.forEach((el,i)=>{el.hidden=i!==cur;el.classList.toggle('cc-quiz-current',i===cur)});
  counter.textContent=`Question ${cur+1} of ${total}`;
  bar.style.width=`${Math.round(((cur+1)/total)*100)}%`;
  prevBtn.disabled=cur===0;
  const last=cur===total-1;
  const isAnswered=answered(cur);
  nextBtn.textContent=last?'See results':'Next question';
  nextBtn.disabled=last?!allAnswered():!isAnswered;
  hint.textContent=isAnswered
   ?(last?'All questions answered.':`Answered — ${total-cur-1} question${total-cur-1===1?'':'s'} to go.`)
   :'Select an answer to continue.';
 };
 prevBtn.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint();questions[cur].focus({preventScroll:ccReduced()})});
 nextBtn.addEventListener('click',()=>{
  if(cur<total-1){cur+=1;paint();questions[cur].focus({preventScroll:ccReduced()});return}
  result?.classList.remove('cc-quiz-veiled');
  result?.scrollIntoView({behavior:ccReduced()?'auto':'smooth',block:'nearest'});
 });
 container.addEventListener('click',()=>{window.setTimeout(paint,0)});
 container.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')window.setTimeout(paint,0)});
 paint();

 /* The shared engine writes the score panel into #l2QuizResult. Add a retry that is always
    available (the engine only offers one on a fail) plus a route back to the course hub. */
 if(!result)return;
 const enhance=()=>{
  if(!document.body.contains(result)){observer.disconnect();return}
  if(!result.innerHTML.trim()||result.querySelector('[data-cc-retry]'))return;
  const actions=result.querySelector('.triage-module-result-actions')||[...result.querySelectorAll('div')].find(d=>d.querySelector('button'));
  if(!actions)return;
  const existingRetake=actions.querySelector('#l2RetakeQuiz');
  if(existingRetake){
   existingRetake.setAttribute('data-cc-retry','');
   existingRetake.textContent='Retake assessment';
  }else{
   const retry=document.createElement('button');
   retry.type='button';
   retry.className='secondary';
   retry.setAttribute('data-cc-retry','');
   retry.textContent='Retake assessment';
   retry.addEventListener('click',()=>{quizAnswers={};resetModuleModalState();renderModuleModal({focusHeading:true})});
   actions.insertBefore(retry,actions.firstChild);
  }
  if(!actions.querySelector('[data-cc-course]')){
   const back=document.createElement('button');
   back.type='button';
   back.className='secondary';
   back.setAttribute('data-cc-course','');
   back.textContent='Back to '+(currentCourse.label||'course');
   back.addEventListener('click',()=>{
    const course={slug:currentCourse.slug,label:currentCourse.label};
    closeActiveModuleToLesson({tab:'curriculum'});
    void openCourseHub(course.slug,course.label);
   });
   actions.appendChild(back);
  }
 };
 const observer=new MutationObserver(()=>enhance());
 observer.observe(result,{childList:true,subtree:true});
 enhance();
}

/* ---- Clinical Diagnostics — Imaging Support interactions ---- */
function imsReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function imsFocus(el){if(el)el.focus({preventScroll:imsReduced()})}
function imsFeedback(host,tone,lead,body){
 host.hidden=false;
 host.className='ims-feedback is-'+tone;
 host.innerHTML='';
 const p=document.createElement('p');
 const strong=document.createElement('strong');
 strong.textContent=lead;
 p.appendChild(strong);
 p.appendChild(document.createTextNode(' '+body));
 host.appendChild(p);
}
function wireImagingWidgets(root){
 if(!root)return;
 wireImagingImageFallbacks(root);
 wireImagingQuizzes(root);
 wireImagingRoomSweep(root);
 wireImagingSort(root);
 wireImagingTimeouts(root);
}
/* Images: if an open-license asset fails to load, keep the caption and offer the source page. */
function wireImagingImageFallbacks(root){
 root.querySelectorAll('img[data-ims-img]').forEach(img=>{
  if(img.dataset.imsImgReady==='1')return;
  img.dataset.imsImgReady='1';
  const swap=()=>{
   if(img.dataset.imsSwapped==='1')return;
   img.dataset.imsSwapped='1';
   const note=document.createElement('p');
   note.className='ims-img-fallback';
   note.textContent='Image unavailable offline. '+(img.dataset.imsFallback||'');
   if(img.dataset.imsFallbackUrl){
    const a=document.createElement('a');
    a.href=img.dataset.imsFallbackUrl;a.target='_blank';a.rel='noopener';
    a.textContent='View the original image and its license';
    note.appendChild(document.createTextNode(' '));
    note.appendChild(a);
   }
   img.replaceWith(note);
  };
  img.addEventListener('error',swap);
  if(img.complete&&img.naturalWidth===0)swap();
 });
}
/* Paged single-choice practice: one decision at a time, immediate feedback, restart. */
function wireImagingQuizzes(root){
 root.querySelectorAll('[data-ims-quiz]').forEach(block=>{
  if(block.dataset.imsQuizReady==='1')return;
  block.dataset.imsQuizReady='1';
  const items=[...block.querySelectorAll('[data-ims-q]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-ims-counter]');
  const bar=block.querySelector('[data-ims-bar]');
  const prevBtn=block.querySelector('[data-ims-prev]');
  const nextBtn=block.querySelector('[data-ims-next]');
  const summary=block.querySelector('[data-ims-summary]');
  const summaryText=block.querySelector('[data-ims-summary-text]');
  const restart=block.querySelector('[data-ims-restart]');
  const answered=new Array(total).fill(null);
  let cur=0;
  const paint=(focusStem)=>{
   items.forEach((li,i)=>{li.hidden=i!==cur});
   if(counter)counter.textContent='Item '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round(((cur+1)/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=cur===0;
   if(nextBtn){
    const done=answered.every(a=>a!==null);
    nextBtn.textContent=cur===total-1?'See summary':'Next';
    nextBtn.disabled=cur===total-1?!done:answered[cur]===null;
   }
   if(focusStem){const stem=items[cur].querySelector('.ims-q-stem');if(stem){stem.setAttribute('tabindex','-1');imsFocus(stem)}}
  };
  items.forEach((li,i)=>{
   const fb=li.querySelector('[data-ims-fb]');
   li.querySelectorAll('[data-ims-opt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(answered[i]!==null)return;
     const correct=btn.dataset.correct==='1';
     answered[i]=correct;
     li.querySelectorAll('[data-ims-opt]').forEach(b=>{
      b.disabled=true;
      if(b.dataset.correct==='1')b.classList.add('is-correct');
      else if(b===btn)b.classList.add('is-wrong');
     });
     btn.classList.add('is-chosen');
     imsFeedback(fb,correct?'good':'bad',correct?'Correct.':'Not quite.',btn.dataset.explain||'');
     paint(false);
    });
   });
  });
  prevBtn?.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  nextBtn?.addEventListener('click',()=>{
   if(cur<total-1){cur+=1;paint(true);return}
   const score=answered.filter(Boolean).length;
   if(summary){
    summary.hidden=false;
    if(summaryText)summaryText.textContent='You answered '+score+' of '+total+' correctly on the first attempt. This activity is practice — it is not scored toward your progress.';
    summary.setAttribute('tabindex','-1');
    imsFocus(summary);
   }
  });
  restart?.addEventListener('click',()=>{
   answered.fill(null);
   items.forEach(li=>{
    li.querySelectorAll('[data-ims-opt]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong','is-chosen')});
    const fb=li.querySelector('[data-ims-fb]');
    if(fb){fb.hidden=true;fb.innerHTML='';fb.className='ims-feedback'}
   });
   if(summary)summary.hidden=true;
   cur=0;paint(true);
  });
  paint(false);
 });
}
/* ALARA room sweep: keyboard-reachable hotspots, results written out in words. */
function wireImagingRoomSweep(root){
 root.querySelectorAll('[data-ims-room]').forEach(block=>{
  if(block.dataset.imsRoomReady==='1')return;
  block.dataset.imsRoomReady='1';
  const spots=[...block.querySelectorAll('[data-ims-hotspot]')];
  const hazards=spots.filter(s=>s.dataset.hazard==='1');
  const counter=block.querySelector('[data-ims-room-counter]');
  const bar=block.querySelector('[data-ims-room-bar]');
  const log=block.querySelector('[data-ims-room-log]');
  const done=block.querySelector('[data-ims-room-done]');
  const doneText=block.querySelector('[data-ims-room-done-text]');
  const reset=block.querySelector('[data-ims-room-reset]');
  const paint=()=>{
   const found=hazards.filter(s=>s.dataset.checked==='1').length;
   if(counter)counter.textContent=found+' of '+hazards.length+' hazards found';
   if(bar)bar.style.width=Math.round((found/hazards.length)*100)+'%';
   if(found===hazards.length&&done){
    done.hidden=false;
    if(doneText)doneText.textContent='All '+hazards.length+' hazards found. Before any exposure: everyone who does not need to be at the table is behind the barrier, nobody has a body part in the primary beam, shielding is worn, the door is controlled, and monitoring badges are on the people, not the shelf.';
   }
  };
  spots.forEach(spot=>{
   spot.addEventListener('click',()=>{
    if(spot.dataset.checked==='1')return;
    spot.dataset.checked='1';
    const hazard=spot.dataset.hazard==='1';
    spot.classList.add(hazard?'is-hazard':'is-safe');
    const status=spot.querySelector('[data-ims-hotspot-status]');
    if(status)status.textContent=hazard?'⚠ Hazard':'✓ Safe practice';
    const label=spot.querySelector('.ims-hotspot-label')?.textContent||'';
    spot.setAttribute('aria-label',label+'. '+(hazard?'Hazard.':'Safe practice.')+' '+(spot.dataset.explain||''));
    if(log){
     const li=document.createElement('li');
     li.className='ims-room-log-item '+(hazard?'is-hazard':'is-safe');
     const tag=document.createElement('strong');
     tag.textContent=(hazard?'⚠ Hazard — ':'✓ Safe practice — ')+label+'.';
     li.appendChild(tag);
     li.appendChild(document.createTextNode(' '+(spot.dataset.explain||'')));
     log.appendChild(li);
    }
    paint();
   });
  });
  reset?.addEventListener('click',()=>{
   spots.forEach(spot=>{
    spot.dataset.checked='0';
    spot.classList.remove('is-hazard','is-safe');
    const status=spot.querySelector('[data-ims-hotspot-status]');
    if(status)status.textContent='';
    const label=spot.querySelector('.ims-hotspot-label')?.textContent||'';
    spot.setAttribute('aria-label',label+'. Select to check this spot.');
   });
   if(log)log.innerHTML='';
   if(done)done.hidden=true;
   paint();
   imsFocus(spots[0]);
  });
  paint();
 });
}
/* Ultrasound prep sort: select an item, then choose a lane. Buttons only — no drag required. */
function wireImagingSort(root){
 root.querySelectorAll('[data-ims-sort]').forEach(block=>{
  if(block.dataset.imsSortReady==='1')return;
  block.dataset.imsSortReady='1';
  const bank=block.querySelector('[data-ims-sort-bank]');
  const items=[...block.querySelectorAll('[data-ims-item]')];
  const total=items.length;
  const placeBtns=[...block.querySelectorAll('[data-ims-place]')];
  const checkBtn=block.querySelector('[data-ims-sort-check]');
  const resetBtn=block.querySelector('[data-ims-sort-reset]');
  const counter=block.querySelector('[data-ims-sort-counter]');
  const feedback=block.querySelector('[data-ims-sort-feedback]');
  let selected=null;
  const placedCount=()=>items.filter(i=>i.dataset.placed).length;
  const paint=()=>{
   const placed=placedCount();
   if(counter)counter.textContent=placed+' of '+total+' tasks placed';
   placeBtns.forEach(b=>{b.disabled=!selected});
   if(checkBtn)checkBtn.disabled=placed!==total;
  };
  const select=item=>{
   if(selected===item){selected=null}
   else{selected=item}
   items.forEach(i=>i.setAttribute('aria-pressed',i===selected?'true':'false'));
   items.forEach(i=>i.classList.toggle('is-selected',i===selected));
   paint();
  };
  items.forEach(item=>item.addEventListener('click',()=>select(item)));
  placeBtns.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(!selected)return;
    const key=btn.dataset.imsPlace;
    const list=block.querySelector('[data-ims-bucket="'+key+'"] [data-ims-bucket-list]');
    if(!list)return;
    const li=selected.closest('li')||selected;
    selected.dataset.placed=key;
    selected.classList.remove('is-correct','is-wrong');
    list.appendChild(li);
    const moved=selected;
    select(selected);
    imsFocus(moved);
    if(feedback){feedback.hidden=true;feedback.innerHTML='';feedback.className='ims-feedback'}
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let right=0;
   const misses=[];
   items.forEach(item=>{
    const ok=item.dataset.placed===item.dataset.bucket;
    item.classList.toggle('is-correct',ok);
    item.classList.toggle('is-wrong',!ok);
    const tag=item.querySelector('.ims-sort-result')||document.createElement('span');
    tag.className='ims-sort-result';
    tag.textContent=ok?' ✓ Correct lane':' ✗ Wrong lane';
    item.appendChild(tag);
    if(ok)right+=1;else misses.push(item);
   });
   if(feedback){
    feedback.hidden=false;
    feedback.className='ims-feedback '+(right===total?'is-good':'is-bad');
    const head=document.createElement('p');
    const strong=document.createElement('strong');
    strong.textContent=right+' of '+total+' tasks are in the right lane.';
    head.appendChild(strong);
    feedback.innerHTML='';
    feedback.appendChild(head);
    const list=document.createElement('ul');
    list.className='sc-list';
    items.forEach(item=>{
     const li=document.createElement('li');
     const label=document.createElement('strong');
     label.textContent=item.childNodes[0].textContent.trim()+' — ';
     li.appendChild(label);
     li.appendChild(document.createTextNode(item.dataset.explain||''));
     list.appendChild(li);
    });
    feedback.appendChild(list);
    if(misses.length){
     const again=document.createElement('p');
     again.className='ims-summary-note';
     again.textContent='Move any task marked “Wrong lane” and check again.';
     feedback.appendChild(again);
    }
    feedback.setAttribute('tabindex','-1');
    imsFocus(feedback);
   }
  });
  resetBtn?.addEventListener('click',()=>{
   items.forEach(item=>{
    delete item.dataset.placed;
    item.classList.remove('is-correct','is-wrong','is-selected');
    item.setAttribute('aria-pressed','false');
    item.querySelector('.ims-sort-result')?.remove();
    bank.appendChild(item.closest('li')||item);
   });
   selected=null;
   if(feedback){feedback.hidden=true;feedback.innerHTML='';feedback.className='ims-feedback'}
   paint();
   imsFocus(items[0]);
  });
  paint();
 });
}
/* Advanced imaging time-out: required checks plus out-of-scope traps. */
function wireImagingTimeouts(root){
 root.querySelectorAll('[data-ims-timeout]').forEach(block=>{
  if(block.dataset.imsTimeoutReady==='1')return;
  block.dataset.imsTimeoutReady='1';
  const boxes=[...block.querySelectorAll('[data-ims-timeout-item]')];
  const required=boxes.filter(b=>b.dataset.required==='1');
  const counter=block.querySelector('[data-ims-timeout-counter]');
  const checkBtn=block.querySelector('[data-ims-timeout-check]');
  const resetBtn=block.querySelector('[data-ims-timeout-reset]');
  const feedback=block.querySelector('[data-ims-timeout-feedback]');
  const paint=()=>{
   const ticked=boxes.filter(b=>b.checked).length;
   if(counter)counter.textContent=ticked+' of '+required.length+' required checks ticked';
  };
  boxes.forEach(b=>b.addEventListener('change',()=>{
   b.closest('.ims-check')?.classList.remove('is-correct','is-wrong');
   paint();
  }));
  checkBtn?.addEventListener('click',()=>{
   const missed=[],wrong=[];
   boxes.forEach(b=>{
    const row=b.closest('.ims-check');
    const need=b.dataset.required==='1';
    const ok=b.checked===need;
    row?.classList.toggle('is-correct',ok);
    row?.classList.toggle('is-wrong',!ok);
    if(!ok&&need)missed.push(b);
    if(!ok&&!need)wrong.push(b);
   });
   if(!feedback)return;
   feedback.hidden=false;
   feedback.innerHTML='';
   const pass=!missed.length&&!wrong.length;
   feedback.className='ims-feedback '+(pass?'is-good':'is-bad');
   const head=document.createElement('p');
   const strong=document.createElement('strong');
   strong.textContent=pass?'Time-out complete.':'Not yet — review the flagged lines.';
   head.appendChild(strong);
   head.appendChild(document.createTextNode(pass
    ?' Every required check is ticked and nothing outside your scope was claimed.'
    :' '+missed.length+' required check'+(missed.length===1?'':'s')+' missing and '+wrong.length+' item'+(wrong.length===1?'':'s')+' ticked that are outside support scope.'));
   feedback.appendChild(head);
   const list=document.createElement('ul');
   list.className='sc-list';
   [...missed,...wrong].forEach(b=>{
    const li=document.createElement('li');
    const label=document.createElement('strong');
    label.textContent=(b.closest('label')?.querySelector('span')?.textContent||'')+' — ';
    li.appendChild(label);
    li.appendChild(document.createTextNode(b.dataset.explain||''));
    list.appendChild(li);
   });
   if(list.children.length)feedback.appendChild(list);
   feedback.setAttribute('tabindex','-1');
   imsFocus(feedback);
  });
  resetBtn?.addEventListener('click',()=>{
   boxes.forEach(b=>{b.checked=false;b.closest('.ims-check')?.classList.remove('is-correct','is-wrong')});
   if(feedback){feedback.hidden=true;feedback.innerHTML='';feedback.className='ims-feedback'}
   paint();
   imsFocus(boxes[0]);
  });
  paint();
 });
}

/* ---- Clinical Diagnostics — Case Presentation interactions ---- */
function cpReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function cpFocus(el){if(el)el.focus({preventScroll:cpReduced()})}
function cpFeedback(host,tone,lead,body){
 if(!host)return;
 host.hidden=false;
 host.className='cp-feedback is-'+tone;
 host.innerHTML='';
 const p=document.createElement('p');
 const strong=document.createElement('strong');
 strong.textContent=lead;
 p.appendChild(strong);
 p.appendChild(document.createTextNode(' '+body));
 host.appendChild(p);
}
function wireCasePresentationWidgets(root){
 if(!root)return;
 wireCasePresentationQuizzes(root);
 wireCasePresentationSorts(root);
 wireCasePresentationBuilders(root);
 wireCasePresentationSequences(root);
 wireCasePresentationLadders(root);
}
/* Paged single-choice practice: one decision at a time, immediate feedback, restart. */
function wireCasePresentationQuizzes(root){
 root.querySelectorAll('[data-cp-quiz]').forEach(block=>{
  if(block.dataset.cpQuizReady==='1')return;
  block.dataset.cpQuizReady='1';
  const items=[...block.querySelectorAll('[data-cp-q]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-cp-counter]');
  const bar=block.querySelector('[data-cp-bar]');
  const prevBtn=block.querySelector('[data-cp-prev]');
  const nextBtn=block.querySelector('[data-cp-next]');
  const summary=block.querySelector('[data-cp-summary]');
  const summaryText=block.querySelector('[data-cp-summary-text]');
  const restart=block.querySelector('[data-cp-restart]');
  const answered=new Array(total).fill(null);
  let cur=0;
  const paint=focusStem=>{
   items.forEach((li,i)=>{li.hidden=i!==cur});
   if(counter)counter.textContent='Item '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round(((cur+1)/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=cur===0;
   if(nextBtn){
    const done=answered.every(a=>a!==null);
    nextBtn.textContent=cur===total-1?'See summary':'Next';
    nextBtn.disabled=cur===total-1?!done:answered[cur]===null;
   }
   if(focusStem){const stem=items[cur].querySelector('.cp-q-stem');if(stem){stem.setAttribute('tabindex','-1');cpFocus(stem)}}
  };
  items.forEach((li,i)=>{
   const fb=li.querySelector('[data-cp-fb]');
   li.querySelectorAll('[data-cp-opt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(answered[i]!==null)return;
     const correct=btn.dataset.correct==='1';
     answered[i]=correct;
     li.querySelectorAll('[data-cp-opt]').forEach(b=>{
      b.disabled=true;
      if(b.dataset.correct==='1')b.classList.add('is-correct');
      else if(b===btn)b.classList.add('is-wrong');
     });
     btn.classList.add('is-chosen');
     cpFeedback(fb,correct?'good':'bad',correct?'Correct.':'Not quite.',btn.dataset.explain||'');
     paint(false);
    });
   });
  });
  prevBtn?.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  nextBtn?.addEventListener('click',()=>{
   if(cur<total-1){cur+=1;paint(true);return}
   const score=answered.filter(Boolean).length;
   if(summary){
    summary.hidden=false;
    if(summaryText)summaryText.textContent='You answered '+score+' of '+total+' correctly on the first attempt. This activity is practice — it is not scored toward your progress.';
    summary.setAttribute('tabindex','-1');
    cpFocus(summary);
   }
  });
  restart?.addEventListener('click',()=>{
   answered.fill(null);
   items.forEach(li=>{
    li.querySelectorAll('[data-cp-opt]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong','is-chosen')});
    const fb=li.querySelector('[data-cp-fb]');
    if(fb){fb.hidden=true;fb.innerHTML='';fb.className='cp-feedback'}
   });
   if(summary)summary.hidden=true;
   cur=0;paint(true);
  });
  paint(false);
 });
}
/* Relevance queue / statement classification: select an item, then choose a lane. Buttons only. */
function wireCasePresentationSorts(root){
 root.querySelectorAll('[data-cp-sort]').forEach(block=>{
  if(block.dataset.cpSortReady==='1')return;
  block.dataset.cpSortReady='1';
  const bank=block.querySelector('[data-cp-sort-bank]');
  const items=[...block.querySelectorAll('[data-cp-item]')];
  const total=items.length;
  if(!total)return;
  const placeBtns=[...block.querySelectorAll('[data-cp-place]')];
  const checkBtn=block.querySelector('[data-cp-sort-check]');
  const resetBtn=block.querySelector('[data-cp-sort-reset]');
  const counter=block.querySelector('[data-cp-sort-counter]');
  const feedback=block.querySelector('[data-cp-sort-feedback]');
  let selected=null;
  const placedCount=()=>items.filter(i=>i.dataset.placed).length;
  const paint=()=>{
   const placed=placedCount();
   if(counter)counter.textContent=placed+' of '+total+' placed';
   placeBtns.forEach(b=>{b.disabled=!selected});
   if(checkBtn)checkBtn.disabled=placed!==total;
  };
  const select=item=>{
   selected=selected===item?null:item;
   items.forEach(i=>{
    i.setAttribute('aria-pressed',i===selected?'true':'false');
    i.classList.toggle('is-selected',i===selected);
   });
   paint();
  };
  items.forEach(item=>item.addEventListener('click',()=>select(item)));
  placeBtns.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(!selected)return;
    const key=btn.dataset.cpPlace;
    const list=block.querySelector('[data-cp-bucket="'+key+'"] [data-cp-bucket-list]');
    if(!list)return;
    const li=selected.closest('li')||selected;
    selected.dataset.placed=key;
    selected.classList.remove('is-correct','is-wrong');
    selected.querySelector('.cp-sort-result')?.remove();
    list.appendChild(li);
    const moved=selected;
    select(selected);
    cpFocus(moved);
    if(feedback){feedback.hidden=true;feedback.innerHTML='';feedback.className='cp-feedback'}
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let right=0;
   const misses=[];
   items.forEach(item=>{
    const ok=item.dataset.placed===item.dataset.bucket;
    item.classList.toggle('is-correct',ok);
    item.classList.toggle('is-wrong',!ok);
    const tag=item.querySelector('.cp-sort-result')||document.createElement('span');
    tag.className='cp-sort-result';
    tag.textContent=ok?' ✓ Correct lane':' ✗ Wrong lane';
    item.appendChild(tag);
    if(ok)right+=1;else misses.push(item);
   });
   if(!feedback)return;
   feedback.hidden=false;
   feedback.className='cp-feedback '+(right===total?'is-good':'is-bad');
   feedback.innerHTML='';
   const head=document.createElement('p');
   const strong=document.createElement('strong');
   strong.textContent=right+' of '+total+' are in the right lane.';
   head.appendChild(strong);
   feedback.appendChild(head);
   const list=document.createElement('ul');
   list.className='sc-list';
   items.forEach(item=>{
    const li=document.createElement('li');
    const label=document.createElement('strong');
    label.textContent=(item.dataset.short||item.childNodes[0].textContent.trim())+' — ';
    li.appendChild(label);
    li.appendChild(document.createTextNode(item.dataset.explain||''));
    list.appendChild(li);
   });
   feedback.appendChild(list);
   if(misses.length){
    const again=document.createElement('p');
    again.className='cp-summary-note';
    again.textContent='Move anything marked “Wrong lane” and check again.';
    feedback.appendChild(again);
   }
   feedback.setAttribute('tabindex','-1');
   cpFocus(feedback);
  });
  resetBtn?.addEventListener('click',()=>{
   items.forEach(item=>{
    delete item.dataset.placed;
    item.classList.remove('is-correct','is-wrong','is-selected');
    item.setAttribute('aria-pressed','false');
    item.querySelector('.cp-sort-result')?.remove();
    if(bank)bank.appendChild(item.closest('li')||item);
   });
   selected=null;
   if(feedback){feedback.hidden=true;feedback.innerHTML='';feedback.className='cp-feedback'}
   paint();
   cpFocus(items[0]);
  });
  paint();
 });
}
/* Presentation builder: one slot at a time, pick the line that belongs, transcript assembles live.
   Optional practice timer is opt-in, pausable, and never blocks progress. */
function wireCasePresentationBuilders(root){
 root.querySelectorAll('[data-cp-builder]').forEach(block=>{
  if(block.dataset.cpBuilderReady==='1')return;
  block.dataset.cpBuilderReady='1';
  const slots=[...block.querySelectorAll('[data-cp-slot]')];
  const total=slots.length;
  if(!total)return;
  const counter=block.querySelector('[data-cp-builder-counter]');
  const bar=block.querySelector('[data-cp-builder-bar]');
  const script=block.querySelector('[data-cp-script]');
  const scriptEmpty=block.querySelector('[data-cp-script-empty]');
  const done=block.querySelector('[data-cp-builder-done]');
  const doneText=block.querySelector('[data-cp-builder-done-text]');
  const resetBtn=block.querySelector('[data-cp-builder-reset]');
  const modelBtn=block.querySelector('[data-cp-model-toggle]');
  const model=block.querySelector('[data-cp-model]');
  const chosen=new Array(total).fill(null);
  let cur=0;
  const renderScript=()=>{
   if(!script)return;
   script.innerHTML='';
   let any=false;
   slots.forEach((slot,i)=>{
    if(chosen[i]===null)return;
    any=true;
    const row=document.createElement('li');
    row.className='cp-script-line';
    const tag=document.createElement('span');
    tag.className='cp-script-tag';
    tag.textContent=slot.dataset.label||('Part '+(i+1));
    const text=document.createElement('span');
    text.className='cp-script-text';
    text.textContent=chosen[i];
    row.appendChild(tag);
    row.appendChild(text);
    script.appendChild(row);
   });
   if(scriptEmpty)scriptEmpty.hidden=any;
  };
  const paint=focusSlot=>{
   slots.forEach((slot,i)=>{slot.hidden=i!==cur});
   const filled=chosen.filter(c=>c!==null).length;
   if(counter)counter.textContent='Part '+(cur+1)+' of '+total+' • '+filled+' chosen';
   if(bar)bar.style.width=Math.round((filled/total)*100)+'%';
   if(done){
    const complete=filled===total;
    done.hidden=!complete;
    if(complete&&doneText)doneText.textContent=block.dataset.cpDoneText||'Your presentation is assembled. Read it out loud once — that is the real test of whether it is short enough.';
   }
   if(focusSlot){
    const heading=slots[cur].querySelector('.cp-slot-title');
    if(heading){heading.setAttribute('tabindex','-1');cpFocus(heading)}
   }
  };
  slots.forEach((slot,i)=>{
   const fb=slot.querySelector('[data-cp-slot-fb]');
   slot.querySelectorAll('[data-cp-choice]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     const correct=btn.dataset.correct==='1';
     slot.querySelectorAll('[data-cp-choice]').forEach(b=>b.classList.remove('is-correct','is-wrong','is-chosen'));
     btn.classList.add('is-chosen',correct?'is-correct':'is-wrong');
     cpFeedback(fb,correct?'good':'bad',correct?'Good choice.':'Try another line.',btn.dataset.explain||'');
     if(correct){
      chosen[i]=btn.dataset.line||btn.textContent.trim();
      renderScript();
      paint(false);
      if(i<total-1){
       window.setTimeout(()=>{cur=i+1;paint(true)},cpReduced()?0:250);
      }
     }else{
      chosen[i]=null;
      renderScript();
      paint(false);
     }
    });
   });
  });
  block.querySelectorAll('[data-cp-slot-back]').forEach(btn=>{
   btn.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  });
  modelBtn?.addEventListener('click',()=>{
   if(!model)return;
   const show=model.hidden;
   model.hidden=!show;
   modelBtn.setAttribute('aria-expanded',show?'true':'false');
   modelBtn.textContent=show?'Hide the model presentation':'Show the model presentation';
   if(show){model.setAttribute('tabindex','-1');cpFocus(model)}
  });
  resetBtn?.addEventListener('click',()=>{
   chosen.fill(null);
   slots.forEach(slot=>{
    slot.querySelectorAll('[data-cp-choice]').forEach(b=>b.classList.remove('is-correct','is-wrong','is-chosen'));
    const fb=slot.querySelector('[data-cp-slot-fb]');
    if(fb){fb.hidden=true;fb.innerHTML='';fb.className='cp-feedback'}
   });
   renderScript();
   cur=0;
   paint(true);
  });
  wireCasePresentationTimer(block);
  renderScript();
  paint(false);
 });
}
/* Optional 60-second delivery timer. Opt-in, stoppable, announced in text; nothing depends on it. */
function wireCasePresentationTimer(block){
 const timer=block.querySelector('[data-cp-timer]');
 if(!timer||timer.dataset.cpTimerReady==='1')return;
 timer.dataset.cpTimerReady='1';
 const startBtn=timer.querySelector('[data-cp-timer-start]');
 const stopBtn=timer.querySelector('[data-cp-timer-stop]');
 const display=timer.querySelector('[data-cp-timer-display]');
 const seconds=Number(timer.dataset.cpSeconds)||60;
 let left=seconds,handle=null;
 const show=msg=>{if(display)display.textContent=msg};
 const stop=(msg)=>{
  if(handle){window.clearInterval(handle);handle=null}
  if(stopBtn)stopBtn.disabled=true;
  if(startBtn){startBtn.disabled=false;startBtn.textContent='Start the 60-second timer'}
  left=seconds;
  show(msg||'Timer stopped. Practice untimed for as long as you like.');
 };
 show('Timer not started. This is optional — the module continues with or without it.');
 startBtn?.addEventListener('click',()=>{
  if(handle)return;
  left=seconds;
  startBtn.disabled=true;
  if(stopBtn)stopBtn.disabled=false;
  show(left+' seconds remaining.');
  handle=window.setInterval(()=>{
   left-=1;
   if(left<=0){stop('Time is up. If you were still going, trim the history and the normal findings — then try again, untimed if you prefer.');return}
   show(left+' seconds remaining.');
  },1000);
 });
 stopBtn?.addEventListener('click',()=>stop());
 if(stopBtn)stopBtn.disabled=true;
}
/* Ordered step sequence (closed-loop communication): choose steps in the correct order. */
function wireCasePresentationSequences(root){
 root.querySelectorAll('[data-cp-sequence]').forEach(block=>{
  if(block.dataset.cpSeqReady==='1')return;
  block.dataset.cpSeqReady='1';
  const options=[...block.querySelectorAll('[data-cp-step]')];
  const total=options.length;
  if(!total)return;
  const list=block.querySelector('[data-cp-seq-list]');
  const counter=block.querySelector('[data-cp-seq-counter]');
  const feedback=block.querySelector('[data-cp-seq-feedback]');
  const resetBtn=block.querySelector('[data-cp-seq-reset]');
  const done=block.querySelector('[data-cp-seq-done]');
  let step=0;
  const paint=()=>{
   if(counter)counter.textContent=step+' of '+total+' steps placed';
   if(done)done.hidden=step<total;
  };
  options.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(btn.disabled)return;
    const order=Number(btn.dataset.cpStep);
    if(order===step+1){
     step+=1;
     btn.disabled=true;
     btn.classList.add('is-placed');
     if(list){
      const li=document.createElement('li');
      li.className='cp-seq-placed';
      const num=document.createElement('span');
      num.className='cp-seq-num';
      num.textContent=String(step);
      const text=document.createElement('span');
      text.textContent=btn.dataset.short||btn.textContent.trim();
      li.appendChild(num);
      li.appendChild(text);
      list.appendChild(li);
     }
     cpFeedback(feedback,'good','Step '+step+' placed.',btn.dataset.explain||'');
    }else{
     cpFeedback(feedback,'bad','Not that step yet.',btn.dataset.wrong||'Closed-loop communication only works in order.');
    }
    paint();
   });
  });
  resetBtn?.addEventListener('click',()=>{
   step=0;
   options.forEach(b=>{b.disabled=false;b.classList.remove('is-placed')});
   if(list)list.innerHTML='';
   if(feedback){feedback.hidden=true;feedback.innerHTML='';feedback.className='cp-feedback'}
   paint();
   cpFocus(options[0]);
  });
  paint();
 });
}
/* PACE escalation ladder: one rung at a time, pick the phrasing that matches the rung. */
function wireCasePresentationLadders(root){
 root.querySelectorAll('[data-cp-ladder]').forEach(block=>{
  if(block.dataset.cpLadderReady==='1')return;
  block.dataset.cpLadderReady='1';
  const rungs=[...block.querySelectorAll('[data-cp-rung]')];
  const total=rungs.length;
  if(!total)return;
  const counter=block.querySelector('[data-cp-ladder-counter]');
  const bar=block.querySelector('[data-cp-ladder-bar]');
  const status=block.querySelector('[data-cp-ladder-status]');
  const done=block.querySelector('[data-cp-ladder-done]');
  const resetBtn=block.querySelector('[data-cp-ladder-reset]');
  const cleared=new Array(total).fill(false);
  let cur=0;
  const paint=focusRung=>{
   rungs.forEach((r,i)=>{
    r.hidden=i!==cur;
    r.classList.toggle('is-cleared',cleared[i]);
   });
   const count=cleared.filter(Boolean).length;
   if(counter)counter.textContent='Rung '+(cur+1)+' of '+total+' • '+count+' cleared';
   if(bar)bar.style.width=Math.round((count/total)*100)+'%';
   if(status)status.textContent=rungs[cur].dataset.cpStatus||'';
   if(done)done.hidden=count<total;
   if(focusRung){
    const heading=rungs[cur].querySelector('.cp-rung-title');
    if(heading){heading.setAttribute('tabindex','-1');cpFocus(heading)}
   }
  };
  rungs.forEach((rung,i)=>{
   const fb=rung.querySelector('[data-cp-rung-fb]');
   rung.querySelectorAll('[data-cp-rung-opt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     const correct=btn.dataset.correct==='1';
     rung.querySelectorAll('[data-cp-rung-opt]').forEach(b=>b.classList.remove('is-correct','is-wrong','is-chosen'));
     btn.classList.add('is-chosen',correct?'is-correct':'is-wrong');
     cpFeedback(fb,correct?'good':'bad',correct?'That is the right level.':'That does not match this rung.',btn.dataset.explain||'');
     cleared[i]=correct;
     if(correct&&i<total-1)window.setTimeout(()=>{cur=i+1;paint(true)},cpReduced()?0:280);
     else paint(false);
    });
   });
  });
  block.querySelectorAll('[data-cp-rung-back]').forEach(btn=>{
   btn.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  });
  resetBtn?.addEventListener('click',()=>{
   cleared.fill(false);
   rungs.forEach(rung=>{
    rung.querySelectorAll('[data-cp-rung-opt]').forEach(b=>b.classList.remove('is-correct','is-wrong','is-chosen'));
    const fb=rung.querySelector('[data-cp-rung-fb]');
    if(fb){fb.hidden=true;fb.innerHTML='';fb.className='cp-feedback'}
   });
   cur=0;
   paint(true);
  });
  paint(false);
 });
}

/* ---- Clinical Skills & Treatment Delivery — Medication Safety interactions ---- */
function msReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function msFocus(el){if(el)el.focus({preventScroll:msReduced()})}
function msSay(host,tone,lead,body){
 if(!host)return;
 host.hidden=false;
 host.className='ms-feedback is-'+tone;
 host.innerHTML='';
 const p=document.createElement('p');
 const strong=document.createElement('strong');
 strong.textContent=lead;
 p.appendChild(strong);
 if(body)p.appendChild(document.createTextNode(' '+body));
 host.appendChild(p);
}
function msClear(host){if(!host)return;host.hidden=true;host.innerHTML='';host.className='ms-feedback'}
function msLine(host,text){
 if(!host)return;
 const li=document.createElement('li');
 li.textContent=text;
 host.appendChild(li);
}
function wireMedicationSafetyWidgets(root){
 if(!root)return;
 wireMsExplorers(root);
 wireMsReveals(root);
 wireMsQuizzes(root);
 wireMsSorts(root);
 wireMsAudits(root);
 wireMsSequences(root);
 wireMsBuilders(root);
 wireMsBranches(root);
 wireMsRecaps(root);
 wireMsChecklists(root);
 wireMsPrint(root);
 wireMsRemediation(root);
}
/* SAFE PAWS step explorer — button tablist, arrow-key roving focus, viewed-step counter. */
function wireMsExplorers(root){
 root.querySelectorAll('[data-ms-explorer]').forEach(block=>{
  if(block.dataset.msExplorerReady==='1')return;
  block.dataset.msExplorerReady='1';
  const tabs=[...block.querySelectorAll('[data-ms-step]')];
  const panels=[...block.querySelectorAll('[data-ms-step-panel]')];
  const counter=block.querySelector('[data-ms-explorer-counter]');
  const resetBtn=block.querySelector('[data-ms-explorer-reset]');
  const total=tabs.length;
  if(!total)return;
  const viewed=new Set();
  let cur=-1;
  const paint=()=>{
   tabs.forEach((t,i)=>{
    const on=i===cur;
    t.setAttribute('aria-selected',on?'true':'false');
    t.setAttribute('tabindex',on||(cur===-1&&i===0)?'0':'-1');
    t.classList.toggle('is-open',on);
    t.classList.toggle('is-viewed',viewed.has(i));
   });
   panels.forEach((p,i)=>{p.hidden=i!==cur});
   if(counter)counter.textContent=cur===-1
    ?'Select a letter to open that step. '+viewed.size+' of '+total+' steps viewed.'
    :'Step '+(cur+1)+' of '+total+' open. '+viewed.size+' of '+total+' steps viewed.';
  };
  const open=(i,focusPanel)=>{
   cur=i;viewed.add(i);paint();
   if(focusPanel&&panels[i]){panels[i].setAttribute('tabindex','-1');msFocus(panels[i])}
  };
  tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>{cur===i?(cur=-1,paint()):open(i,true)});
   tab.addEventListener('keydown',e=>{
    let next=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%total;
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i-1+total)%total;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=total-1;
    if(next===null)return;
    e.preventDefault();
    open(next,false);
    msFocus(tabs[next]);
   });
  });
  resetBtn?.addEventListener('click',()=>{viewed.clear();cur=-1;paint();msFocus(tabs[0])});
  paint();
 });
}
/* Click-to-reveal safety cards. */
function wireMsReveals(root){
 root.querySelectorAll('[data-ms-reveal]').forEach(block=>{
  if(block.dataset.msRevealReady==='1')return;
  block.dataset.msRevealReady='1';
  const btns=[...block.querySelectorAll('[data-ms-reveal-btn]')];
  const counter=block.querySelector('[data-ms-reveal-counter]');
  const resetBtn=block.querySelector('[data-ms-reveal-reset]');
  const total=btns.length;
  if(!total)return;
  const paint=()=>{
   const shown=btns.filter(b=>b.getAttribute('aria-expanded')==='true').length;
   if(counter)counter.textContent=shown+' of '+total+' safety rules revealed';
  };
  btns.forEach(btn=>{
   const body=document.getElementById(btn.getAttribute('aria-controls'));
   const label=btn.dataset.msRevealLabel||'Reveal the safety rule';
   btn.addEventListener('click',()=>{
    const open=btn.getAttribute('aria-expanded')==='true';
    btn.setAttribute('aria-expanded',open?'false':'true');
    btn.textContent=open?label:'Hide';
    if(body)body.hidden=open;
    btn.closest('.ms-reveal-card')?.classList.toggle('is-open',!open);
    paint();
   });
  });
  resetBtn?.addEventListener('click',()=>{
   btns.forEach(btn=>{
    const body=document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded','false');
    btn.textContent=btn.dataset.msRevealLabel||'Reveal the safety rule';
    if(body)body.hidden=true;
    btn.closest('.ms-reveal-card')?.classList.remove('is-open');
   });
   paint();
   msFocus(btns[0]);
  });
  paint();
 });
}
/* Paged single-choice decisions: one item at a time, immediate explanation, restart. */
function wireMsQuizzes(root){
 root.querySelectorAll('[data-ms-quiz]').forEach(block=>{
  if(block.dataset.msQuizReady==='1')return;
  block.dataset.msQuizReady='1';
  const items=[...block.querySelectorAll('[data-ms-q]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-ms-counter]');
  const bar=block.querySelector('[data-ms-bar]');
  const prevBtn=block.querySelector('[data-ms-prev]');
  const nextBtn=block.querySelector('[data-ms-next]');
  const summary=block.querySelector('[data-ms-summary]');
  const summaryText=block.querySelector('[data-ms-summary-text]');
  const restart=block.querySelector('[data-ms-restart]');
  const answered=new Array(total).fill(null);
  let cur=0;
  const paint=focusStem=>{
   items.forEach((li,i)=>{li.hidden=i!==cur});
   if(counter)counter.textContent='Decision '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round(((cur+1)/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=cur===0;
   if(nextBtn){
    const done=answered.every(a=>a!==null);
    nextBtn.textContent=cur===total-1?'See summary':'Next';
    nextBtn.disabled=cur===total-1?!done:answered[cur]===null;
   }
   if(focusStem){const stem=items[cur].querySelector('.ms-q-stem');if(stem){stem.setAttribute('tabindex','-1');msFocus(stem)}}
  };
  items.forEach((li,i)=>{
   const fb=li.querySelector('[data-ms-fb]');
   li.querySelectorAll('[data-ms-opt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(answered[i]!==null)return;
     const correct=btn.dataset.correct==='1';
     answered[i]=correct;
     li.querySelectorAll('[data-ms-opt]').forEach(b=>{
      b.disabled=true;
      if(b.dataset.correct==='1')b.classList.add('is-correct');
      else if(b===btn)b.classList.add('is-wrong');
     });
     btn.classList.add('is-chosen');
     msSay(fb,correct?'good':'bad',correct?'✓ Correct.':'✕ Not the safe choice.',btn.dataset.explain||'');
     paint(false);
    });
   });
  });
  prevBtn?.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  nextBtn?.addEventListener('click',()=>{
   if(cur<total-1){cur+=1;paint(true);return}
   const score=answered.filter(Boolean).length;
   if(summary){
    summary.hidden=false;
    if(summaryText)summaryText.textContent='You answered '+score+' of '+total+' correctly on the first attempt. This practice activity is not scored toward your progress — only the final assessment is.';
    summary.setAttribute('tabindex','-1');
    msFocus(summary);
   }
  });
  restart?.addEventListener('click',()=>{
   answered.fill(null);
   items.forEach(li=>{
    li.querySelectorAll('[data-ms-opt]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong','is-chosen')});
    msClear(li.querySelector('[data-ms-fb]'));
   });
   if(summary)summary.hidden=true;
   cur=0;paint(true);
  });
  paint(false);
 });
}
/* Risk sort: select an item, then choose a lane. Buttons only — no drag-and-drop. */
function wireMsSorts(root){
 root.querySelectorAll('[data-ms-sort]').forEach(block=>{
  if(block.dataset.msSortReady==='1')return;
  block.dataset.msSortReady='1';
  const bank=block.querySelector('[data-ms-sort-bank]');
  const items=[...block.querySelectorAll('[data-ms-item]')];
  const total=items.length;
  if(!total)return;
  const placeBtns=[...block.querySelectorAll('[data-ms-place]')];
  const checkBtn=block.querySelector('[data-ms-sort-check]');
  const resetBtn=block.querySelector('[data-ms-sort-reset]');
  const counter=block.querySelector('[data-ms-sort-counter]');
  const feedback=block.querySelector('[data-ms-sort-feedback]');
  let selected=null;
  const placedCount=()=>items.filter(i=>i.dataset.placed).length;
  const paint=()=>{
   const placed=placedCount();
   if(counter)counter.textContent=placed+' of '+total+' sorted';
   placeBtns.forEach(b=>{b.disabled=!selected});
   if(checkBtn)checkBtn.disabled=placed!==total;
  };
  const select=item=>{
   selected=selected===item?null:item;
   items.forEach(i=>{
    i.setAttribute('aria-pressed',i===selected?'true':'false');
    i.classList.toggle('is-selected',i===selected);
   });
   paint();
  };
  items.forEach(item=>item.addEventListener('click',()=>select(item)));
  placeBtns.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(!selected)return;
    const key=btn.dataset.msPlace;
    const list=block.querySelector('[data-ms-bucket="'+key+'"] [data-ms-bucket-list]');
    if(!list)return;
    const li=selected.closest('li')||selected;
    selected.dataset.placed=key;
    selected.classList.remove('is-correct','is-wrong');
    selected.querySelector('.ms-sort-result')?.remove();
    list.appendChild(li);
    const moved=selected;
    select(selected);
    msFocus(moved);
    msClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let right=0;
   items.forEach(item=>{
    const ok=item.dataset.placed===item.dataset.bucket;
    item.classList.toggle('is-correct',ok);
    item.classList.toggle('is-wrong',!ok);
    const tag=item.querySelector('.ms-sort-result')||document.createElement('span');
    tag.className='ms-sort-result';
    tag.textContent=ok?' ✓ Correct lane':' ✕ Wrong lane';
    item.appendChild(tag);
    let why=item.querySelector('.ms-sort-why');
    if(!why){why=document.createElement('span');why.className='ms-sort-why';item.appendChild(why)}
    why.textContent=item.dataset.explain||'';
    if(ok)right+=1;
   });
   if(!feedback)return;
   msSay(feedback,right===total?'good':'bad',right+' of '+total+' are in the right lane.',right===total?'Every item is sorted correctly. Each card now shows why.':'Each card now shows the reason. Reset and try the ones you missed again.');
  });
  resetBtn?.addEventListener('click',()=>{
   items.forEach(item=>{
    delete item.dataset.placed;
    item.classList.remove('is-correct','is-wrong','is-selected');
    item.setAttribute('aria-pressed','false');
    item.querySelector('.ms-sort-result')?.remove();
    item.querySelector('.ms-sort-why')?.remove();
    if(bank)bank.appendChild(item.closest('li')||item);
   });
   selected=null;
   msClear(feedback);
   paint();
   msFocus(items[0]);
  });
  paint();
 });
}
/* Order / chart / controlled-log audit: flag the lines that do not match, then check. */
function wireMsAudits(root){
 root.querySelectorAll('[data-ms-audit]').forEach(block=>{
  if(block.dataset.msAuditReady==='1')return;
  block.dataset.msAuditReady='1';
  const rows=[...block.querySelectorAll('[data-ms-row]')];
  const total=rows.length;
  if(!total)return;
  const targets=rows.filter(r=>r.dataset.discrepancy==='1').length;
  const checkBtn=block.querySelector('[data-ms-audit-check]');
  const resetBtn=block.querySelector('[data-ms-audit-reset]');
  const counter=block.querySelector('[data-ms-audit-counter]');
  const feedback=block.querySelector('[data-ms-audit-feedback]');
  const paint=()=>{
   const flagged=rows.filter(r=>r.getAttribute('aria-pressed')==='true').length;
   if(counter)counter.textContent=flagged+' line'+(flagged===1?'':'s')+' flagged of '+total+' — '+targets+' need a flag';
  };
  rows.forEach(row=>{
   row.addEventListener('click',()=>{
    if(row.disabled)return;
    const on=row.getAttribute('aria-pressed')==='true';
    row.setAttribute('aria-pressed',on?'false':'true');
    row.classList.toggle('is-flagged',!on);
    msClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let found=0,missed=0,wrong=0;
   rows.forEach(row=>{
    const flagged=row.getAttribute('aria-pressed')==='true';
    const bad=row.dataset.discrepancy==='1';
    row.classList.remove('is-correct','is-wrong','is-missed');
    let tag=row.querySelector('.ms-audit-result');
    if(!tag){tag=document.createElement('span');tag.className='ms-audit-result';row.appendChild(tag)}
    if(bad&&flagged){found+=1;row.classList.add('is-correct');tag.textContent='✓ Correctly flagged — '+(row.dataset.explain||'')}
    else if(bad&&!flagged){missed+=1;row.classList.add('is-missed');tag.textContent='✕ Missed discrepancy — '+(row.dataset.explain||'')}
    else if(!bad&&flagged){wrong+=1;row.classList.add('is-wrong');tag.textContent='✕ This line matches — '+(row.dataset.explain||'')}
    else{tag.textContent='✓ Matches — '+(row.dataset.explain||'')}
   });
   const clean=found===targets&&wrong===0;
   msSay(feedback,clean?'good':'bad',
    'You found '+found+' of '+targets+' discrepancies'+(wrong?' and flagged '+wrong+' line'+(wrong===1?'':'s')+' that actually matched.':'.'),
    clean?(block.dataset.msAuditPass||'Hold the medication and escalate every flagged line to the DVM or RVT before anything is prepared. Do not correct the order yourself.')
     :'Read the reason on each line, reset, and audit again. Missing a discrepancy is how a wrong-drug or wrong-dose event reaches a patient.');
  });
  resetBtn?.addEventListener('click',()=>{
   rows.forEach(row=>{
    row.setAttribute('aria-pressed','false');
    row.classList.remove('is-flagged','is-correct','is-wrong','is-missed');
    row.querySelector('.ms-audit-result')?.remove();
   });
   msClear(feedback);
   paint();
   msFocus(rows[0]);
  });
  paint();
 });
}
/* Medication-prep tray: click the steps in the correct order. */
function wireMsSequences(root){
 root.querySelectorAll('[data-ms-seq]').forEach(block=>{
  if(block.dataset.msSeqReady==='1')return;
  block.dataset.msSeqReady='1';
  const steps=[...block.querySelectorAll('[data-ms-seq-step]')];
  const total=steps.length;
  if(!total)return;
  const track=block.querySelector('[data-ms-seq-track]');
  const counter=block.querySelector('[data-ms-seq-counter]');
  const feedback=block.querySelector('[data-ms-seq-feedback]');
  const resetBtn=block.querySelector('[data-ms-seq-reset]');
  const done=block.querySelector('[data-ms-seq-done]');
  let placed=0;
  const paint=()=>{
   if(counter)counter.textContent=placed+' of '+total+' steps placed';
   if(done)done.hidden=placed<total;
  };
  steps.forEach(step=>{
   step.addEventListener('click',()=>{
    if(step.disabled)return;
    const order=+step.dataset.msSeqStep;
    if(order!==placed+1){
     msSay(feedback,'bad','✕ Not that step yet.',step.dataset.wrong||'That step comes later in the preparation sequence.');
     step.classList.add('is-wrong');
     window.setTimeout(()=>step.classList.remove('is-wrong'),msReduced()?0:700);
     return;
    }
    placed+=1;
    step.disabled=true;
    step.classList.add('is-placed');
    if(track){
     const li=document.createElement('li');
     li.className='ms-seq-track-item';
     const n=document.createElement('span');
     n.className='ms-seq-track-num';
     n.textContent=String(placed);
     const t=document.createElement('span');
     t.textContent=step.dataset.label||step.textContent.trim();
     li.appendChild(n);li.appendChild(t);
     track.appendChild(li);
    }
    msSay(feedback,'good','✓ Step '+placed+' placed.',step.dataset.explain||'');
    paint();
    if(placed===total&&done){done.setAttribute('tabindex','-1');msFocus(done)}
   });
  });
  resetBtn?.addEventListener('click',()=>{
   placed=0;
   steps.forEach(s=>{s.disabled=false;s.classList.remove('is-placed','is-wrong')});
   if(track)track.innerHTML='';
   msClear(feedback);
   paint();
   msFocus(steps[0]);
  });
  paint();
 });
}
/* Builders: label builder, dose double-check, and Member teach-back. Part by part, live output. */
function wireMsBuilders(root){
 root.querySelectorAll('[data-ms-builder]').forEach(block=>{
  if(block.dataset.msBuilderReady==='1')return;
  block.dataset.msBuilderReady='1';
  const parts=[...block.querySelectorAll('[data-ms-part]')];
  const total=parts.length;
  if(!total)return;
  const out=block.querySelector('[data-ms-out]');
  const counter=block.querySelector('[data-ms-builder-counter]');
  const feedback=block.querySelector('[data-ms-builder-feedback]');
  const done=block.querySelector('[data-ms-builder-done]');
  const resetBtn=block.querySelector('[data-ms-builder-reset]');
  const empty=block.querySelector('[data-ms-out-empty]');
  let cur=0;
  const paint=focusPart=>{
   parts.forEach((p,i)=>{p.hidden=i!==cur||cur>=total});
   if(counter)counter.textContent=cur>=total?'Complete — '+total+' of '+total+' lines built':'Line '+(cur+1)+' of '+total;
   if(done)done.hidden=cur<total;
   if(empty)empty.hidden=cur>0;
   block.classList.toggle('is-complete',cur>=total);
   if(focusPart&&cur<total){
    const h=parts[cur].querySelector('.ms-part-label');
    if(h){h.setAttribute('tabindex','-1');msFocus(h)}
   }
  };
  parts.forEach((part,i)=>{
   part.querySelectorAll('[data-ms-bopt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(i!==cur)return;
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      msSay(feedback,'bad','✕ Try another option.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     msLine(out,btn.dataset.line||btn.textContent.trim());
     msSay(feedback,'good','✓ Added.',btn.dataset.explain||'');
     cur+=1;
     paint(cur<total);
     if(cur>=total&&done){done.setAttribute('tabindex','-1');msFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   cur=0;
   if(out)out.innerHTML='';
   parts.forEach(p=>p.querySelectorAll('[data-ms-bopt]').forEach(b=>b.classList.remove('is-correct','is-wrong')));
   msClear(feedback);
   paint(true);
  });
  paint(false);
 });
}
/* Branching cases: adverse-reaction escalation and the near-miss response. */
function wireMsBranches(root){
 root.querySelectorAll('[data-ms-branch]').forEach(block=>{
  if(block.dataset.msBranchReady==='1')return;
  block.dataset.msBranchReady='1';
  const stages=[...block.querySelectorAll('[data-ms-stage]')];
  const total=stages.length;
  if(!total)return;
  const counter=block.querySelector('[data-ms-branch-counter]');
  const bar=block.querySelector('[data-ms-branch-bar]');
  const feedback=block.querySelector('[data-ms-branch-feedback]');
  const log=block.querySelector('[data-ms-branch-log]');
  const done=block.querySelector('[data-ms-branch-done]');
  const resetBtn=block.querySelector('[data-ms-branch-reset]');
  let cur=0;
  const paint=focusStage=>{
   stages.forEach((s,i)=>{s.hidden=i!==cur||cur>=total});
   if(counter)counter.textContent=cur>=total?'Case complete — all '+total+' decisions made':'Decision '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round((Math.min(cur,total)/total)*100)+'%';
   if(done)done.hidden=cur<total;
   if(focusStage&&cur<total){
    const h=stages[cur].querySelector('.ms-stage-title');
    if(h){h.setAttribute('tabindex','-1');msFocus(h)}
   }
  };
  stages.forEach((stage,i)=>{
   stage.querySelectorAll('[data-ms-choice]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(i!==cur)return;
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      btn.disabled=true;
      msSay(feedback,'bad','✕ That is not the safe next action.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     stage.querySelectorAll('[data-ms-choice]').forEach(b=>{b.disabled=true});
     msSay(feedback,'good','✓ Safe action.',btn.dataset.explain||'');
     msLine(log,btn.dataset.line||btn.textContent.trim());
     cur+=1;
     paint(cur<total);
     if(cur>=total&&done){done.setAttribute('tabindex','-1');msFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   cur=0;
   if(log)log.innerHTML='';
   stages.forEach(s=>s.querySelectorAll('[data-ms-choice]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong')}));
   msClear(feedback);
   paint(true);
  });
  paint(false);
 });
}
/* Progressive recap: step through the lesson's safety rules one at a time. */
function wireMsRecaps(root){
 root.querySelectorAll('[data-ms-recap]').forEach(block=>{
  if(block.dataset.msRecapReady==='1')return;
  block.dataset.msRecapReady='1';
  const items=[...block.querySelectorAll('[data-ms-recap-item]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-ms-recap-counter]');
  const bar=block.querySelector('[data-ms-recap-bar]');
  const nextBtn=block.querySelector('[data-ms-recap-next]');
  const prevBtn=block.querySelector('[data-ms-recap-prev]');
  const resetBtn=block.querySelector('[data-ms-recap-reset]');
  const done=block.querySelector('[data-ms-recap-done]');
  let shown=0;
  const paint=focusIdx=>{
   items.forEach((it,i)=>{it.hidden=i>=shown});
   if(counter)counter.textContent=shown+' of '+total+' recap points revealed';
   if(bar)bar.style.width=Math.round((shown/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=shown===0;
   if(nextBtn){
    nextBtn.disabled=shown>=total;
    nextBtn.textContent=shown===0?'Reveal the first point':shown>=total?'All points revealed':'Reveal the next point';
   }
   if(done)done.hidden=shown<total;
   if(typeof focusIdx==='number'&&items[focusIdx]){items[focusIdx].setAttribute('tabindex','-1');msFocus(items[focusIdx])}
  };
  nextBtn?.addEventListener('click',()=>{if(shown>=total)return;shown+=1;paint(shown-1)});
  prevBtn?.addEventListener('click',()=>{if(shown<=0)return;shown-=1;paint()});
  resetBtn?.addEventListener('click',()=>{shown=0;paint();msFocus(nextBtn)});
  paint();
 });
}
/* Competency self-validation checklist — ungraded, local to this view. */
function wireMsChecklists(root){
 root.querySelectorAll('[data-ms-checklist]').forEach(block=>{
  if(block.dataset.msChecklistReady==='1')return;
  block.dataset.msChecklistReady='1';
  const boxes=[...block.querySelectorAll('input[type="checkbox"]')];
  const total=boxes.length;
  if(!total)return;
  const counter=block.querySelector('[data-ms-checklist-counter]');
  const bar=block.querySelector('[data-ms-checklist-bar]');
  const feedback=block.querySelector('[data-ms-checklist-feedback]');
  const resetBtn=block.querySelector('[data-ms-checklist-reset]');
  const paint=()=>{
   const n=boxes.filter(b=>b.checked).length;
   if(counter)counter.textContent=n+' of '+total+' competencies ready for observation';
   if(bar)bar.style.width=Math.round((n/total)*100)+'%';
   if(n===total)msSay(feedback,'good','✓ All '+total+' statements checked.','Ask your DVM or RVT preceptor to observe each item in practice. Self-assessment does not replace observed validation, and this checklist is not scored.');
   else msClear(feedback);
  };
  boxes.forEach(b=>b.addEventListener('change',paint));
  resetBtn?.addEventListener('click',()=>{boxes.forEach(b=>{b.checked=false});paint();msFocus(boxes[0])});
  paint();
 });
}
/* Printable one-page job aid: clone into a print sheet so the dialog does not clip it. */
function wireMsPrint(root){
 root.querySelectorAll('[data-ms-print]').forEach(btn=>{
  if(btn.dataset.msPrintReady==='1')return;
  btn.dataset.msPrintReady='1';
  const status=root.querySelector('[data-ms-print-status]');
  btn.addEventListener('click',()=>{
   const source=document.getElementById(btn.dataset.msPrint);
   if(!source){if(status)status.textContent='The job aid could not be found on this page.';return}
   document.getElementById('msPrintSheet')?.remove();
   const sheet=document.createElement('div');
   sheet.id='msPrintSheet';
   sheet.className='ms-print-sheet';
   sheet.setAttribute('aria-hidden','true');
   sheet.appendChild(source.cloneNode(true));
   document.body.appendChild(sheet);
   document.documentElement.classList.add('ms-printing');
   if(status)status.textContent='Print dialog opened. The one-page SAFE PAWS job aid prints on its own, without the rest of the app.';
   const cleanup=()=>{
    document.documentElement.classList.remove('ms-printing');
    document.getElementById('msPrintSheet')?.remove();
    window.removeEventListener('afterprint',cleanup);
   };
   window.addEventListener('afterprint',cleanup);
   window.setTimeout(()=>{
    try{window.print()}catch(e){if(status)status.textContent='This browser blocked printing. Use your browser menu: File then Print.'}
    window.setTimeout(cleanup,1500);
   },msReduced()?0:60);
  });
 });
}
/* Final-assessment remediation: name the safety domains missed and where to relearn them. */
function wireMsRemediation(root){
 const marker=root.querySelector('[data-ms-remediation]');
 if(!marker||marker.dataset.msRemediationReady==='1')return;
 marker.dataset.msRemediationReady='1';
 let map=[];
 try{map=JSON.parse(marker.dataset.msRemediation||'[]')}catch(e){map=[]}
 const result=root.querySelector('#l2QuizResult');
 if(!result)return;
  const finishLabel=()=>{
   const box=result.querySelector('.feedback-box');
   const btn=result.querySelector('#l2CloseModuleModal');
   if(!box||!btn)return;
   if(/marked complete/i.test(box.textContent||'')&&btn.textContent!=='Finish lesson'){
    btn.textContent='Finish lesson';
    btn.setAttribute('aria-label','Finish Medication Safety and return to the curriculum');
   }
  };
 const build=()=>{
  if(!document.body.contains(result)){observer.disconnect();return}
  finishLabel();
  if(!result.innerHTML.trim())return;
  if(result.querySelector('[data-ms-remediation-panel]'))return;
  const missed=[];
  Object.keys(quizAnswers).forEach(key=>{
   const a=quizAnswers[key];
   if(a&&a.correct===false&&map[+key])missed.push(map[+key]);
  });
  const panel=document.createElement('section');
  panel.className='ms-remediation';
  panel.setAttribute('data-ms-remediation-panel','');
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  const h=document.createElement('h3');
  const body=document.createElement('p');
  if(!missed.length){
   panel.classList.add('is-clear');
   h.textContent='No safety domain gaps on this attempt';
   body.textContent='You answered every item correctly across all eight medication-safety domains. Keep the SAFE PAWS job aid at the prep area and re-verify at the patient every time.';
   panel.appendChild(h);panel.appendChild(body);
  }else{
   const critical=missed.filter(m=>m.critical);
   panel.classList.toggle('is-critical',critical.length>0);
   h.textContent=critical.length
    ?'Required remediation — '+critical.length+' critical safety domain'+(critical.length===1?'':'s')+' missed'
    :'Recommended review — '+missed.length+' domain'+(missed.length===1?'':'s')+' to revisit';
   body.textContent=critical.length
    ?'Hannah requires remediation before you perform this task unsupervised. Re-open the modules listed below, then retake the assessment and ask your DVM or RVT to observe the workflow.'
    :'Re-open the modules listed below before your next medication task.';
   panel.appendChild(h);panel.appendChild(body);
   const ul=document.createElement('ul');
   ul.className='ms-remediation-list';
   const seen=new Set();
   missed.forEach(m=>{
    if(seen.has(m.domain))return;
    seen.add(m.domain);
    const li=document.createElement('li');
    if(m.critical)li.className='is-critical';
    const strong=document.createElement('strong');
    strong.textContent=(m.critical?'Critical • ':'')+m.domain;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(' — revisit '+m.module+'. '+m.action));
    ul.appendChild(li);
   });
   panel.appendChild(ul);
  }
  result.appendChild(panel);
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(result,{childList:true,subtree:true});
 build();
}

/* ---- Clinical Skills & Treatment Delivery — Asepsis and Infection Prevention interactions ---- */
function aipReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function aipFocus(el){if(el)el.focus({preventScroll:aipReduced()})}
function aipSay(host,tone,lead,body){
 if(!host)return;
 host.hidden=false;
 host.className='aip-feedback is-'+tone;
 host.innerHTML='';
 const p=document.createElement('p');
 const strong=document.createElement('strong');
 strong.textContent=lead;
 p.appendChild(strong);
 if(body)p.appendChild(document.createTextNode(' '+body));
 host.appendChild(p);
}
function aipClear(host){if(!host)return;host.hidden=true;host.innerHTML='';host.className='aip-feedback'}
function aipPush(list,text){
 if(!list)return;
 const li=document.createElement('li');
 li.textContent=text;
 list.appendChild(li);
}
function wireAsepsisWidgets(root){
 if(!root)return;
 wireAipExplorers(root);
 wireAipReveals(root);
 wireAipQuizzes(root);
 wireAipSorts(root);
 wireAipChains(root);
 wireAipAudits(root);
 wireAipSequences(root);
 wireAipBuilders(root);
 wireAipBranches(root);
 wireAipFields(root);
 wireAipTimers(root);
 wireAipRecaps(root);
 wireAipChecklists(root);
 wireAipPrint(root);
 wireAipOptionExplanations(root);
 wireAipRemediation(root);
}
/* C.L.E.A.N. Path step explorer — tablist with roving arrow-key focus. */
function wireAipExplorers(root){
 root.querySelectorAll('[data-aip-explorer]').forEach(block=>{
  if(block.dataset.aipExplorerReady==='1')return;
  block.dataset.aipExplorerReady='1';
  const tabs=[...block.querySelectorAll('[data-aip-step]')];
  const panels=[...block.querySelectorAll('[data-aip-step-panel]')];
  const counter=block.querySelector('[data-aip-explorer-counter]');
  const resetBtn=block.querySelector('[data-aip-explorer-reset]');
  const total=tabs.length;
  if(!total)return;
  const viewed=new Set();
  let cur=-1;
  const paint=()=>{
   tabs.forEach((t,i)=>{
    const on=i===cur;
    t.setAttribute('aria-selected',on?'true':'false');
    t.setAttribute('tabindex',on||(cur===-1&&i===0)?'0':'-1');
    t.classList.toggle('is-open',on);
    t.classList.toggle('is-viewed',viewed.has(i));
   });
   panels.forEach((p,i)=>{p.hidden=i!==cur});
   if(counter)counter.textContent=cur===-1
    ?'Select a letter to open that step. '+viewed.size+' of '+total+' steps viewed.'
    :'Step '+(cur+1)+' of '+total+' open. '+viewed.size+' of '+total+' steps viewed.';
  };
  const open=(i,focusPanel)=>{
   cur=i;viewed.add(i);paint();
   if(focusPanel&&panels[i]){panels[i].setAttribute('tabindex','-1');aipFocus(panels[i])}
  };
  tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>{cur===i?(cur=-1,paint()):open(i,true)});
   tab.addEventListener('keydown',e=>{
    let next=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%total;
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i-1+total)%total;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=total-1;
    if(next===null)return;
    e.preventDefault();
    open(next,false);
    aipFocus(tabs[next]);
   });
  });
  resetBtn?.addEventListener('click',()=>{viewed.clear();cur=-1;paint();aipFocus(tabs[0])});
  paint();
 });
}
/* Click-to-reveal cards (standards, hand-hygiene moments, sterile danger signs). */
function wireAipReveals(root){
 root.querySelectorAll('[data-aip-reveal]').forEach(block=>{
  if(block.dataset.aipRevealReady==='1')return;
  block.dataset.aipRevealReady='1';
  const btns=[...block.querySelectorAll('[data-aip-reveal-btn]')];
  const counter=block.querySelector('[data-aip-reveal-counter]');
  const resetBtn=block.querySelector('[data-aip-reveal-reset]');
  const total=btns.length;
  if(!total)return;
  const paint=()=>{
   const shown=btns.filter(b=>b.getAttribute('aria-expanded')==='true').length;
   if(counter)counter.textContent=shown+' of '+total+' revealed';
  };
  btns.forEach(btn=>{
   const body=document.getElementById(btn.getAttribute('aria-controls'));
   const label=btn.dataset.aipRevealLabel||'Reveal';
   btn.addEventListener('click',()=>{
    const open=btn.getAttribute('aria-expanded')==='true';
    btn.setAttribute('aria-expanded',open?'false':'true');
    btn.textContent=open?label:'Hide';
    if(body)body.hidden=open;
    btn.closest('.aip-reveal-card')?.classList.toggle('is-open',!open);
    paint();
   });
  });
  resetBtn?.addEventListener('click',()=>{
   btns.forEach(btn=>{
    const body=document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded','false');
    btn.textContent=btn.dataset.aipRevealLabel||'Reveal';
    if(body)body.hidden=true;
    btn.closest('.aip-reveal-card')?.classList.remove('is-open');
   });
   paint();
   aipFocus(btns[0]);
  });
  paint();
 });
}
/* Paged single-choice decisions and the six select-before-reveal scenarios.
   Every option carries its own explanation, so wrong choices explain why they are unsafe. */
function wireAipQuizzes(root){
 root.querySelectorAll('[data-aip-quiz]').forEach(block=>{
  if(block.dataset.aipQuizReady==='1')return;
  block.dataset.aipQuizReady='1';
  const items=[...block.querySelectorAll('[data-aip-q]')];
  const total=items.length;
  if(!total)return;
  const noun=block.dataset.aipQuizNoun||'Decision';
  const counter=block.querySelector('[data-aip-counter]');
  const bar=block.querySelector('[data-aip-bar]');
  const prevBtn=block.querySelector('[data-aip-prev]');
  const nextBtn=block.querySelector('[data-aip-next]');
  const summary=block.querySelector('[data-aip-summary]');
  const summaryText=block.querySelector('[data-aip-summary-text]');
  const restart=block.querySelector('[data-aip-restart]');
  const answered=new Array(total).fill(null);
  let cur=0;
  const paint=focusStem=>{
   items.forEach((li,i)=>{li.hidden=i!==cur});
   if(counter)counter.textContent=noun+' '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round(((cur+1)/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=cur===0;
   if(nextBtn){
    const done=answered.every(a=>a!==null);
    nextBtn.textContent=cur===total-1?'See summary':'Next';
    nextBtn.disabled=cur===total-1?!done:answered[cur]===null;
   }
   if(focusStem){const stem=items[cur].querySelector('.aip-q-stem');if(stem){stem.setAttribute('tabindex','-1');aipFocus(stem)}}
  };
  items.forEach((li,i)=>{
   const fb=li.querySelector('[data-aip-fb]');
   const why=li.querySelector('[data-aip-why]');
   const opts=[...li.querySelectorAll('[data-aip-opt]')];
   opts.forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(answered[i]!==null)return;
     const correct=btn.dataset.correct==='1';
     answered[i]=correct;
     opts.forEach(b=>{
      b.disabled=true;
      if(b.dataset.correct==='1')b.classList.add('is-correct');
      else if(b===btn)b.classList.add('is-wrong');
     });
     btn.classList.add('is-chosen');
     aipSay(fb,correct?'good':'bad',correct?'\u2713 Correct.':'\u2715 Not the safe choice.',btn.dataset.explain||'');
     if(why){
      why.hidden=false;
      why.innerHTML='';
      const h=document.createElement('p');
      h.className='aip-why-head';
      h.textContent='Why the other options are not appropriate';
      why.appendChild(h);
      const ul=document.createElement('ul');
      opts.forEach(b=>{
       if(b===btn)return;
       const line=document.createElement('li');
       const tag=document.createElement('strong');
       tag.textContent=(b.dataset.correct==='1'?'\u2713 ':'\u2715 ')+(b.dataset.short||b.textContent.trim().slice(0,60));
       line.appendChild(tag);
       line.appendChild(document.createTextNode(' \u2014 '+(b.dataset.explain||'')));
       ul.appendChild(line);
      });
      why.appendChild(ul);
     }
     paint(false);
    });
   });
  });
  prevBtn?.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  nextBtn?.addEventListener('click',()=>{
   if(cur<total-1){cur+=1;paint(true);return}
   const score=answered.filter(Boolean).length;
   if(summary){
    summary.hidden=false;
    if(summaryText)summaryText.textContent='You chose the safe action in '+score+' of '+total+' on the first attempt. This practice activity is not scored toward your progress \u2014 only the knowledge check is.';
    summary.setAttribute('tabindex','-1');
    aipFocus(summary);
   }
  });
  restart?.addEventListener('click',()=>{
   answered.fill(null);
   items.forEach(li=>{
    li.querySelectorAll('[data-aip-opt]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong','is-chosen')});
    aipClear(li.querySelector('[data-aip-fb]'));
    const why=li.querySelector('[data-aip-why]');
    if(why){why.hidden=true;why.innerHTML=''}
   });
   if(summary)summary.hidden=true;
   cur=0;paint(true);
  });
  paint(false);
 });
}
/* Select-an-item then choose a lane. Used for asepsis level sorting and the Spaulding sort. */
function wireAipSorts(root){
 root.querySelectorAll('[data-aip-sort]').forEach(block=>{
  if(block.dataset.aipSortReady==='1')return;
  block.dataset.aipSortReady='1';
  const bank=block.querySelector('[data-aip-sort-bank]');
  const items=[...block.querySelectorAll('[data-aip-item]')];
  const total=items.length;
  if(!total)return;
  const placeBtns=[...block.querySelectorAll('[data-aip-place]')];
  const checkBtn=block.querySelector('[data-aip-sort-check]');
  const resetBtn=block.querySelector('[data-aip-sort-reset]');
  const counter=block.querySelector('[data-aip-sort-counter]');
  const feedback=block.querySelector('[data-aip-sort-feedback]');
  let selected=null;
  const placedCount=()=>items.filter(i=>i.dataset.placed).length;
  const paint=()=>{
   const placed=placedCount();
   if(counter)counter.textContent=placed+' of '+total+' sorted';
   placeBtns.forEach(b=>{b.disabled=!selected});
   if(checkBtn)checkBtn.disabled=placed!==total;
  };
  const select=item=>{
   selected=selected===item?null:item;
   items.forEach(i=>{
    i.setAttribute('aria-pressed',i===selected?'true':'false');
    i.classList.toggle('is-selected',i===selected);
   });
   paint();
  };
  items.forEach(item=>item.addEventListener('click',()=>select(item)));
  placeBtns.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(!selected)return;
    const key=btn.dataset.aipPlace;
    const list=block.querySelector('[data-aip-bucket="'+key+'"] [data-aip-bucket-list]');
    if(!list)return;
    const li=selected.closest('li')||selected;
    selected.dataset.placed=key;
    selected.classList.remove('is-correct','is-wrong');
    selected.querySelector('.aip-sort-result')?.remove();
    selected.querySelector('.aip-sort-why')?.remove();
    list.appendChild(li);
    const moved=selected;
    select(selected);
    aipFocus(moved);
    aipClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let right=0;
   items.forEach(item=>{
    const ok=item.dataset.placed===item.dataset.bucket;
    item.classList.toggle('is-correct',ok);
    item.classList.toggle('is-wrong',!ok);
    let tag=item.querySelector('.aip-sort-result');
    if(!tag){tag=document.createElement('span');tag.className='aip-sort-result';item.appendChild(tag)}
    tag.textContent=ok?'\u2713 Correct level':'\u2715 Wrong level';
    let why=item.querySelector('.aip-sort-why');
    if(!why){why=document.createElement('span');why.className='aip-sort-why';item.appendChild(why)}
    why.textContent=item.dataset.explain||'';
    if(ok)right+=1;
   });
   aipSay(feedback,right===total?'good':'bad',right+' of '+total+' are at the right level.',
    right===total?(block.dataset.aipSortPass||'Every item is sorted correctly. Each card now shows why.')
     :'Each card now shows the reason. Reset and try the ones you missed again \u2014 and when an item could belong to more than one level, the answer depends on how it is used.');
  });
  resetBtn?.addEventListener('click',()=>{
   items.forEach(item=>{
    delete item.dataset.placed;
    item.classList.remove('is-correct','is-wrong','is-selected');
    item.setAttribute('aria-pressed','false');
    item.querySelector('.aip-sort-result')?.remove();
    item.querySelector('.aip-sort-why')?.remove();
    if(bank)bank.appendChild(item.closest('li')||item);
   });
   selected=null;
   aipClear(feedback);
   paint();
   aipFocus(items[0]);
  });
  paint();
 });
}
/* Chain-of-infection transmission breaker: pick the action that breaks each link. */
function wireAipChains(root){
 root.querySelectorAll('[data-aip-chain]').forEach(block=>{
  if(block.dataset.aipChainReady==='1')return;
  block.dataset.aipChainReady='1';
  const links=[...block.querySelectorAll('[data-aip-link]')];
  const total=links.length;
  if(!total)return;
  const counter=block.querySelector('[data-aip-chain-counter]');
  const bar=block.querySelector('[data-aip-chain-bar]');
  const feedback=block.querySelector('[data-aip-chain-feedback]');
  const panels=[...block.querySelectorAll('[data-aip-link-panel]')];
  const resetBtn=block.querySelector('[data-aip-chain-reset]');
  const done=block.querySelector('[data-aip-chain-done]');
  const broken=new Set();
  let openIdx=-1;
  const paint=()=>{
   links.forEach((l,i)=>{
    l.classList.toggle('is-broken',broken.has(i));
    l.classList.toggle('is-open',i===openIdx);
    l.setAttribute('aria-expanded',i===openIdx?'true':'false');
    const st=l.querySelector('.aip-link-state');
    if(st)st.textContent=broken.has(i)?'\u2713 broken':'intact';
   });
   panels.forEach((p,i)=>{p.hidden=i!==openIdx});
   if(counter)counter.textContent=broken.size+' of '+total+' links broken';
   if(bar)bar.style.width=Math.round((broken.size/total)*100)+'%';
   if(done)done.hidden=broken.size<total;
  };
  links.forEach((link,i)=>{
   link.addEventListener('click',()=>{
    openIdx=openIdx===i?-1:i;
    paint();
    if(openIdx===i&&panels[i]){panels[i].setAttribute('tabindex','-1');aipFocus(panels[i])}
   });
  });
  panels.forEach((panel,i)=>{
   const opts=[...panel.querySelectorAll('[data-aip-break]')];
   opts.forEach(btn=>{
    btn.addEventListener('click',()=>{
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      btn.disabled=true;
      aipSay(feedback,'bad','\u2715 That does not break this link.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     opts.forEach(b=>{b.disabled=true});
     broken.add(i);
     aipSay(feedback,'good','\u2713 Link broken.',btn.dataset.explain||'');
     paint();
     if(broken.size===total&&done){done.setAttribute('tabindex','-1');aipFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   broken.clear();openIdx=-1;
   panels.forEach(p=>p.querySelectorAll('[data-aip-break]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong')}));
   aipClear(feedback);
   paint();
   aipFocus(links[0]);
  });
  paint();
 });
}
/* Audits: product-label / dilution / contact-time audit, surface maps, contamination spotting. */
function wireAipAudits(root){
 root.querySelectorAll('[data-aip-audit]').forEach(block=>{
  if(block.dataset.aipAuditReady==='1')return;
  block.dataset.aipAuditReady='1';
  const rows=[...block.querySelectorAll('[data-aip-row]')];
  const total=rows.length;
  if(!total)return;
  const targets=rows.filter(r=>r.dataset.flag==='1').length;
  const checkBtn=block.querySelector('[data-aip-audit-check]');
  const resetBtn=block.querySelector('[data-aip-audit-reset]');
  const counter=block.querySelector('[data-aip-audit-counter]');
  const feedback=block.querySelector('[data-aip-audit-feedback]');
  const flagWord=block.dataset.aipAuditWord||'flagged';
  const paint=()=>{
   const flagged=rows.filter(r=>r.getAttribute('aria-pressed')==='true').length;
   if(counter)counter.textContent=flagged+' of '+total+' '+flagWord+' \u2014 '+targets+' need attention';
  };
  rows.forEach(row=>{
   row.addEventListener('click',()=>{
    if(row.disabled)return;
    const on=row.getAttribute('aria-pressed')==='true';
    row.setAttribute('aria-pressed',on?'false':'true');
    row.classList.toggle('is-flagged',!on);
    aipClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let found=0,missed=0,wrong=0;
   rows.forEach(row=>{
    const flagged=row.getAttribute('aria-pressed')==='true';
    const bad=row.dataset.flag==='1';
    row.classList.remove('is-correct','is-wrong','is-missed');
    let tag=row.querySelector('.aip-audit-result');
    if(!tag){tag=document.createElement('span');tag.className='aip-audit-result';row.appendChild(tag)}
    if(bad&&flagged){found+=1;row.classList.add('is-correct');tag.textContent='\u2713 Correctly flagged \u2014 '+(row.dataset.explain||'')}
    else if(bad&&!flagged){missed+=1;row.classList.add('is-missed');tag.textContent='\u2715 Missed \u2014 '+(row.dataset.explain||'')}
    else if(!bad&&flagged){wrong+=1;row.classList.add('is-wrong');tag.textContent='\u2715 This one is acceptable \u2014 '+(row.dataset.explain||'')}
    else{tag.textContent='\u2713 Acceptable \u2014 '+(row.dataset.explain||'')}
   });
   const clean=found===targets&&wrong===0;
   aipSay(feedback,clean?'good':'bad',
    'You found '+found+' of '+targets+(wrong?' and flagged '+wrong+' that were acceptable.':'.'),
    clean?(block.dataset.aipAuditPass||'Stop and correct every flagged item before the next Pet. If you are unsure whether something is clean or sterile, stop and ask.')
     :'Read the reason on each line, reset, and audit again.');
  });
  resetBtn?.addEventListener('click',()=>{
   rows.forEach(row=>{
    row.setAttribute('aria-pressed','false');
    row.classList.remove('is-flagged','is-correct','is-wrong','is-missed');
    row.querySelector('.aip-audit-result')?.remove();
   });
   aipClear(feedback);
   paint();
   aipFocus(rows[0]);
  });
  paint();
 });
}
/* Ordered sequences: exam-room reset, instrument processing, PPE donning/doffing, Pet skin prep. */
function wireAipSequences(root){
 root.querySelectorAll('[data-aip-seq]').forEach(block=>{
  if(block.dataset.aipSeqReady==='1')return;
  block.dataset.aipSeqReady='1';
  const steps=[...block.querySelectorAll('[data-aip-seq-step]')];
  const total=steps.length;
  if(!total)return;
  const track=block.querySelector('[data-aip-seq-track]');
  const counter=block.querySelector('[data-aip-seq-counter]');
  const feedback=block.querySelector('[data-aip-seq-feedback]');
  const resetBtn=block.querySelector('[data-aip-seq-reset]');
  const done=block.querySelector('[data-aip-seq-done]');
  let placed=0;
  const paint=()=>{
   if(counter)counter.textContent=placed+' of '+total+' steps in order';
   if(done)done.hidden=placed<total;
  };
  steps.forEach(step=>{
   step.addEventListener('click',()=>{
    if(step.disabled)return;
    const order=+step.dataset.aipSeqStep;
    if(order!==placed+1){
     aipSay(feedback,'bad','\u2715 Not that step yet.',step.dataset.wrong||'That step comes later in this sequence.');
     step.classList.add('is-wrong');
     window.setTimeout(()=>step.classList.remove('is-wrong'),aipReduced()?0:700);
     return;
    }
    placed+=1;
    step.disabled=true;
    step.classList.add('is-placed');
    if(track){
     const li=document.createElement('li');
     li.className='aip-seq-track-item';
     const n=document.createElement('span');
     n.className='aip-seq-track-num';
     n.textContent=String(placed);
     const t=document.createElement('span');
     t.textContent=step.dataset.label||step.textContent.trim();
     li.appendChild(n);li.appendChild(t);
     track.appendChild(li);
    }
    aipSay(feedback,'good','\u2713 Step '+placed+' placed.',step.dataset.explain||'');
    paint();
    if(placed===total&&done){done.setAttribute('tabindex','-1');aipFocus(done)}
   });
  });
  resetBtn?.addEventListener('click',()=>{
   placed=0;
   steps.forEach(s=>{s.disabled=false;s.classList.remove('is-placed','is-wrong')});
   if(track)track.innerHTML='';
   aipClear(feedback);
   paint();
   aipFocus(steps[0]);
  });
  paint();
 });
}
/* Builders: hand-hygiene decision path, PPE selection, isolation doorway checklist. */
function wireAipBuilders(root){
 root.querySelectorAll('[data-aip-builder]').forEach(block=>{
  if(block.dataset.aipBuilderReady==='1')return;
  block.dataset.aipBuilderReady='1';
  const parts=[...block.querySelectorAll('[data-aip-part]')];
  const total=parts.length;
  if(!total)return;
  const out=block.querySelector('[data-aip-out]');
  const counter=block.querySelector('[data-aip-builder-counter]');
  const feedback=block.querySelector('[data-aip-builder-feedback]');
  const done=block.querySelector('[data-aip-builder-done]');
  const resetBtn=block.querySelector('[data-aip-builder-reset]');
  const empty=block.querySelector('[data-aip-out-empty]');
  let cur=0;
  const paint=focusPart=>{
   parts.forEach((p,i)=>{p.hidden=i!==cur||cur>=total});
   if(counter)counter.textContent=cur>=total?'Complete \u2014 '+total+' of '+total+' steps chosen':'Step '+(cur+1)+' of '+total;
   if(done)done.hidden=cur<total;
   if(empty)empty.hidden=cur>0;
   block.classList.toggle('is-complete',cur>=total);
   if(focusPart&&cur<total){
    const h=parts[cur].querySelector('.aip-part-label');
    if(h){h.setAttribute('tabindex','-1');aipFocus(h)}
   }
  };
  parts.forEach((part,i)=>{
   part.querySelectorAll('[data-aip-bopt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(i!==cur)return;
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      aipSay(feedback,'bad','\u2715 Try another option.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     aipPush(out,btn.dataset.line||btn.textContent.trim());
     aipSay(feedback,'good','\u2713 Added.',btn.dataset.explain||'');
     cur+=1;
     paint(cur<total);
     if(cur>=total&&done){done.setAttribute('tabindex','-1');aipFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   cur=0;
   if(out)out.innerHTML='';
   parts.forEach(p=>p.querySelectorAll('[data-aip-bopt]').forEach(b=>b.classList.remove('is-correct','is-wrong')));
   aipClear(feedback);
   paint(true);
  });
  paint(false);
 });
}
/* Branching cases: isolation entry/exit, catheter-site contamination, surgical break. */
function wireAipBranches(root){
 root.querySelectorAll('[data-aip-branch]').forEach(block=>{
  if(block.dataset.aipBranchReady==='1')return;
  block.dataset.aipBranchReady='1';
  const stages=[...block.querySelectorAll('[data-aip-stage]')];
  const total=stages.length;
  if(!total)return;
  const counter=block.querySelector('[data-aip-branch-counter]');
  const bar=block.querySelector('[data-aip-branch-bar]');
  const feedback=block.querySelector('[data-aip-branch-feedback]');
  const log=block.querySelector('[data-aip-branch-log]');
  const done=block.querySelector('[data-aip-branch-done]');
  const resetBtn=block.querySelector('[data-aip-branch-reset]');
  let cur=0;
  const paint=focusStage=>{
   stages.forEach((s,i)=>{s.hidden=i!==cur||cur>=total});
   if(counter)counter.textContent=cur>=total?'Complete \u2014 all '+total+' decisions made':'Decision '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round((Math.min(cur,total)/total)*100)+'%';
   if(done)done.hidden=cur<total;
   if(focusStage&&cur<total){
    const h=stages[cur].querySelector('.aip-stage-title');
    if(h){h.setAttribute('tabindex','-1');aipFocus(h)}
   }
  };
  stages.forEach((stage,i)=>{
   stage.querySelectorAll('[data-aip-choice]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(i!==cur)return;
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      btn.disabled=true;
      aipSay(feedback,'bad','\u2715 That is not the safe next action.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     stage.querySelectorAll('[data-aip-choice]').forEach(b=>{b.disabled=true});
     aipSay(feedback,'good','\u2713 Safe action.',btn.dataset.explain||'');
     aipPush(log,btn.dataset.line||btn.textContent.trim());
     cur+=1;
     paint(cur<total);
     if(cur>=total&&done){done.setAttribute('tabindex','-1');aipFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   cur=0;
   if(log)log.innerHTML='';
   stages.forEach(s=>s.querySelectorAll('[data-aip-choice]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong')}));
   aipClear(feedback);
   paint(true);
  });
  paint(false);
 });
}
/* Sterile field: open packages in the safe way, then spot contamination zones on the field map. */
function wireAipFields(root){
 root.querySelectorAll('[data-aip-field]').forEach(block=>{
  if(block.dataset.aipFieldReady==='1')return;
  block.dataset.aipFieldReady='1';
  const zones=[...block.querySelectorAll('[data-aip-zone]')];
  const total=zones.length;
  if(!total)return;
  const targets=zones.filter(z=>z.dataset.contaminated==='1').length;
  const counter=block.querySelector('[data-aip-field-counter]');
  const feedback=block.querySelector('[data-aip-field-feedback]');
  const checkBtn=block.querySelector('[data-aip-field-check]');
  const resetBtn=block.querySelector('[data-aip-field-reset]');
  const done=block.querySelector('[data-aip-field-done]');
  const paint=()=>{
   const marked=zones.filter(z=>z.getAttribute('aria-pressed')==='true').length;
   if(counter)counter.textContent=marked+' zone'+(marked===1?'':'s')+' marked contaminated of '+total+' \u2014 '+targets+' are contaminated';
  };
  zones.forEach(zone=>{
   zone.addEventListener('click',()=>{
    const on=zone.getAttribute('aria-pressed')==='true';
    zone.setAttribute('aria-pressed',on?'false':'true');
    zone.classList.toggle('is-marked',!on);
    const st=zone.querySelector('.aip-zone-state');
    if(st)st.textContent=on?'unmarked':'marked contaminated';
    aipClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let found=0,wrong=0;
   zones.forEach(zone=>{
    const marked=zone.getAttribute('aria-pressed')==='true';
    const bad=zone.dataset.contaminated==='1';
    zone.classList.remove('is-correct','is-wrong','is-missed');
    let tag=zone.querySelector('.aip-zone-result');
    if(!tag){tag=document.createElement('span');tag.className='aip-zone-result';zone.appendChild(tag)}
    if(bad&&marked){found+=1;zone.classList.add('is-correct');tag.textContent='\u2713 Contaminated \u2014 '+(zone.dataset.explain||'')}
    else if(bad&&!marked){zone.classList.add('is-missed');tag.textContent='\u2715 Missed contaminated zone \u2014 '+(zone.dataset.explain||'')}
    else if(!bad&&marked){wrong+=1;zone.classList.add('is-wrong');tag.textContent='\u2715 This zone is sterile \u2014 '+(zone.dataset.explain||'')}
    else{tag.textContent='\u2713 Sterile \u2014 '+(zone.dataset.explain||'')}
   });
   const clean=found===targets&&wrong===0;
   aipSay(feedback,clean?'good':'bad','You identified '+found+' of '+targets+' contaminated zones'+(wrong?' and marked '+wrong+' sterile zone'+(wrong===1?'':'s')+' by mistake.':'.'),
    clean?'Sterile touches sterile. Anything else is contaminated and is replaced or corrected per protocol.'
     :'Read each zone reason, reset, and try again.');
   if(done)done.hidden=!clean;
   if(clean&&done){done.setAttribute('tabindex','-1');aipFocus(done)}
  });
  resetBtn?.addEventListener('click',()=>{
   zones.forEach(zone=>{
    zone.setAttribute('aria-pressed','false');
    zone.classList.remove('is-marked','is-correct','is-wrong','is-missed');
    zone.querySelector('.aip-zone-result')?.remove();
    const st=zone.querySelector('.aip-zone-state');
    if(st)st.textContent='unmarked';
   });
   if(done)done.hidden=true;
   aipClear(feedback);
   paint();
   aipFocus(zones[0]);
  });
  paint();
 });
}
/* Wet contact-time simulation. The duration comes from a learner-selected mock label,
   never from a built-in universal value, and the label value is always shown as the source. */
function wireAipTimers(root){
 root.querySelectorAll('[data-aip-timer]').forEach(block=>{
  if(block.dataset.aipTimerReady==='1')return;
  block.dataset.aipTimerReady='1';
  const labels=[...block.querySelectorAll('[data-aip-label-pick]')];
  const startBtn=block.querySelector('[data-aip-timer-start]');
  const wipeBtn=block.querySelector('[data-aip-timer-wipe]');
  const reapplyBtn=block.querySelector('[data-aip-timer-reapply]');
  const resetBtn=block.querySelector('[data-aip-timer-reset]');
  const status=block.querySelector('[data-aip-timer-status]');
  const meter=block.querySelector('[data-aip-timer-meter]');
  const meterLabel=block.querySelector('[data-aip-timer-meter-label]');
  const readout=block.querySelector('[data-aip-timer-readout]');
  const feedback=block.querySelector('[data-aip-timer-feedback]');
  const surface=block.querySelector('[data-aip-timer-surface]');
  const done=block.querySelector('[data-aip-timer-done]');
  let picked=null,required=0,elapsed=0,handle=null,state='idle',dryAt=0;
  const say=(tone,lead,body)=>aipSay(feedback,tone,lead,body);
  const paintMeter=()=>{
   const pct=required?Math.min(100,Math.round((elapsed/required)*100)):0;
   if(meter)meter.style.width=pct+'%';
   if(meterLabel)meterLabel.textContent=pct+'% of the label contact time completed';
   if(surface){
    surface.classList.toggle('is-wet',state==='running');
    surface.classList.toggle('is-dry',state==='dry'||state==='wiped');
    surface.classList.toggle('is-done',state==='complete');
   }
   if(readout)readout.textContent=picked
    ?'Label selected: '+picked.dataset.aipLabelName+' \u2014 stay wet '+required+' seconds (this simulation runs in real seconds; your product label is the only authority for the real value).'
    :'No label selected yet.';
  };
  const stop=()=>{if(handle){window.clearInterval(handle);handle=null}};
  const setStatus=txt=>{if(status)status.textContent=txt};
  const tick=()=>{
   elapsed+=1;
   if(elapsed>=dryAt&&state==='running'&&dryAt>0&&dryAt<required){
    state='dry';stop();paintMeter();
    setStatus('The surface dried at '+elapsed+' seconds, before the '+required+'-second label contact time was complete.');
    say('bad','\u2715 The surface dried early.','Contact time only counts while the surface stays visibly wet. Reapply so the surface stays wet for the full label contact time \u2014 do not count the time already elapsed as complete, do not add water, and do not wipe it dry to finish faster.');
    return;
   }
   if(elapsed>=required){
    state='complete';stop();elapsed=required;paintMeter();
    setStatus('Full label contact time complete at '+required+' seconds. The surface stayed wet the whole time.');
    say('good','\u2713 Full wet contact time completed.','The surface stayed visibly wet for the entire time the label required. Now dry or wipe only if the label and Hannah protocol allow it.');
    if(done){done.hidden=false;done.setAttribute('tabindex','-1');aipFocus(done)}
    return;
   }
   setStatus('Surface wet \u2014 '+elapsed+' of '+required+' seconds of label contact time.');
   paintMeter();
  };
  labels.forEach(btn=>{
   btn.addEventListener('click',()=>{
    stop();
    picked=btn;
    required=+btn.dataset.aipLabelSeconds;
    dryAt=+btn.dataset.aipLabelDry||0;
    elapsed=0;state='idle';
    labels.forEach(b=>{b.setAttribute('aria-pressed',b===btn?'true':'false');b.classList.toggle('is-selected',b===btn)});
    if(startBtn)startBtn.disabled=false;
    if(done)done.hidden=true;
    aipClear(feedback);
    setStatus('Label selected. Apply the product and start the wet contact time.');
    paintMeter();
   });
  });
  startBtn?.addEventListener('click',()=>{
   if(!picked)return;
   stop();
   elapsed=0;state='running';
   if(done)done.hidden=true;
   aipClear(feedback);
   setStatus('Surface wet \u2014 0 of '+required+' seconds of label contact time.');
   paintMeter();
   handle=window.setInterval(tick,1000);
  });
  wipeBtn?.addEventListener('click',()=>{
   if(state!=='running'){say('bad','\u2715 Nothing is wet right now.','Select a mock label and start the contact time first.');return}
   stop();state='wiped';paintMeter();
   setStatus('You wiped the surface dry at '+elapsed+' of '+required+' seconds.');
   say('bad','\u2715 Wiped dry before contact time was complete.','Wiping before the label contact time is finished interrupts disinfection. The surface must stay visibly wet for the full label-required time; reapply and start again.');
  });
  reapplyBtn?.addEventListener('click',()=>{
   if(!picked){say('bad','\u2715 Select a mock label first.','The contact time comes from the product label, so choose a label before reapplying.');return}
   stop();elapsed=0;state='running';
   aipClear(feedback);
   setStatus('Reapplied \u2014 surface wet again, 0 of '+required+' seconds.');
   paintMeter();
   handle=window.setInterval(tick,1000);
   say('good','\u2713 Reapplied.','This is the correct correction: reapply so the surface stays wet for the full label-required contact time, then dry or wipe only as the label and Hannah protocol allow.');
  });
  resetBtn?.addEventListener('click',()=>{
   stop();
   picked=null;required=0;elapsed=0;dryAt=0;state='idle';
   labels.forEach(b=>{b.setAttribute('aria-pressed','false');b.classList.remove('is-selected')});
   if(startBtn)startBtn.disabled=true;
   if(done)done.hidden=true;
   aipClear(feedback);
   setStatus('Simulation reset. Select a mock product label to begin.');
   paintMeter();
   aipFocus(labels[0]);
  });
  if(startBtn)startBtn.disabled=true;
  setStatus('Select a mock product label to begin.');
  paintMeter();
 });
}
/* Progressive recap. */
function wireAipRecaps(root){
 root.querySelectorAll('[data-aip-recap]').forEach(block=>{
  if(block.dataset.aipRecapReady==='1')return;
  block.dataset.aipRecapReady='1';
  const items=[...block.querySelectorAll('[data-aip-recap-item]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-aip-recap-counter]');
  const bar=block.querySelector('[data-aip-recap-bar]');
  const nextBtn=block.querySelector('[data-aip-recap-next]');
  const prevBtn=block.querySelector('[data-aip-recap-prev]');
  const resetBtn=block.querySelector('[data-aip-recap-reset]');
  const done=block.querySelector('[data-aip-recap-done]');
  let shown=0;
  const paint=focusIdx=>{
   items.forEach((it,i)=>{it.hidden=i>=shown});
   if(counter)counter.textContent=shown+' of '+total+' recap points revealed';
   if(bar)bar.style.width=Math.round((shown/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=shown===0;
   if(nextBtn){
    nextBtn.disabled=shown>=total;
    nextBtn.textContent=shown===0?'Reveal the first point':shown>=total?'All points revealed':'Reveal the next point';
   }
   if(done)done.hidden=shown<total;
   if(typeof focusIdx==='number'&&items[focusIdx]){items[focusIdx].setAttribute('tabindex','-1');aipFocus(items[focusIdx])}
  };
  nextBtn?.addEventListener('click',()=>{if(shown>=total)return;shown+=1;paint(shown-1)});
  prevBtn?.addEventListener('click',()=>{if(shown<=0)return;shown-=1;paint()});
  resetBtn?.addEventListener('click',()=>{shown=0;paint();aipFocus(nextBtn)});
  paint();
 });
}
/* Ungraded self-check list. */
function wireAipChecklists(root){
 root.querySelectorAll('[data-aip-checklist]').forEach(block=>{
  if(block.dataset.aipChecklistReady==='1')return;
  block.dataset.aipChecklistReady='1';
  const boxes=[...block.querySelectorAll('input[type="checkbox"]')];
  const total=boxes.length;
  if(!total)return;
  const counter=block.querySelector('[data-aip-checklist-counter]');
  const bar=block.querySelector('[data-aip-checklist-bar]');
  const feedback=block.querySelector('[data-aip-checklist-feedback]');
  const resetBtn=block.querySelector('[data-aip-checklist-reset]');
  const paint=()=>{
   const n=boxes.filter(b=>b.checked).length;
   if(counter)counter.textContent=n+' of '+total+' ready for observation';
   if(bar)bar.style.width=Math.round((n/total)*100)+'%';
   if(n===total)aipSay(feedback,'good','\u2713 All '+total+' statements checked.','Ask your DVM, RVT, or lead PetNurse to observe each item in practice. Self-assessment does not replace observed validation, and this checklist is not scored.');
   else aipClear(feedback);
  };
  boxes.forEach(b=>b.addEventListener('change',paint));
  resetBtn?.addEventListener('click',()=>{boxes.forEach(b=>{b.checked=false});paint();aipFocus(boxes[0])});
  paint();
 });
}
/* Printable one-page job aid. */
function wireAipPrint(root){
 root.querySelectorAll('[data-aip-print]').forEach(btn=>{
  if(btn.dataset.aipPrintReady==='1')return;
  btn.dataset.aipPrintReady='1';
  const status=root.querySelector('[data-aip-print-status]');
  btn.addEventListener('click',()=>{
   const source=document.getElementById(btn.dataset.aipPrint);
   if(!source){if(status)status.textContent='The job aid could not be found on this page.';return}
   document.getElementById('aipPrintSheet')?.remove();
   const sheet=document.createElement('div');
   sheet.id='aipPrintSheet';
   sheet.className='aip-print-sheet';
   sheet.setAttribute('aria-hidden','true');
   sheet.appendChild(source.cloneNode(true));
   document.body.appendChild(sheet);
   document.documentElement.classList.add('aip-printing');
   if(status)status.textContent='Print dialog opened. The one-page C.L.E.A.N. Path job aid prints on its own, without the rest of the app.';
   const cleanup=()=>{
    document.documentElement.classList.remove('aip-printing');
    document.getElementById('aipPrintSheet')?.remove();
    window.removeEventListener('afterprint',cleanup);
   };
   window.addEventListener('afterprint',cleanup);
   window.setTimeout(()=>{
    try{window.print()}catch(e){if(status)status.textContent='This browser blocked printing. Use your browser menu: File then Print.'}
    window.setTimeout(cleanup,1500);
   },aipReduced()?0:60);
  });
 });
}
/* Option-level explanations on the shared quiz engine. The engine renders one explanation per
   question; this lesson appends why the chosen option is right or wrong and why each alternative
   is not appropriate. Scoped to this lesson: it only runs when the marker element is present. */
function wireAipOptionExplanations(root){
 const marker=root.querySelector('[data-aip-optexp]');
 if(!marker||marker.dataset.aipOptexpReady==='1')return;
 marker.dataset.aipOptexpReady='1';
 let map=[];
 try{map=JSON.parse(marker.dataset.aipOptexp||'[]')}catch(e){map=[]}
 const container=root.querySelector('#l2QuizContainer');
 if(!container||!map.length)return;
 const build=()=>{
  Object.keys(quizAnswers).forEach(key=>{
   const qi=+key;
   const entry=map[qi];
   if(!entry)return;
   const host=document.querySelector('#l2fb-'+qi);
   if(!host||!host.innerHTML.trim()||host.querySelector('[data-aip-optexp-panel]'))return;
   const answer=quizAnswers[key];
   const chosen=typeof answer?.oi==='number'?answer.oi:null;
   const panel=document.createElement('div');
   panel.className='aip-optexp';
   panel.setAttribute('data-aip-optexp-panel','');
   if(chosen!==null&&entry.options[chosen]){
    const mine=document.createElement('p');
    mine.className='aip-optexp-mine';
    const lead=document.createElement('strong');
    const isRight=chosen===entry.correct;
    lead.textContent=(isRight?'\u2713 Your answer was correct \u2014 ':'\u2715 Your answer was not correct \u2014 ')+entry.options[chosen].label+': ';
    mine.appendChild(lead);
    mine.appendChild(document.createTextNode(entry.options[chosen].why));
    panel.appendChild(mine);
    if(!isRight){
     const right=document.createElement('p');
     right.className='aip-optexp-right';
     const rl=document.createElement('strong');
     rl.textContent='\u2713 The correct answer is '+entry.options[entry.correct].label+': ';
     right.appendChild(rl);
     right.appendChild(document.createTextNode(entry.options[entry.correct].why));
     panel.appendChild(right);
    }
   }
   const head=document.createElement('p');
   head.className='aip-optexp-head';
   head.textContent='Why the other options are not appropriate';
   panel.appendChild(head);
   const ul=document.createElement('ul');
   entry.options.forEach((opt,idx)=>{
    if(idx===chosen)return;
    const li=document.createElement('li');
    const tag=document.createElement('strong');
    tag.textContent=(idx===entry.correct?'\u2713 ':'\u2715 ')+opt.label+': ';
    li.appendChild(tag);
    li.appendChild(document.createTextNode(opt.why));
    if(idx===entry.correct)li.className='is-correct';
    ul.appendChild(li);
   });
   panel.appendChild(ul);
   host.appendChild(panel);
  });
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(container,{childList:true,subtree:true});
 build();
}
/* Knowledge-check remediation: names the critical infection-prevention domains missed. */
function wireAipRemediation(root){
 const marker=root.querySelector('[data-aip-remediation]');
 if(!marker||marker.dataset.aipRemediationReady==='1')return;
 marker.dataset.aipRemediationReady='1';
 let map=[];
 try{map=JSON.parse(marker.dataset.aipRemediation||'[]')}catch(e){map=[]}
 const result=root.querySelector('#l2QuizResult');
 if(!result)return;
 const finishLabel=()=>{
  const box=result.querySelector('.feedback-box');
  const btn=result.querySelector('#l2CloseModuleModal');
  if(!box||!btn)return;
  if(/marked complete/i.test(box.textContent||'')&&btn.textContent!=='Finish lesson'){
   btn.textContent='Finish lesson';
   btn.setAttribute('aria-label','Finish Asepsis and Infection Prevention and return to the curriculum');
  }
 };
 const build=()=>{
  if(!document.body.contains(result)){observer.disconnect();return}
  if(!result.innerHTML.trim())return;
  finishLabel();
  if(result.querySelector('[data-aip-remediation-panel]'))return;
  const missed=[];
  Object.keys(quizAnswers).forEach(key=>{
   const a=quizAnswers[key];
   if(a&&a.correct===false&&map[+key])missed.push(map[+key]);
  });
  const panel=document.createElement('section');
  panel.className='aip-remediation';
  panel.setAttribute('data-aip-remediation-panel','');
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  const h=document.createElement('h3');
  const body=document.createElement('p');
  if(!missed.length){
   panel.classList.add('is-clear');
   h.textContent='No critical domain gaps on this attempt';
   body.textContent='You answered every item correctly across all five critical infection-prevention domains: hand hygiene, sterile-field breaks, PPE and isolation, disinfectant label and contact time, and sharps and waste safety. Keep the C.L.E.A.N. Path job aid where you work.';
   panel.appendChild(h);panel.appendChild(body);
  }else{
   const critical=missed.filter(m=>m.critical);
   panel.classList.toggle('is-critical',critical.length>0);
   h.textContent=critical.length
    ?'Required remediation \u2014 '+critical.length+' critical domain'+(critical.length===1?'':'s')+' missed'
    :'Recommended review \u2014 '+missed.length+' area'+(missed.length===1?'':'s')+' to revisit';
   body.textContent=critical.length
    ?'Hannah requires remediation before you perform these tasks unsupervised: re-open the modules listed below, repeat the required scenarios, then retake the knowledge check and ask your DVM, RVT, or lead PetNurse to observe the workflow.'
    :'Re-open the modules listed below and repeat the matching scenarios before your next shift.';
   panel.appendChild(h);panel.appendChild(body);
   const ul=document.createElement('ul');
   ul.className='aip-remediation-list';
   const seen=new Set();
   missed.forEach(m=>{
    if(seen.has(m.domain))return;
    seen.add(m.domain);
    const li=document.createElement('li');
    if(m.critical)li.className='is-critical';
    const strong=document.createElement('strong');
    strong.textContent=(m.critical?'Critical \u2022 ':'')+m.domain;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(' \u2014 revisit '+m.module+'. '+m.action));
    ul.appendChild(li);
   });
   panel.appendChild(ul);
  }
  result.appendChild(panel);
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(result,{childList:true,subtree:true});
 build();
}

/* ---- Clinical Skills & Treatment Delivery — Catheter Care interactions ---- */
function ctcReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function ctcFocus(el){if(el)el.focus({preventScroll:ctcReduced()})}
function ctcSay(host,tone,lead,body){
 if(!host)return;
 host.hidden=false;
 host.className='ctc-feedback is-'+tone;
 host.innerHTML='';
 const p=document.createElement('p');
 const strong=document.createElement('strong');
 strong.textContent=lead;
 p.appendChild(strong);
 if(body)p.appendChild(document.createTextNode(' '+body));
 host.appendChild(p);
}
function ctcClear(host){if(!host)return;host.hidden=true;host.innerHTML='';host.className='ctc-feedback'}
function ctcPush(list,text){
 if(!list)return;
 const li=document.createElement('li');
 li.textContent=text;
 list.appendChild(li);
}
function wireCatheterWidgets(root){
 if(!root)return;
 wireCtcExplorers(root);
 wireCtcReveals(root);
 wireCtcQuizzes(root);
 wireCtcSorts(root);
 wireCtcChains(root);
 wireCtcAudits(root);
 wireCtcSequences(root);
 wireCtcBuilders(root);
 wireCtcBranches(root);
 wireCtcFields(root);
 wireCtcVideos(root);
 wireCtcMultis(root);
 wireCtcPairs(root);
 wireCtcCases(root);
 wireCtcRecaps(root);
 wireCtcChecklists(root);
 wireCtcPrint(root);
 wireCtcOptionExplanations(root);
 wireCtcRemediation(root);
}
/* CLEAR LINES step explorer — tablist with roving arrow-key focus. */
function wireCtcExplorers(root){
 root.querySelectorAll('[data-ctc-explorer]').forEach(block=>{
  if(block.dataset.ctcExplorerReady==='1')return;
  block.dataset.ctcExplorerReady='1';
  const tabs=[...block.querySelectorAll('[data-ctc-step]')];
  const panels=[...block.querySelectorAll('[data-ctc-step-panel]')];
  const counter=block.querySelector('[data-ctc-explorer-counter]');
  const resetBtn=block.querySelector('[data-ctc-explorer-reset]');
  const total=tabs.length;
  if(!total)return;
  const viewed=new Set();
  let cur=-1;
  const paint=()=>{
   tabs.forEach((t,i)=>{
    const on=i===cur;
    t.setAttribute('aria-selected',on?'true':'false');
    t.setAttribute('tabindex',on||(cur===-1&&i===0)?'0':'-1');
    t.classList.toggle('is-open',on);
    t.classList.toggle('is-viewed',viewed.has(i));
   });
   panels.forEach((p,i)=>{p.hidden=i!==cur});
   if(counter)counter.textContent=cur===-1
    ?'Select a letter to open that step. '+viewed.size+' of '+total+' steps viewed.'
    :'Step '+(cur+1)+' of '+total+' open. '+viewed.size+' of '+total+' steps viewed.';
  };
  const open=(i,focusPanel)=>{
   cur=i;viewed.add(i);paint();
   if(focusPanel&&panels[i]){panels[i].setAttribute('tabindex','-1');ctcFocus(panels[i])}
  };
  tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>{cur===i?(cur=-1,paint()):open(i,true)});
   tab.addEventListener('keydown',e=>{
    let next=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%total;
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i-1+total)%total;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=total-1;
    if(next===null)return;
    e.preventDefault();
    open(next,false);
    ctcFocus(tabs[next]);
   });
  });
  resetBtn?.addEventListener('click',()=>{viewed.clear();cur=-1;paint();ctcFocus(tabs[0])});
  paint();
 });
}
/* Click-to-reveal cards (standards, hand-hygiene moments, sterile danger signs). */
function wireCtcReveals(root){
 root.querySelectorAll('[data-ctc-reveal]').forEach(block=>{
  if(block.dataset.ctcRevealReady==='1')return;
  block.dataset.ctcRevealReady='1';
  const btns=[...block.querySelectorAll('[data-ctc-reveal-btn]')];
  const counter=block.querySelector('[data-ctc-reveal-counter]');
  const resetBtn=block.querySelector('[data-ctc-reveal-reset]');
  const total=btns.length;
  if(!total)return;
  const paint=()=>{
   const shown=btns.filter(b=>b.getAttribute('aria-expanded')==='true').length;
   if(counter)counter.textContent=shown+' of '+total+' revealed';
  };
  btns.forEach(btn=>{
   const body=document.getElementById(btn.getAttribute('aria-controls'));
   const label=btn.dataset.ctcRevealLabel||'Reveal';
   btn.addEventListener('click',()=>{
    const open=btn.getAttribute('aria-expanded')==='true';
    btn.setAttribute('aria-expanded',open?'false':'true');
    btn.textContent=open?label:'Hide';
    if(body)body.hidden=open;
    btn.closest('.ctc-reveal-card')?.classList.toggle('is-open',!open);
    paint();
   });
  });
  resetBtn?.addEventListener('click',()=>{
   btns.forEach(btn=>{
    const body=document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded','false');
    btn.textContent=btn.dataset.ctcRevealLabel||'Reveal';
    if(body)body.hidden=true;
    btn.closest('.ctc-reveal-card')?.classList.remove('is-open');
   });
   paint();
   ctcFocus(btns[0]);
  });
  paint();
 });
}
/* Paged single-choice decisions and the six select-before-reveal scenarios.
   Every option carries its own explanation, so wrong choices explain why they are unsafe. */
function wireCtcQuizzes(root){
 root.querySelectorAll('[data-ctc-quiz]').forEach(block=>{
  if(block.dataset.ctcQuizReady==='1')return;
  block.dataset.ctcQuizReady='1';
  const items=[...block.querySelectorAll('[data-ctc-q]')];
  const total=items.length;
  if(!total)return;
  const noun=block.dataset.ctcQuizNoun||'Decision';
  const counter=block.querySelector('[data-ctc-counter]');
  const bar=block.querySelector('[data-ctc-bar]');
  const prevBtn=block.querySelector('[data-ctc-prev]');
  const nextBtn=block.querySelector('[data-ctc-next]');
  const summary=block.querySelector('[data-ctc-summary]');
  const summaryText=block.querySelector('[data-ctc-summary-text]');
  const restart=block.querySelector('[data-ctc-restart]');
  const answered=new Array(total).fill(null);
  let cur=0;
  const paint=focusStem=>{
   items.forEach((li,i)=>{li.hidden=i!==cur});
   if(counter)counter.textContent=noun+' '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round(((cur+1)/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=cur===0;
   if(nextBtn){
    const done=answered.every(a=>a!==null);
    nextBtn.textContent=cur===total-1?'See summary':'Next';
    nextBtn.disabled=cur===total-1?!done:answered[cur]===null;
   }
   if(focusStem){const stem=items[cur].querySelector('.ctc-q-stem');if(stem){stem.setAttribute('tabindex','-1');ctcFocus(stem)}}
  };
  items.forEach((li,i)=>{
   const fb=li.querySelector('[data-ctc-fb]');
   const why=li.querySelector('[data-ctc-why]');
   const opts=[...li.querySelectorAll('[data-ctc-opt]')];
   opts.forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(answered[i]!==null)return;
     const correct=btn.dataset.correct==='1';
     answered[i]=correct;
     opts.forEach(b=>{
      b.disabled=true;
      if(b.dataset.correct==='1')b.classList.add('is-correct');
      else if(b===btn)b.classList.add('is-wrong');
     });
     btn.classList.add('is-chosen');
     ctcSay(fb,correct?'good':'bad',correct?'\u2713 Correct.':'\u2715 Not the safe choice.',btn.dataset.explain||'');
     if(why){
      why.hidden=false;
      why.innerHTML='';
      const h=document.createElement('p');
      h.className='ctc-why-head';
      h.textContent='Why the other options are not appropriate';
      why.appendChild(h);
      const ul=document.createElement('ul');
      opts.forEach(b=>{
       if(b===btn)return;
       const line=document.createElement('li');
       const tag=document.createElement('strong');
       tag.textContent=(b.dataset.correct==='1'?'\u2713 ':'\u2715 ')+(b.dataset.short||b.textContent.trim().slice(0,60));
       line.appendChild(tag);
       line.appendChild(document.createTextNode(' \u2014 '+(b.dataset.explain||'')));
       ul.appendChild(line);
      });
      why.appendChild(ul);
     }
     paint(false);
    });
   });
  });
  prevBtn?.addEventListener('click',()=>{if(cur<=0)return;cur-=1;paint(true)});
  nextBtn?.addEventListener('click',()=>{
   if(cur<total-1){cur+=1;paint(true);return}
   const score=answered.filter(Boolean).length;
   if(summary){
    summary.hidden=false;
    if(summaryText)summaryText.textContent='You chose the safe action in '+score+' of '+total+' on the first attempt. This practice activity is not scored toward your progress \u2014 only the knowledge check is.';
    summary.setAttribute('tabindex','-1');
    ctcFocus(summary);
   }
  });
  restart?.addEventListener('click',()=>{
   answered.fill(null);
   items.forEach(li=>{
    li.querySelectorAll('[data-ctc-opt]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong','is-chosen')});
    ctcClear(li.querySelector('[data-ctc-fb]'));
    const why=li.querySelector('[data-ctc-why]');
    if(why){why.hidden=true;why.innerHTML=''}
   });
   if(summary)summary.hidden=true;
   cur=0;paint(true);
  });
  paint(false);
 });
}
/* Select-an-item then choose a lane. Used for the IV-versus-urinary care sort. */
function wireCtcSorts(root){
 root.querySelectorAll('[data-ctc-sort]').forEach(block=>{
  if(block.dataset.ctcSortReady==='1')return;
  block.dataset.ctcSortReady='1';
  const bank=block.querySelector('[data-ctc-sort-bank]');
  const items=[...block.querySelectorAll('[data-ctc-item]')];
  const total=items.length;
  if(!total)return;
  const placeBtns=[...block.querySelectorAll('[data-ctc-place]')];
  const checkBtn=block.querySelector('[data-ctc-sort-check]');
  const resetBtn=block.querySelector('[data-ctc-sort-reset]');
  const counter=block.querySelector('[data-ctc-sort-counter]');
  const feedback=block.querySelector('[data-ctc-sort-feedback]');
  let selected=null;
  const placedCount=()=>items.filter(i=>i.dataset.placed).length;
  const paint=()=>{
   const placed=placedCount();
   if(counter)counter.textContent=placed+' of '+total+' sorted';
   placeBtns.forEach(b=>{b.disabled=!selected});
   if(checkBtn)checkBtn.disabled=placed!==total;
  };
  const select=item=>{
   selected=selected===item?null:item;
   items.forEach(i=>{
    i.setAttribute('aria-pressed',i===selected?'true':'false');
    i.classList.toggle('is-selected',i===selected);
   });
   paint();
  };
  items.forEach(item=>item.addEventListener('click',()=>select(item)));
  placeBtns.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(!selected)return;
    const key=btn.dataset.ctcPlace;
    const list=block.querySelector('[data-ctc-bucket="'+key+'"] [data-ctc-bucket-list]');
    if(!list)return;
    const li=selected.closest('li')||selected;
    selected.dataset.placed=key;
    selected.classList.remove('is-correct','is-wrong');
    selected.querySelector('.ctc-sort-result')?.remove();
    selected.querySelector('.ctc-sort-why')?.remove();
    list.appendChild(li);
    const moved=selected;
    select(selected);
    ctcFocus(moved);
    ctcClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let right=0;
   items.forEach(item=>{
    const ok=item.dataset.placed===item.dataset.bucket;
    item.classList.toggle('is-correct',ok);
    item.classList.toggle('is-wrong',!ok);
    let tag=item.querySelector('.ctc-sort-result');
    if(!tag){tag=document.createElement('span');tag.className='ctc-sort-result';item.appendChild(tag)}
    tag.textContent=ok?'\u2713 Correct level':'\u2715 Wrong level';
    let why=item.querySelector('.ctc-sort-why');
    if(!why){why=document.createElement('span');why.className='ctc-sort-why';item.appendChild(why)}
    why.textContent=item.dataset.explain||'';
    if(ok)right+=1;
   });
   ctcSay(feedback,right===total?'good':'bad',right+' of '+total+' are at the right level.',
    right===total?(block.dataset.ctcSortPass||'Every item is sorted correctly. Each card now shows why.')
     :'Each card now shows the reason. Reset and try the ones you missed again \u2014 and when an item could belong to more than one level, the answer depends on how it is used.');
  });
  resetBtn?.addEventListener('click',()=>{
   items.forEach(item=>{
    delete item.dataset.placed;
    item.classList.remove('is-correct','is-wrong','is-selected');
    item.setAttribute('aria-pressed','false');
    item.querySelector('.ctc-sort-result')?.remove();
    item.querySelector('.ctc-sort-why')?.remove();
    if(bank)bank.appendChild(item.closest('li')||item);
   });
   selected=null;
   ctcClear(feedback);
   paint();
   ctcFocus(items[0]);
  });
  paint();
 });
}
/* Chain-of-infection transmission breaker: pick the action that breaks each link. */
function wireCtcChains(root){
 root.querySelectorAll('[data-ctc-chain]').forEach(block=>{
  if(block.dataset.ctcChainReady==='1')return;
  block.dataset.ctcChainReady='1';
  const links=[...block.querySelectorAll('[data-ctc-link]')];
  const total=links.length;
  if(!total)return;
  const counter=block.querySelector('[data-ctc-chain-counter]');
  const bar=block.querySelector('[data-ctc-chain-bar]');
  const feedback=block.querySelector('[data-ctc-chain-feedback]');
  const panels=[...block.querySelectorAll('[data-ctc-link-panel]')];
  const resetBtn=block.querySelector('[data-ctc-chain-reset]');
  const done=block.querySelector('[data-ctc-chain-done]');
  const broken=new Set();
  const word=block.dataset.ctcChainWord||'resolved';
  const stateOpen=block.dataset.ctcChainStateOpen||'open';
  const stateDone=block.dataset.ctcChainStateDone||'\u2713 answered';
  const badLead=block.dataset.ctcChainBad||'\u2715 Not the right choice here.';
  const goodLead=block.dataset.ctcChainGood||'\u2713 Correct.';
  let openIdx=-1;
  const paint=()=>{
   links.forEach((l,i)=>{
    l.classList.toggle('is-broken',broken.has(i));
    l.classList.toggle('is-open',i===openIdx);
    l.setAttribute('aria-expanded',i===openIdx?'true':'false');
    const st=l.querySelector('.ctc-link-state');
    if(st)st.textContent=broken.has(i)?stateDone:stateOpen;
   });
   panels.forEach((p,i)=>{p.hidden=i!==openIdx});
   if(counter)counter.textContent=broken.size+' of '+total+' '+word;
   if(bar)bar.style.width=Math.round((broken.size/total)*100)+'%';
   if(done)done.hidden=broken.size<total;
  };
  links.forEach((link,i)=>{
   link.addEventListener('click',()=>{
    openIdx=openIdx===i?-1:i;
    paint();
    if(openIdx===i&&panels[i]){panels[i].setAttribute('tabindex','-1');ctcFocus(panels[i])}
   });
  });
  panels.forEach((panel,i)=>{
   const opts=[...panel.querySelectorAll('[data-ctc-break]')];
   opts.forEach(btn=>{
    btn.addEventListener('click',()=>{
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      btn.disabled=true;
      ctcSay(feedback,'bad',badLead,btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     opts.forEach(b=>{b.disabled=true});
     broken.add(i);
     ctcSay(feedback,'good',goodLead,btn.dataset.explain||'');
     paint();
     if(broken.size===total&&done){done.setAttribute('tabindex','-1');ctcFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   broken.clear();openIdx=-1;
   panels.forEach(p=>p.querySelectorAll('[data-ctc-break]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong')}));
   ctcClear(feedback);
   paint();
   ctcFocus(links[0]);
  });
  paint();
 });
}
/* Audits: product-label / dilution / contact-time audit, surface maps, contamination spotting. */
function wireCtcAudits(root){
 root.querySelectorAll('[data-ctc-audit]').forEach(block=>{
  if(block.dataset.ctcAuditReady==='1')return;
  block.dataset.ctcAuditReady='1';
  const rows=[...block.querySelectorAll('[data-ctc-row]')];
  const total=rows.length;
  if(!total)return;
  const targets=rows.filter(r=>r.dataset.flag==='1').length;
  const checkBtn=block.querySelector('[data-ctc-audit-check]');
  const resetBtn=block.querySelector('[data-ctc-audit-reset]');
  const counter=block.querySelector('[data-ctc-audit-counter]');
  const feedback=block.querySelector('[data-ctc-audit-feedback]');
  const flagWord=block.dataset.ctcAuditWord||'flagged';
  const paint=()=>{
   const flagged=rows.filter(r=>r.getAttribute('aria-pressed')==='true').length;
   if(counter)counter.textContent=flagged+' of '+total+' '+flagWord+' \u2014 '+targets+' need attention';
  };
  rows.forEach(row=>{
   row.addEventListener('click',()=>{
    if(row.disabled)return;
    const on=row.getAttribute('aria-pressed')==='true';
    row.setAttribute('aria-pressed',on?'false':'true');
    row.classList.toggle('is-flagged',!on);
    ctcClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let found=0,missed=0,wrong=0;
   rows.forEach(row=>{
    const flagged=row.getAttribute('aria-pressed')==='true';
    const bad=row.dataset.flag==='1';
    row.classList.remove('is-correct','is-wrong','is-missed');
    let tag=row.querySelector('.ctc-audit-result');
    if(!tag){tag=document.createElement('span');tag.className='ctc-audit-result';row.appendChild(tag)}
    if(bad&&flagged){found+=1;row.classList.add('is-correct');tag.textContent='\u2713 Correctly flagged \u2014 '+(row.dataset.explain||'')}
    else if(bad&&!flagged){missed+=1;row.classList.add('is-missed');tag.textContent='\u2715 Missed \u2014 '+(row.dataset.explain||'')}
    else if(!bad&&flagged){wrong+=1;row.classList.add('is-wrong');tag.textContent='\u2715 This one is acceptable \u2014 '+(row.dataset.explain||'')}
    else{tag.textContent='\u2713 Acceptable \u2014 '+(row.dataset.explain||'')}
   });
   const clean=found===targets&&wrong===0;
   ctcSay(feedback,clean?'good':'bad',
    'You found '+found+' of '+targets+(wrong?' and flagged '+wrong+' that were acceptable.':'.'),
    clean?(block.dataset.ctcAuditPass||'Stop and correct every flagged item before the next Pet. If you are unsure whether something is clean or sterile, stop and ask.')
     :'Read the reason on each line, reset, and audit again.');
  });
  resetBtn?.addEventListener('click',()=>{
   rows.forEach(row=>{
    row.setAttribute('aria-pressed','false');
    row.classList.remove('is-flagged','is-correct','is-wrong','is-missed');
    row.querySelector('.ctc-audit-result')?.remove();
   });
   ctcClear(feedback);
   paint();
   ctcFocus(rows[0]);
  });
  paint();
 });
}
/* Ordered sequences: exam-room reset, instrument processing, PPE donning/doffing, Pet skin prep. */
function wireCtcSequences(root){
 root.querySelectorAll('[data-ctc-seq]').forEach(block=>{
  if(block.dataset.ctcSeqReady==='1')return;
  block.dataset.ctcSeqReady='1';
  const steps=[...block.querySelectorAll('[data-ctc-seq-step]')];
  const total=steps.length;
  if(!total)return;
  const track=block.querySelector('[data-ctc-seq-track]');
  const counter=block.querySelector('[data-ctc-seq-counter]');
  const feedback=block.querySelector('[data-ctc-seq-feedback]');
  const resetBtn=block.querySelector('[data-ctc-seq-reset]');
  const done=block.querySelector('[data-ctc-seq-done]');
  let placed=0;
  const paint=()=>{
   if(counter)counter.textContent=placed+' of '+total+' steps in order';
   if(done)done.hidden=placed<total;
  };
  steps.forEach(step=>{
   step.addEventListener('click',()=>{
    if(step.disabled)return;
    const order=+step.dataset.ctcSeqStep;
    if(order!==placed+1){
     ctcSay(feedback,'bad','\u2715 Not that step yet.',step.dataset.wrong||'That step comes later in this sequence.');
     step.classList.add('is-wrong');
     window.setTimeout(()=>step.classList.remove('is-wrong'),ctcReduced()?0:700);
     return;
    }
    placed+=1;
    step.disabled=true;
    step.classList.add('is-placed');
    if(track){
     const li=document.createElement('li');
     li.className='ctc-seq-track-item';
     const n=document.createElement('span');
     n.className='ctc-seq-track-num';
     n.textContent=String(placed);
     const t=document.createElement('span');
     t.textContent=step.dataset.label||step.textContent.trim();
     li.appendChild(n);li.appendChild(t);
     track.appendChild(li);
    }
    ctcSay(feedback,'good','\u2713 Step '+placed+' placed.',step.dataset.explain||'');
    paint();
    if(placed===total&&done){done.setAttribute('tabindex','-1');ctcFocus(done)}
   });
  });
  resetBtn?.addEventListener('click',()=>{
   placed=0;
   steps.forEach(s=>{s.disabled=false;s.classList.remove('is-placed','is-wrong')});
   if(track)track.innerHTML='';
   ctcClear(feedback);
   paint();
   ctcFocus(steps[0]);
  });
  paint();
 });
}
/* Builders: hand-hygiene decision path, PPE selection, isolation doorway checklist. */
function wireCtcBuilders(root){
 root.querySelectorAll('[data-ctc-builder]').forEach(block=>{
  if(block.dataset.ctcBuilderReady==='1')return;
  block.dataset.ctcBuilderReady='1';
  const parts=[...block.querySelectorAll('[data-ctc-part]')];
  const total=parts.length;
  if(!total)return;
  const out=block.querySelector('[data-ctc-out]');
  const counter=block.querySelector('[data-ctc-builder-counter]');
  const feedback=block.querySelector('[data-ctc-builder-feedback]');
  const done=block.querySelector('[data-ctc-builder-done]');
  const resetBtn=block.querySelector('[data-ctc-builder-reset]');
  const empty=block.querySelector('[data-ctc-out-empty]');
  let cur=0;
  const paint=focusPart=>{
   parts.forEach((p,i)=>{p.hidden=i!==cur||cur>=total});
   if(counter)counter.textContent=cur>=total?'Complete \u2014 '+total+' of '+total+' steps chosen':'Step '+(cur+1)+' of '+total;
   if(done)done.hidden=cur<total;
   if(empty)empty.hidden=cur>0;
   block.classList.toggle('is-complete',cur>=total);
   if(focusPart&&cur<total){
    const h=parts[cur].querySelector('.ctc-part-label');
    if(h){h.setAttribute('tabindex','-1');ctcFocus(h)}
   }
  };
  parts.forEach((part,i)=>{
   part.querySelectorAll('[data-ctc-bopt]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(i!==cur)return;
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      ctcSay(feedback,'bad','\u2715 Try another option.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     ctcPush(out,btn.dataset.line||btn.textContent.trim());
     ctcSay(feedback,'good','\u2713 Added.',btn.dataset.explain||'');
     cur+=1;
     paint(cur<total);
     if(cur>=total&&done){done.setAttribute('tabindex','-1');ctcFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   cur=0;
   if(out)out.innerHTML='';
   parts.forEach(p=>p.querySelectorAll('[data-ctc-bopt]').forEach(b=>b.classList.remove('is-correct','is-wrong')));
   ctcClear(feedback);
   paint(true);
  });
  paint(false);
 });
}
/* Branching cases: isolation entry/exit, catheter-site contamination, surgical break. */
function wireCtcBranches(root){
 root.querySelectorAll('[data-ctc-branch]').forEach(block=>{
  if(block.dataset.ctcBranchReady==='1')return;
  block.dataset.ctcBranchReady='1';
  const stages=[...block.querySelectorAll('[data-ctc-stage]')];
  const total=stages.length;
  if(!total)return;
  const counter=block.querySelector('[data-ctc-branch-counter]');
  const bar=block.querySelector('[data-ctc-branch-bar]');
  const feedback=block.querySelector('[data-ctc-branch-feedback]');
  const log=block.querySelector('[data-ctc-branch-log]');
  const done=block.querySelector('[data-ctc-branch-done]');
  const resetBtn=block.querySelector('[data-ctc-branch-reset]');
  let cur=0;
  const paint=focusStage=>{
   stages.forEach((s,i)=>{s.hidden=i!==cur||cur>=total});
   if(counter)counter.textContent=cur>=total?'Complete \u2014 all '+total+' decisions made':'Decision '+(cur+1)+' of '+total;
   if(bar)bar.style.width=Math.round((Math.min(cur,total)/total)*100)+'%';
   if(done)done.hidden=cur<total;
   if(focusStage&&cur<total){
    const h=stages[cur].querySelector('.ctc-stage-title');
    if(h){h.setAttribute('tabindex','-1');ctcFocus(h)}
   }
  };
  stages.forEach((stage,i)=>{
   stage.querySelectorAll('[data-ctc-choice]').forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(i!==cur)return;
     const correct=btn.dataset.correct==='1';
     if(!correct){
      btn.classList.add('is-wrong');
      btn.disabled=true;
      ctcSay(feedback,'bad','\u2715 That is not the safe next action.',btn.dataset.explain||'');
      return;
     }
     btn.classList.add('is-correct');
     stage.querySelectorAll('[data-ctc-choice]').forEach(b=>{b.disabled=true});
     ctcSay(feedback,'good','\u2713 Safe action.',btn.dataset.explain||'');
     ctcPush(log,btn.dataset.line||btn.textContent.trim());
     cur+=1;
     paint(cur<total);
     if(cur>=total&&done){done.setAttribute('tabindex','-1');ctcFocus(done)}
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   cur=0;
   if(log)log.innerHTML='';
   stages.forEach(s=>s.querySelectorAll('[data-ctc-choice]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong')}));
   ctcClear(feedback);
   paint(true);
  });
  paint(false);
 });
}
/* Sterile field: open packages in the safe way, then spot contamination zones on the field map. */
function wireCtcFields(root){
 root.querySelectorAll('[data-ctc-field]').forEach(block=>{
  if(block.dataset.ctcFieldReady==='1')return;
  block.dataset.ctcFieldReady='1';
  const zones=[...block.querySelectorAll('[data-ctc-zone]')];
  const total=zones.length;
  if(!total)return;
  const targets=zones.filter(z=>z.dataset.contaminated==='1').length;
  const counter=block.querySelector('[data-ctc-field-counter]');
  const feedback=block.querySelector('[data-ctc-field-feedback]');
  const checkBtn=block.querySelector('[data-ctc-field-check]');
  const resetBtn=block.querySelector('[data-ctc-field-reset]');
  const done=block.querySelector('[data-ctc-field-done]');
  const paint=()=>{
   const marked=zones.filter(z=>z.getAttribute('aria-pressed')==='true').length;
   if(counter)counter.textContent=marked+' zone'+(marked===1?'':'s')+' marked contaminated of '+total+' \u2014 '+targets+' are contaminated';
  };
  zones.forEach(zone=>{
   zone.addEventListener('click',()=>{
    const on=zone.getAttribute('aria-pressed')==='true';
    zone.setAttribute('aria-pressed',on?'false':'true');
    zone.classList.toggle('is-marked',!on);
    const st=zone.querySelector('.ctc-zone-state');
    if(st)st.textContent=on?'unmarked':'marked contaminated';
    ctcClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let found=0,wrong=0;
   zones.forEach(zone=>{
    const marked=zone.getAttribute('aria-pressed')==='true';
    const bad=zone.dataset.contaminated==='1';
    zone.classList.remove('is-correct','is-wrong','is-missed');
    let tag=zone.querySelector('.ctc-zone-result');
    if(!tag){tag=document.createElement('span');tag.className='ctc-zone-result';zone.appendChild(tag)}
    if(bad&&marked){found+=1;zone.classList.add('is-correct');tag.textContent='\u2713 Contaminated \u2014 '+(zone.dataset.explain||'')}
    else if(bad&&!marked){zone.classList.add('is-missed');tag.textContent='\u2715 Missed contaminated zone \u2014 '+(zone.dataset.explain||'')}
    else if(!bad&&marked){wrong+=1;zone.classList.add('is-wrong');tag.textContent='\u2715 This zone is sterile \u2014 '+(zone.dataset.explain||'')}
    else{tag.textContent='\u2713 Sterile \u2014 '+(zone.dataset.explain||'')}
   });
   const clean=found===targets&&wrong===0;
   ctcSay(feedback,clean?'good':'bad','You identified '+found+' of '+targets+' contaminated zones'+(wrong?' and marked '+wrong+' sterile zone'+(wrong===1?'':'s')+' by mistake.':'.'),
    clean?'Sterile touches sterile. Anything else is contaminated and is replaced or corrected per protocol.'
     :'Read each zone reason, reset, and try again.');
   if(done)done.hidden=!clean;
   if(clean&&done){done.setAttribute('tabindex','-1');ctcFocus(done)}
  });
  resetBtn?.addEventListener('click',()=>{
   zones.forEach(zone=>{
    zone.setAttribute('aria-pressed','false');
    zone.classList.remove('is-marked','is-correct','is-wrong','is-missed');
    zone.querySelector('.ctc-zone-result')?.remove();
    const st=zone.querySelector('.ctc-zone-state');
    if(st)st.textContent='unmarked';
   });
   if(done)done.hidden=true;
   ctcClear(feedback);
   paint();
   ctcFocus(zones[0]);
  });
  paint();
 });
}
/* Progressive recap. */
function wireCtcRecaps(root){
 root.querySelectorAll('[data-ctc-recap]').forEach(block=>{
  if(block.dataset.ctcRecapReady==='1')return;
  block.dataset.ctcRecapReady='1';
  const items=[...block.querySelectorAll('[data-ctc-recap-item]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-ctc-recap-counter]');
  const bar=block.querySelector('[data-ctc-recap-bar]');
  const nextBtn=block.querySelector('[data-ctc-recap-next]');
  const prevBtn=block.querySelector('[data-ctc-recap-prev]');
  const resetBtn=block.querySelector('[data-ctc-recap-reset]');
  const done=block.querySelector('[data-ctc-recap-done]');
  let shown=0;
  const paint=focusIdx=>{
   items.forEach((it,i)=>{it.hidden=i>=shown});
   if(counter)counter.textContent=shown+' of '+total+' recap points revealed';
   if(bar)bar.style.width=Math.round((shown/total)*100)+'%';
   if(prevBtn)prevBtn.disabled=shown===0;
   if(nextBtn){
    nextBtn.disabled=shown>=total;
    nextBtn.textContent=shown===0?'Reveal the first point':shown>=total?'All points revealed':'Reveal the next point';
   }
   if(done)done.hidden=shown<total;
   if(typeof focusIdx==='number'&&items[focusIdx]){items[focusIdx].setAttribute('tabindex','-1');ctcFocus(items[focusIdx])}
  };
  nextBtn?.addEventListener('click',()=>{if(shown>=total)return;shown+=1;paint(shown-1)});
  prevBtn?.addEventListener('click',()=>{if(shown<=0)return;shown-=1;paint()});
  resetBtn?.addEventListener('click',()=>{shown=0;paint();ctcFocus(nextBtn)});
  paint();
 });
}
/* Ungraded self-check list. */
function wireCtcChecklists(root){
 root.querySelectorAll('[data-ctc-checklist]').forEach(block=>{
  if(block.dataset.ctcChecklistReady==='1')return;
  block.dataset.ctcChecklistReady='1';
  const boxes=[...block.querySelectorAll('input[type="checkbox"]')];
  const total=boxes.length;
  if(!total)return;
  const counter=block.querySelector('[data-ctc-checklist-counter]');
  const bar=block.querySelector('[data-ctc-checklist-bar]');
  const feedback=block.querySelector('[data-ctc-checklist-feedback]');
  const resetBtn=block.querySelector('[data-ctc-checklist-reset]');
  const paint=()=>{
   const n=boxes.filter(b=>b.checked).length;
   if(counter)counter.textContent=n+' of '+total+' ready for observation';
   if(bar)bar.style.width=Math.round((n/total)*100)+'%';
   if(n===total)ctcSay(feedback,'good','\u2713 All '+total+' statements checked.','Ask your DVM, RVT, or lead PetNurse to observe each item in practice. Self-assessment does not replace observed validation, and this checklist is not scored.');
   else ctcClear(feedback);
  };
  boxes.forEach(b=>b.addEventListener('change',paint));
  resetBtn?.addEventListener('click',()=>{boxes.forEach(b=>{b.checked=false});paint();ctcFocus(boxes[0])});
  paint();
 });
}
/* Printable one-page job aid. */
function wireCtcPrint(root){
 root.querySelectorAll('[data-ctc-print]').forEach(btn=>{
  if(btn.dataset.ctcPrintReady==='1')return;
  btn.dataset.ctcPrintReady='1';
  const status=root.querySelector('[data-ctc-print-status]');
  btn.addEventListener('click',()=>{
   const source=document.getElementById(btn.dataset.ctcPrint);
   if(!source){if(status)status.textContent='The job aid could not be found on this page.';return}
   document.getElementById('ctcPrintSheet')?.remove();
   const sheet=document.createElement('div');
   sheet.id='ctcPrintSheet';
   sheet.className='ctc-print-sheet';
   sheet.setAttribute('aria-hidden','true');
   sheet.appendChild(source.cloneNode(true));
   document.body.appendChild(sheet);
   document.documentElement.classList.add('ctc-printing');
   if(status)status.textContent='Print dialog opened. The one-page CLEAR LINES job aid prints on its own, without the rest of the app.';
   const cleanup=()=>{
    document.documentElement.classList.remove('ctc-printing');
    document.getElementById('ctcPrintSheet')?.remove();
    window.removeEventListener('afterprint',cleanup);
   };
   window.addEventListener('afterprint',cleanup);
   window.setTimeout(()=>{
    try{window.print()}catch(e){if(status)status.textContent='This browser blocked printing. Use your browser menu: File then Print.'}
    window.setTimeout(cleanup,1500);
   },ctcReduced()?0:60);
  });
 });
}
/* Option-level explanations on the shared quiz engine. The engine renders one explanation per
   question; this lesson appends why the chosen option is right or wrong and why each alternative
   is not appropriate. Scoped to this lesson: it only runs when the marker element is present. */
function wireCtcOptionExplanations(root){
 const marker=root.querySelector('[data-ctc-optexp]');
 if(!marker||marker.dataset.ctcOptexpReady==='1')return;
 marker.dataset.ctcOptexpReady='1';
 let map=[];
 try{map=JSON.parse(marker.dataset.ctcOptexp||'[]')}catch(e){map=[]}
 const container=root.querySelector('#l2QuizContainer');
 if(!container||!map.length)return;
 const build=()=>{
  Object.keys(quizAnswers).forEach(key=>{
   const qi=+key;
   const entry=map[qi];
   if(!entry)return;
   const host=document.querySelector('#l2fb-'+qi);
   if(!host||!host.innerHTML.trim()||host.querySelector('[data-ctc-optexp-panel]'))return;
   const answer=quizAnswers[key];
   const chosen=typeof answer?.oi==='number'?answer.oi:null;
   const panel=document.createElement('div');
   panel.className='ctc-optexp';
   panel.setAttribute('data-ctc-optexp-panel','');
   if(chosen!==null&&entry.options[chosen]){
    const mine=document.createElement('p');
    mine.className='ctc-optexp-mine';
    const lead=document.createElement('strong');
    const isRight=chosen===entry.correct;
    lead.textContent=(isRight?'\u2713 Your answer was correct \u2014 ':'\u2715 Your answer was not correct \u2014 ')+entry.options[chosen].label+': ';
    mine.appendChild(lead);
    mine.appendChild(document.createTextNode(entry.options[chosen].why));
    panel.appendChild(mine);
    if(!isRight){
     const right=document.createElement('p');
     right.className='ctc-optexp-right';
     const rl=document.createElement('strong');
     rl.textContent='\u2713 The correct answer is '+entry.options[entry.correct].label+': ';
     right.appendChild(rl);
     right.appendChild(document.createTextNode(entry.options[entry.correct].why));
     panel.appendChild(right);
    }
   }
   const head=document.createElement('p');
   head.className='ctc-optexp-head';
   head.textContent='Why the other options are not appropriate';
   panel.appendChild(head);
   const ul=document.createElement('ul');
   entry.options.forEach((opt,idx)=>{
    if(idx===chosen)return;
    const li=document.createElement('li');
    const tag=document.createElement('strong');
    tag.textContent=(idx===entry.correct?'\u2713 ':'\u2715 ')+opt.label+': ';
    li.appendChild(tag);
    li.appendChild(document.createTextNode(opt.why));
    if(idx===entry.correct)li.className='is-correct';
    ul.appendChild(li);
   });
   panel.appendChild(ul);
   host.appendChild(panel);
  });
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(container,{childList:true,subtree:true});
 build();
}
/* Knowledge-check remediation: names the critical catheter-care domains missed. */
function wireCtcRemediation(root){
 const marker=root.querySelector('[data-ctc-remediation]');
 if(!marker||marker.dataset.ctcRemediationReady==='1')return;
 marker.dataset.ctcRemediationReady='1';
 let map=[];
 try{map=JSON.parse(marker.dataset.ctcRemediation||'[]')}catch(e){map=[]}
 const result=root.querySelector('#l2QuizResult');
 if(!result)return;
 const finishLabel=()=>{
  const box=result.querySelector('.feedback-box');
  const btn=result.querySelector('#l2CloseModuleModal');
  if(!box||!btn)return;
  if(/marked complete/i.test(box.textContent||'')&&btn.textContent!=='Finish lesson'){
   btn.textContent='Finish lesson';
   btn.setAttribute('aria-label','Finish Catheter Care and return to the curriculum');
  }
 };
 const build=()=>{
  if(!document.body.contains(result)){observer.disconnect();return}
  if(!result.innerHTML.trim())return;
  finishLabel();
  if(result.querySelector('[data-ctc-remediation-panel]'))return;
  const missed=[];
  Object.keys(quizAnswers).forEach(key=>{
   const a=quizAnswers[key];
   if(a&&a.correct===false&&map[+key])missed.push(map[+key]);
  });
  const panel=document.createElement('section');
  panel.className='ctc-remediation';
  panel.setAttribute('data-ctc-remediation-panel','');
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  const h=document.createElement('h3');
  const body=document.createElement('p');
  if(!missed.length){
   panel.classList.add('is-clear');
   h.textContent='No critical domain gaps on this attempt';
   body.textContent='You answered every item correctly across all six critical catheter-care domains: clean in and aseptic access, IV site assessment and escalation, order verification and line tracing, urinary closed drainage, contamination and disconnection response, and hazardous-drug, sharps and communication boundaries. Keep the CLEAR LINES job aid where you work.';
   panel.appendChild(h);panel.appendChild(body);
  }else{
   const critical=missed.filter(m=>m.critical);
   panel.classList.toggle('is-critical',critical.length>0);
   h.textContent=critical.length
    ?'Required remediation \u2014 '+critical.length+' critical domain'+(critical.length===1?'':'s')+' missed'
    :'Recommended review \u2014 '+missed.length+' area'+(missed.length===1?'':'s')+' to revisit';
   body.textContent=critical.length
    ?'Hannah requires remediation before you perform these tasks unsupervised: re-open the modules listed below, repeat the required scenarios, then retake the knowledge check and ask your DVM, RVT, or lead PetNurse to observe the workflow.'
    :'Re-open the modules listed below and repeat the matching scenarios before your next shift.';
   panel.appendChild(h);panel.appendChild(body);
   const ul=document.createElement('ul');
   ul.className='ctc-remediation-list';
   const seen=new Set();
   missed.forEach(m=>{
    if(seen.has(m.domain))return;
    seen.add(m.domain);
    const li=document.createElement('li');
    if(m.critical)li.className='is-critical';
    const strong=document.createElement('strong');
    strong.textContent=(m.critical?'Critical \u2022 ':'')+m.domain;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(' \u2014 revisit '+m.module+'. '+m.action));
    ul.appendChild(li);
   });
   panel.appendChild(ul);
  }
  result.appendChild(panel);
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(result,{childList:true,subtree:true});
 build();
}
/* Hannah video placeholder: accessible disclosure for purpose, shot list and transcript status.
   No <video> element is created, so there is never a broken player. */
function wireCtcVideos(root){
 root.querySelectorAll('[data-ctc-video]').forEach(block=>{
  if(block.dataset.ctcVideoReady==='1')return;
  block.dataset.ctcVideoReady='1';
  const toggles=[...block.querySelectorAll('[data-ctc-video-toggle]')];
  const status=block.querySelector('[data-ctc-video-status]');
  const viewed=new Set();
  toggles.forEach((btn,i)=>{
   const panel=block.querySelector('#'+btn.getAttribute('aria-controls'));
   if(!panel)return;
   panel.hidden=true;
   btn.setAttribute('aria-expanded','false');
   btn.addEventListener('click',()=>{
    const open=btn.getAttribute('aria-expanded')==='true';
    btn.setAttribute('aria-expanded',open?'false':'true');
    panel.hidden=open;
    btn.classList.toggle('is-open',!open);
    if(!open){viewed.add(i);panel.setAttribute('tabindex','-1');ctcFocus(panel)}
    if(status)status.textContent=viewed.size+' of '+toggles.length+' production details open for this placeholder.';
   });
  });
  if(status)status.textContent='0 of '+toggles.length+' production details open for this placeholder.';
 });
}
/* Select all that apply: multi-select with per-option reasoning and an explicit check step. */
function wireCtcMultis(root){
 root.querySelectorAll('[data-ctc-multi]').forEach(block=>{
  if(block.dataset.ctcMultiReady==='1')return;
  block.dataset.ctcMultiReady='1';
  const opts=[...block.querySelectorAll('[data-ctc-multi-opt]')];
  const checkBtn=block.querySelector('[data-ctc-multi-check]');
  const resetBtn=block.querySelector('[data-ctc-multi-reset]');
  const counter=block.querySelector('[data-ctc-multi-counter]');
  const fb=block.querySelector('[data-ctc-fb]');
  const done=block.querySelector('[data-ctc-done]');
  const total=opts.filter(o=>o.dataset.correct==='1').length;
  if(!opts.length)return;
  const paint=()=>{
   const picked=opts.filter(o=>o.getAttribute('aria-pressed')==='true').length;
   if(counter)counter.textContent=picked+' selected. '+total+' of these findings belong in the answer.';
   if(checkBtn)checkBtn.disabled=picked===0;
  };
  opts.forEach(btn=>{
   btn.setAttribute('aria-pressed','false');
   btn.addEventListener('click',()=>{
    if(btn.disabled)return;
    btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')==='true'?'false':'true');
    btn.classList.toggle('is-picked',btn.getAttribute('aria-pressed')==='true');
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let hit=0,miss=0,extra=0;
   opts.forEach(o=>{
    const picked=o.getAttribute('aria-pressed')==='true';
    const should=o.dataset.correct==='1';
    o.disabled=true;
    if(picked&&should){hit++;o.classList.add('is-correct')}
    else if(!picked&&should){miss++;o.classList.add('is-missed')}
    else if(picked&&!should){extra++;o.classList.add('is-wrong')}
    const note=o.parentElement.querySelector('[data-ctc-multi-why]');
    if(note){note.hidden=false;note.textContent=(should?'\u2713 Belongs in the answer \u2014 ':'\u2715 Does not belong \u2014 ')+(o.dataset.explain||'')}
   });
   const perfect=hit===total&&extra===0;
   ctcSay(fb,perfect?'good':'bad',
    perfect?'\u2713 You selected all '+total+' and nothing extra.':'\u2715 Not the full set yet.',
    perfect?'':'You found '+hit+' of '+total+(miss?', missed '+miss:'')+(extra?', and selected '+extra+(extra===1?' that does not belong':' that do not belong'):'')+'. Read each line below.');
   if(done&&perfect){done.hidden=false;done.setAttribute('tabindex','-1');ctcFocus(done)}
   if(checkBtn)checkBtn.disabled=true;
  });
  resetBtn?.addEventListener('click',()=>{
   opts.forEach(o=>{
    o.disabled=false;
    o.setAttribute('aria-pressed','false');
    o.classList.remove('is-picked','is-correct','is-wrong','is-missed');
    const note=o.parentElement.querySelector('[data-ctc-multi-why]');
    if(note){note.hidden=true;note.textContent=''}
   });
   ctcClear(fb);
   if(done)done.hidden=true;
   paint();
   ctcFocus(opts[0]);
  });
  paint();
 });
}
/* Matching: pick an observation, then pick its first action. Buttons only, no drag-and-drop. */
function wireCtcPairs(root){
 root.querySelectorAll('[data-ctc-pair]').forEach(block=>{
  if(block.dataset.ctcPairReady==='1')return;
  block.dataset.ctcPairReady='1';
  const lefts=[...block.querySelectorAll('[data-ctc-pair-left]')];
  const rights=[...block.querySelectorAll('[data-ctc-pair-right]')];
  const counter=block.querySelector('[data-ctc-pair-counter]');
  const fb=block.querySelector('[data-ctc-fb]');
  const done=block.querySelector('[data-ctc-done]');
  const resetBtn=block.querySelector('[data-ctc-pair-reset]');
  const total=lefts.length;
  if(!total||!rights.length)return;
  let sel=null,matched=0;
  const paint=()=>{
   if(counter)counter.textContent=matched+' of '+total+' matched.'+(sel?' Now choose the first action for the selected observation.':' Select an observation to begin.');
  };
  const clearSel=()=>{lefts.forEach(l=>{l.setAttribute('aria-pressed','false');l.classList.remove('is-picked')});sel=null};
  lefts.forEach(l=>{
   l.setAttribute('aria-pressed','false');
   l.addEventListener('click',()=>{
    if(l.disabled)return;
    const was=l.getAttribute('aria-pressed')==='true';
    clearSel();
    if(!was){l.setAttribute('aria-pressed','true');l.classList.add('is-picked');sel=l}
    paint();
   });
  });
  rights.forEach(r=>{
   r.addEventListener('click',()=>{
    if(!sel){ctcSay(fb,'bad','\u2715 Select an observation first.','Choose one observation on the left, then choose the first action.');return}
    if(r.dataset.pairKey===sel.dataset.pairKey){
     matched++;
     sel.disabled=true;
     sel.classList.remove('is-picked');
     sel.classList.add('is-correct');
     const slot=sel.parentElement.querySelector('[data-ctc-pair-slot]');
     if(slot){slot.hidden=false;slot.textContent=(r.dataset.short||r.textContent.trim())+' \u2014 '+(r.dataset.explain||'')}
     ctcSay(fb,'good','\u2713 Correct match.',sel.dataset.explain||'');
     clearSel();
     if(matched===total&&done){done.hidden=false;done.setAttribute('tabindex','-1');ctcFocus(done)}
    }else{
     ctcSay(fb,'bad','\u2715 That is not the first action for this observation.',r.dataset.explain||'');
    }
    paint();
   });
  });
  resetBtn?.addEventListener('click',()=>{
   matched=0;
   lefts.forEach(l=>{
    l.disabled=false;
    l.classList.remove('is-correct','is-picked');
    l.setAttribute('aria-pressed','false');
    const slot=l.parentElement.querySelector('[data-ctc-pair-slot]');
    if(slot){slot.hidden=true;slot.textContent=''}
   });
   ctcClear(fb);
   if(done)done.hidden=true;
   sel=null;paint();
   ctcFocus(lefts[0]);
  });
  paint();
 });
}
/* Two-stage recap cases: choose the CLEAR LINES step, then choose the action. */
function wireCtcCases(root){
 root.querySelectorAll('[data-ctc-cases]').forEach(block=>{
  if(block.dataset.ctcCasesReady==='1')return;
  block.dataset.ctcCasesReady='1';
  const cases=[...block.querySelectorAll('[data-ctc-case]')];
  const counter=block.querySelector('[data-ctc-cases-counter]');
  const bar=block.querySelector('[data-ctc-cases-bar]');
  const done=block.querySelector('[data-ctc-done]');
  const restart=block.querySelector('[data-ctc-cases-restart]');
  const total=cases.length;
  if(!total)return;
  let cur=0,cleared=0;
  const paint=focusStem=>{
   cases.forEach((c,i)=>{c.hidden=i!==cur});
   if(counter)counter.textContent='Case '+(cur+1)+' of '+total+'. '+cleared+' completed.';
   if(bar)bar.style.width=Math.round((cleared/total)*100)+'%';
   if(focusStem){const s=cases[cur].querySelector('.ctc-case-stem');if(s){s.setAttribute('tabindex','-1');ctcFocus(s)}}
  };
  cases.forEach((c,idx)=>{
   const stepBtns=[...c.querySelectorAll('[data-ctc-case-step]')];
   const actionWrap=c.querySelector('[data-ctc-case-actions]');
   const actionBtns=[...c.querySelectorAll('[data-ctc-case-action]')];
   const fb=c.querySelector('[data-ctc-fb]');
   const solved=c.querySelector('[data-ctc-case-solved]');
   if(actionWrap)actionWrap.hidden=true;
   stepBtns.forEach(b=>{
    b.addEventListener('click',()=>{
     if(b.disabled)return;
     const ok=b.dataset.correct==='1';
     if(!ok){
      b.classList.add('is-wrong');
      ctcSay(fb,'bad','\u2715 That is not the CLEAR LINES step here.',b.dataset.explain||'');
      return;
     }
     stepBtns.forEach(x=>{x.disabled=true;if(x!==b)x.classList.remove('is-wrong')});
     b.classList.add('is-correct');
     ctcSay(fb,'good','\u2713 Right step.',b.dataset.explain||'');
     if(actionWrap){
      actionWrap.hidden=false;
      const h=actionWrap.querySelector('.ctc-case-substep');
      if(h){h.setAttribute('tabindex','-1');ctcFocus(h)}
     }
    });
   });
   actionBtns.forEach(b=>{
    b.addEventListener('click',()=>{
     if(b.disabled)return;
     const ok=b.dataset.correct==='1';
     if(!ok){
      b.classList.add('is-wrong');
      ctcSay(fb,'bad','\u2715 Not the safe action.',b.dataset.explain||'');
      return;
     }
     actionBtns.forEach(x=>{x.disabled=true});
     b.classList.add('is-correct');
     ctcSay(fb,'good','\u2713 Safe action.',b.dataset.explain||'');
     if(solved)solved.hidden=false;
     cleared++;
     if(cur<total-1){cur+=1;paint(true)}
     else{
      paint(false);
      if(done){done.hidden=false;done.setAttribute('tabindex','-1');ctcFocus(done)}
     }
    });
   });
  });
  restart?.addEventListener('click',()=>{
   cur=0;cleared=0;
   cases.forEach(c=>{
    c.querySelectorAll('[data-ctc-case-step],[data-ctc-case-action]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong')});
    const aw=c.querySelector('[data-ctc-case-actions]');if(aw)aw.hidden=true;
    const sv=c.querySelector('[data-ctc-case-solved]');if(sv)sv.hidden=true;
    ctcClear(c.querySelector('[data-ctc-fb]'));
   });
   if(done)done.hidden=true;
   paint(true);
  });
  paint(false);
 });
}

/* ---- Clinical Diagnostics — Laboratory Procedures interactions ---- */
function lpReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function lpFocus(el){if(el)el.focus({preventScroll:lpReduced()})}
function lpSay(host,tone,lead,body){
 if(!host)return;
 host.hidden=false;
 host.className='lp-feedback is-'+tone;
 host.innerHTML='';
 const p=document.createElement('p');
 const strong=document.createElement('strong');
 strong.textContent=lead;
 p.appendChild(strong);
 if(body)p.appendChild(document.createTextNode(' '+body));
 host.appendChild(p);
}
function lpClear(host){if(!host)return;host.hidden=true;host.innerHTML='';host.className='lp-feedback'}
function wireLaboratoryProceduresWidgets(root){
 if(!root)return;
 wireLpTerms(root);
 wireLpAccordions(root);
 wireLpSequences(root);
 wireLpPairs(root);
 wireLpSorts(root);
 wireLpChecks(root);
 wireLpPlayers(root);
 wireLpPlaceholders(root);
 wireLpAssessmentNote(root);
}
/* Key-term cards: click to reveal the source definition. Mirrors the reveal affordance on the
   source cards while keeping every definition selectable, copyable text. */
function wireLpTerms(root){
 root.querySelectorAll('[data-lp-terms]').forEach(block=>{
  if(block.dataset.lpTermsReady==='1')return;
  block.dataset.lpTermsReady='1';
  const btns=[...block.querySelectorAll('[data-lp-term-btn]')];
  const counter=block.querySelector('[data-lp-terms-counter]');
  const allBtn=block.querySelector('[data-lp-terms-all]');
  const resetBtn=block.querySelector('[data-lp-terms-reset]');
  const total=btns.length;
  if(!total)return;
  const shownCount=()=>btns.filter(b=>b.getAttribute('aria-expanded')==='true').length;
  const paint=()=>{
   const shown=shownCount();
   if(counter)counter.textContent=shown+' of '+total+' key terms revealed';
   if(allBtn)allBtn.textContent=shown===total?'Hide all definitions':'Reveal all definitions';
  };
  const set=(btn,open)=>{
   const body=document.getElementById(btn.getAttribute('aria-controls'));
   btn.setAttribute('aria-expanded',open?'true':'false');
   btn.textContent=open?'Hide':(btn.dataset.lpTermBtn||'Reveal');
   if(body)body.hidden=!open;
   btn.closest('.lp-term')?.classList.toggle('is-open',open);
  };
  btns.forEach(btn=>{
   set(btn,false);
   btn.addEventListener('click',()=>{
    set(btn,btn.getAttribute('aria-expanded')!=='true');
    paint();
   });
  });
  allBtn?.addEventListener('click',()=>{
   const open=shownCount()!==total;
   btns.forEach(b=>set(b,open));
   paint();
  });
  resetBtn?.addEventListener('click',()=>{
   btns.forEach(b=>set(b,false));
   paint();
   lpFocus(btns[0]);
  });
  paint();
 });
}
/* Accordion reading panels: the document's plus/minus rows with a thin orange left rule.
   Native buttons, aria-expanded, and real text in every panel. */
function wireLpAccordions(root){
 root.querySelectorAll('[data-lp-accordion]').forEach(block=>{
  if(block.dataset.lpAccordionReady==='1')return;
  block.dataset.lpAccordionReady='1';
  const btns=[...block.querySelectorAll('[data-lp-acc-btn]')];
  const counter=block.querySelector('[data-lp-acc-counter]');
  const allBtn=block.querySelector('[data-lp-acc-all]');
  const total=btns.length;
  if(!total)return;
  const openCount=()=>btns.filter(b=>b.getAttribute('aria-expanded')==='true').length;
  const paint=()=>{
   const open=openCount();
   if(counter)counter.textContent=open+' of '+total+' sections open';
   if(allBtn)allBtn.textContent=open===total?'Collapse all sections':'Expand all sections';
  };
  const set=(btn,open)=>{
   const panel=document.getElementById(btn.getAttribute('aria-controls'));
   btn.setAttribute('aria-expanded',open?'true':'false');
   if(panel)panel.hidden=!open;
   btn.closest('.lp-acc-row')?.classList.toggle('is-open',open);
   const sign=btn.querySelector('[data-lp-acc-sign]');
   if(sign)sign.textContent=open?'\u2212':'+';
  };
  btns.forEach((btn,i)=>{
   set(btn,i===0&&block.dataset.lpAccordion==='first-open');
   btn.addEventListener('click',()=>{
    const open=btn.getAttribute('aria-expanded')!=='true';
    set(btn,open);
    paint();
    if(open){
     const panel=document.getElementById(btn.getAttribute('aria-controls'));
     if(panel){panel.setAttribute('tabindex','-1');lpFocus(panel)}
    }
   });
   btn.addEventListener('keydown',e=>{
    let next=null;
    if(e.key==='ArrowDown')next=(i+1)%total;
    else if(e.key==='ArrowUp')next=(i-1+total)%total;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=total-1;
    if(next===null)return;
    e.preventDefault();
    lpFocus(btns[next]);
   });
  });
  allBtn?.addEventListener('click',()=>{
   const open=openCount()!==total;
   btns.forEach(b=>set(b,open));
   paint();
  });
  paint();
 });
}
/* Ordered sequences: select each step in the order the document describes. */
function wireLpSequences(root){
 root.querySelectorAll('[data-lp-seq]').forEach(block=>{
  if(block.dataset.lpSeqReady==='1')return;
  block.dataset.lpSeqReady='1';
  const steps=[...block.querySelectorAll('[data-lp-seq-step]')];
  const total=steps.length;
  if(!total)return;
  const track=block.querySelector('[data-lp-seq-track]');
  const counter=block.querySelector('[data-lp-seq-counter]');
  const feedback=block.querySelector('[data-lp-seq-feedback]');
  const resetBtn=block.querySelector('[data-lp-seq-reset]');
  const done=block.querySelector('[data-lp-seq-done]');
  let placed=0;
  const paint=()=>{
   if(counter)counter.textContent=placed+' of '+total+' steps in order';
   if(done)done.hidden=placed<total;
  };
  steps.forEach(step=>{
   step.addEventListener('click',()=>{
    if(step.disabled)return;
    const order=+step.dataset.lpSeqStep;
    if(order!==placed+1){
     lpSay(feedback,'bad','\u2715 Not that step yet.',step.dataset.wrong||'That step comes later in this sequence.');
     step.classList.add('is-wrong');
     window.setTimeout(()=>step.classList.remove('is-wrong'),lpReduced()?0:700);
     return;
    }
    placed+=1;
    step.disabled=true;
    step.classList.add('is-placed');
    if(track){
     const li=document.createElement('li');
     li.className='lp-seq-track-item';
     const n=document.createElement('span');
     n.className='lp-seq-track-num';
     n.textContent=String(placed);
     const t=document.createElement('span');
     t.textContent=step.dataset.label||step.textContent.trim();
     li.appendChild(n);li.appendChild(t);
     track.appendChild(li);
    }
    lpSay(feedback,'good','\u2713 Step '+placed+' placed.',step.dataset.explain||'');
    paint();
    if(placed===total&&done){done.setAttribute('tabindex','-1');lpFocus(done)}
   });
  });
  resetBtn?.addEventListener('click',()=>{
   placed=0;
   steps.forEach(s=>{s.disabled=false;s.classList.remove('is-placed','is-wrong')});
   if(track)track.innerHTML='';
   lpClear(feedback);
   paint();
   lpFocus(steps[0]);
  });
  paint();
 });
}
/* Matching: pick a sample or finding, then pick the tube, stain or instrument it belongs with. */
function wireLpPairs(root){
 root.querySelectorAll('[data-lp-pair]').forEach(block=>{
  if(block.dataset.lpPairReady==='1')return;
  block.dataset.lpPairReady='1';
  const lefts=[...block.querySelectorAll('[data-lp-pair-left]')];
  const rights=[...block.querySelectorAll('[data-lp-pair-right]')];
  const counter=block.querySelector('[data-lp-pair-counter]');
  const fb=block.querySelector('[data-lp-pair-feedback]');
  const done=block.querySelector('[data-lp-pair-done]');
  const resetBtn=block.querySelector('[data-lp-pair-reset]');
  const rightNoun=block.dataset.lpPairRightNoun||'match';
  const leftNoun=block.dataset.lpPairLeftNoun||'item';
  const total=lefts.length;
  if(!total||!rights.length)return;
  let sel=null,matched=0;
  const paint=()=>{
   if(counter)counter.textContent=matched+' of '+total+' matched.'+(sel?' Now choose the '+rightNoun+' for the selected '+leftNoun+'.':' Select a'+(/^[aeiou]/i.test(leftNoun)?'n ':' ')+leftNoun+' to begin.');
  };
  const clearSel=()=>{lefts.forEach(l=>{l.setAttribute('aria-pressed','false');l.classList.remove('is-picked')});sel=null};
  lefts.forEach(l=>{
   l.setAttribute('aria-pressed','false');
   l.addEventListener('click',()=>{
    if(l.disabled)return;
    const was=l.getAttribute('aria-pressed')==='true';
    clearSel();
    if(!was){l.setAttribute('aria-pressed','true');l.classList.add('is-picked');sel=l}
    paint();
   });
  });
  rights.forEach(r=>{
   r.addEventListener('click',()=>{
    if(!sel){lpSay(fb,'bad','\u2715 Select a '+leftNoun+' first.','Choose one '+leftNoun+' on the left, then choose its '+rightNoun+'.');return}
    if(r.dataset.pairKey===sel.dataset.pairKey){
     matched++;
     sel.disabled=true;
     sel.classList.remove('is-picked');
     sel.classList.add('is-correct');
     const slot=sel.parentElement.querySelector('[data-lp-pair-slot]');
     if(slot){slot.hidden=false;slot.textContent=(r.dataset.short||r.textContent.trim())+' \u2014 '+(r.dataset.explain||'')}
     lpSay(fb,'good','\u2713 Correct match.',sel.dataset.explain||'');
     clearSel();
     if(matched===total&&done){done.hidden=false;done.setAttribute('tabindex','-1');lpFocus(done)}
    }else{
     lpSay(fb,'bad','\u2715 That is not the '+rightNoun+' for this '+leftNoun+'.',r.dataset.explain||'');
    }
    paint();
   });
  });
  resetBtn?.addEventListener('click',()=>{
   matched=0;
   lefts.forEach(l=>{
    l.disabled=false;
    l.classList.remove('is-correct','is-picked');
    l.setAttribute('aria-pressed','false');
    const slot=l.parentElement.querySelector('[data-lp-pair-slot]');
    if(slot){slot.hidden=true;slot.textContent=''}
   });
   lpClear(fb);
   if(done)done.hidden=true;
   sel=null;paint();
   lpFocus(lefts[0]);
  });
  paint();
 });
}
/* Test-purpose classification: select a test, then place it under the question it answers. */
function wireLpSorts(root){
 root.querySelectorAll('[data-lp-sort]').forEach(block=>{
  if(block.dataset.lpSortReady==='1')return;
  block.dataset.lpSortReady='1';
  const bank=block.querySelector('[data-lp-sort-bank]');
  const items=[...block.querySelectorAll('[data-lp-item]')];
  const total=items.length;
  if(!total)return;
  const placeBtns=[...block.querySelectorAll('[data-lp-place]')];
  const checkBtn=block.querySelector('[data-lp-sort-check]');
  const resetBtn=block.querySelector('[data-lp-sort-reset]');
  const counter=block.querySelector('[data-lp-sort-counter]');
  const feedback=block.querySelector('[data-lp-sort-feedback]');
  let selected=null;
  const placedCount=()=>items.filter(i=>i.dataset.placed).length;
  const paint=()=>{
   const placed=placedCount();
   if(counter)counter.textContent=placed+' of '+total+' tests placed';
   placeBtns.forEach(b=>{b.disabled=!selected});
   if(checkBtn)checkBtn.disabled=placed!==total;
  };
  const select=item=>{
   selected=selected===item?null:item;
   items.forEach(i=>{
    i.setAttribute('aria-pressed',i===selected?'true':'false');
    i.classList.toggle('is-selected',i===selected);
   });
   paint();
  };
  items.forEach(item=>item.addEventListener('click',()=>select(item)));
  placeBtns.forEach(btn=>{
   btn.addEventListener('click',()=>{
    if(!selected)return;
    const key=btn.dataset.lpPlace;
    const list=block.querySelector('[data-lp-bucket="'+key+'"] [data-lp-bucket-list]');
    if(!list)return;
    const li=selected.closest('li')||selected;
    selected.dataset.placed=key;
    selected.classList.remove('is-correct','is-wrong');
    selected.querySelector('.lp-sort-result')?.remove();
    selected.querySelector('.lp-sort-why')?.remove();
    list.appendChild(li);
    const moved=selected;
    select(selected);
    lpFocus(moved);
    lpClear(feedback);
    paint();
   });
  });
  checkBtn?.addEventListener('click',()=>{
   let right=0;
   items.forEach(item=>{
    const ok=item.dataset.placed===item.dataset.bucket;
    item.classList.toggle('is-correct',ok);
    item.classList.toggle('is-wrong',!ok);
    let tag=item.querySelector('.lp-sort-result');
    if(!tag){tag=document.createElement('span');tag.className='lp-sort-result';item.appendChild(tag)}
    tag.textContent=ok?'\u2713 Correct':'\u2715 Not this question';
    let why=item.querySelector('.lp-sort-why');
    if(!why){why=document.createElement('span');why.className='lp-sort-why';item.appendChild(why)}
    why.textContent=item.dataset.explain||'';
    if(ok)right+=1;
   });
   lpSay(feedback,right===total?'good':'bad',right+' of '+total+' are under the right question.',
    right===total?'Every test is matched to the question it answers. Each card now shows the source wording.'
     :'Each card now shows the source wording. Reset and retry the ones you missed.');
  });
  resetBtn?.addEventListener('click',()=>{
   items.forEach(item=>{
    delete item.dataset.placed;
    item.classList.remove('is-correct','is-wrong','is-selected');
    item.setAttribute('aria-pressed','false');
    item.querySelector('.lp-sort-result')?.remove();
    item.querySelector('.lp-sort-why')?.remove();
    if(bank)bank.appendChild(item.closest('li')||item);
   });
   selected=null;
   lpClear(feedback);
   paint();
   lpFocus(items[0]);
  });
  paint();
 });
}
/* Knowledge-reinforcement prompts: ungraded single-choice checks with immediate feedback. */
function wireLpChecks(root){
 root.querySelectorAll('[data-lp-check]').forEach(block=>{
  if(block.dataset.lpCheckReady==='1')return;
  block.dataset.lpCheckReady='1';
  const items=[...block.querySelectorAll('[data-lp-q]')];
  const total=items.length;
  if(!total)return;
  const counter=block.querySelector('[data-lp-check-counter]');
  const resetBtn=block.querySelector('[data-lp-check-reset]');
  const answered=new Array(total).fill(null);
  const paint=()=>{
   const done=answered.filter(a=>a!==null).length;
   const right=answered.filter(a=>a===true).length;
   if(counter)counter.textContent=done===0
    ?'0 of '+total+' answered. These prompts are not scored \u2014 only the final assessment is.'
    :done+' of '+total+' answered \u2014 '+right+' correct on the first try. Not scored toward your progress.';
  };
  items.forEach((li,i)=>{
   const fb=li.querySelector('[data-lp-fb]');
   const opts=[...li.querySelectorAll('[data-lp-opt]')];
   opts.forEach(btn=>{
    btn.addEventListener('click',()=>{
     if(answered[i]!==null)return;
     const correct=btn.dataset.correct==='1';
     answered[i]=correct;
     opts.forEach(b=>{
      b.disabled=true;
      if(b.dataset.correct==='1')b.classList.add('is-correct');
      else if(b===btn)b.classList.add('is-wrong');
     });
     btn.classList.add('is-chosen');
     lpSay(fb,correct?'good':'bad',correct?'\u2713 Correct.':'\u2715 Not quite.',btn.dataset.explain||li.dataset.explain||'');
     paint();
    });
   });
  });
  resetBtn?.addEventListener('click',()=>{
   answered.fill(null);
   items.forEach(li=>{
    li.querySelectorAll('[data-lp-opt]').forEach(b=>{b.disabled=false;b.classList.remove('is-correct','is-wrong','is-chosen')});
    lpClear(li.querySelector('[data-lp-fb]'));
   });
   paint();
   lpFocus(items[0].querySelector('[data-lp-opt]'));
  });
  paint();
 });
}
/* Supplied course videos: native <video> with controls only. No autoplay, loop or muted.
   Reports real duration once metadata loads and surfaces a download link if playback fails. */
function wireLpPlayers(root){
 root.querySelectorAll('[data-lp-player]').forEach(block=>{
  if(block.dataset.lpPlayerReady==='1')return;
  block.dataset.lpPlayerReady='1';
  const video=block.querySelector('video');
  const status=block.querySelector('[data-lp-player-status]');
  if(!video)return;
  const fmt=s=>{
   if(!Number.isFinite(s))return '';
   const m=Math.floor(s/60),sec=Math.round(s-m*60);
   return m>0?m+' min '+String(sec).padStart(2,'0')+' sec':sec+' sec';
  };
  const say=text=>{if(status)status.textContent=text};
  say('Ready to play. Use the player controls \u2014 this video never starts on its own.');
  video.addEventListener('loadedmetadata',()=>{
   const d=fmt(video.duration);
   say('Loaded'+(d?' \u2014 '+d+' of video':'')+'. Use the player controls to play, pause or seek.');
  });
  video.addEventListener('play',()=>say('Playing. Pause or seek at any time with the player controls.'));
  video.addEventListener('pause',()=>{if(!video.ended)say('Paused at '+fmt(video.currentTime)+'.')});
  video.addEventListener('ended',()=>say('Finished. Replay from the player controls, or select Continue when you are ready.'));
  video.addEventListener('error',()=>{
   block.classList.add('is-error');
   say('This video could not load in your browser. Use the download link below to open it directly.');
  });
 });
}
/* Video locations with no supplied file yet: an accessible disclosure describing what the
   finished video will cover. No <video> element is created, so there is never a broken player. */
function wireLpPlaceholders(root){
 root.querySelectorAll('[data-lp-placeholder]').forEach(block=>{
  if(block.dataset.lpPlaceholderReady==='1')return;
  block.dataset.lpPlaceholderReady='1';
  const btn=block.querySelector('[data-lp-placeholder-toggle]');
  const panel=btn&&block.querySelector('#'+btn.getAttribute('aria-controls'));
  const status=block.querySelector('[data-lp-placeholder-status]');
  if(!btn||!panel)return;
  panel.hidden=true;
  btn.setAttribute('aria-expanded','false');
  if(status)status.textContent='Details closed.';
  btn.addEventListener('click',()=>{
   const open=btn.getAttribute('aria-expanded')==='true';
   btn.setAttribute('aria-expanded',open?'false':'true');
   panel.hidden=open;
   btn.classList.toggle('is-open',!open);
   btn.textContent=open?'What this video will cover':'Hide details';
   if(status)status.textContent=open?'Details closed.':'Details open.';
   if(!open){panel.setAttribute('tabindex','-1');lpFocus(panel)}
  });
 });
}
/* Final assessment: restate the document's pass rule in learner language (70% = 4 of 5 correct)
   and relabel the closing action once the module is complete. Scoped by the marker element. */
function wireLpAssessmentNote(root){
 const marker=root.querySelector('[data-lp-assessment-note]');
 if(!marker||marker.dataset.lpAssessmentNoteReady==='1')return;
 marker.dataset.lpAssessmentNoteReady='1';
 const result=root.querySelector('#l2QuizResult');
 if(!result)return;
 const build=()=>{
  if(!document.body.contains(result)){observer.disconnect();return}
  if(!result.innerHTML.trim())return;
  const box=result.querySelector('.feedback-box');
  const closeBtn=result.querySelector('#l2CloseModuleModal');
  const passed=!!box&&/marked complete/i.test(box.textContent||'');
  if(closeBtn&&passed&&closeBtn.textContent!=='Finish lesson'){
   closeBtn.textContent='Finish lesson';
   closeBtn.setAttribute('aria-label','Finish Laboratory Procedures and return to the curriculum');
  }
  if(result.querySelector('[data-lp-assessment-note-panel]'))return;
  const panel=document.createElement('section');
  panel.className='lp-result-note'+(passed?' is-pass':' is-retake');
  panel.setAttribute('data-lp-assessment-note-panel','');
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  const h=document.createElement('h3');
  const p=document.createElement('p');
  h.textContent=passed?'You passed \u2014 4 of 5 or better':'Not passed yet \u2014 4 of 5 correct required';
  p.textContent=passed
   ?'The course pass mark is 70%. With five questions, each worth 20%, that means 4 of 5 correct or better. Your score is recorded in your Hannah Learning System progress.'
   :'The course pass mark is 70%. With five questions, each worth 20%, the only passing scores are 4 of 5 (80%) and 5 of 5 (100%). Retake the assessment \u2014 reopen any module from the curriculum first to re-read the material behind the items you missed.';
  panel.appendChild(h);
  panel.appendChild(p);
  const note=document.createElement('p');
  note.className='lp-result-note-review';
  note.textContent='All content in this lesson comes from the supplied Laboratory Procedures course document and is pending Hannah clinical leadership approval before production use.';
  panel.appendChild(note);
  if(passed){
   const finish=document.createElement('div');
   finish.className='lp-finish';
   const mark=document.createElement('div');
   mark.className='lp-finish-mark';
   mark.setAttribute('aria-hidden','true');
   mark.textContent='\u2713';
   const fh=document.createElement('h4');
   fh.textContent='You\u2019ve reached the finish line!';
   const fp=document.createElement('p');
   fp.textContent='Now it\u2019s time to put your newfound knowledge into practice. Select Finish lesson to return to the Clinical Diagnostics curriculum.';
   finish.appendChild(mark);finish.appendChild(fh);finish.appendChild(fp);
   panel.appendChild(finish);
  }
  result.appendChild(panel);
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(result,{childList:true,subtree:true});
 build();
}
/* ---- Module modal with knowledge check ---- */
const TRIAGE_REVIEW_LESSON_SLUG='triage-review';
const SAMPLE_COLLECTION_LESSON_SLUG='sample-collection';
const CANINE_COMMUNICATION_LESSON_SLUG='understanding-canine-communication';
const IMAGING_SUPPORT_LESSON_SLUG='imaging-support';
const CASE_PRESENTATION_LESSON_SLUG='case-presentation';
const MEDICATION_SAFETY_LESSON_SLUG='medication-safety';
const ASEPSIS_LESSON_SLUG='asepsis-infection-prevention';
const CATHETER_CARE_LESSON_SLUG='catheter-care';
const LABORATORY_PROCEDURES_LESSON_SLUG='laboratory-procedures';
const CONTINUE_FLOW_LESSON_SLUGS=new Set([TRIAGE_REVIEW_LESSON_SLUG,SAMPLE_COLLECTION_LESSON_SLUG,CANINE_COMMUNICATION_LESSON_SLUG,IMAGING_SUPPORT_LESSON_SLUG,CASE_PRESENTATION_LESSON_SLUG,MEDICATION_SAFETY_LESSON_SLUG,ASEPSIS_LESSON_SLUG,CATHETER_CARE_LESSON_SLUG,LABORATORY_PROCEDURES_LESSON_SLUG]);
let activeModule=null, quizAnswers={};
/* ============================================================================
   Foundations Academy — Course 5 (Safety & Security) and Course 6
   (Hannahware Basics) widget ports for the shared lesson engine.

   Drop-in additions for repo_clone/assets/app.js. Written in the file's
   existing compact style: plain top-level functions, no IIFE wrapper, no
   "use strict" pragma (the engine file relies on its own top-level strict
   context / bundler settings — matched here for a clean paste).

   Namespacing: all classnames and identifiers use fs5/fs6 prefixes, NOT the
   legacy l5-/l6- prefixes used by the standalone course-5/course-6 pages.
   Confirmed collision: assets/styles.css already defines unrelated .l5-*
   classes for "Integrated Medical Academy Level 5" content (.l5-continue,
   .l5-course, .l5-course-grid, .l5-dashboard-grid, .l5-tool, .l5-tool-grid).
   Confirmed zero collisions for fs5/fs6 across assets/app.js and
   assets/styles.css as of this port (grepped before writing).

   Wiring: call sites are added to renderModuleModal's widget-wiring block
   (see reflection_module_diff.md for the exact before/after — that same
   diff also covers the two calls into these functions), alongside the
   existing wireCanineWidgets / wireImagingWidgets / wireAsepsisWidgets etc.
   Both functions below are safe to call on every modal paint: each follows
   wireCanineWidgets's idempotency pattern exactly —
   `if(block.dataset.xReady==='1')return; block.dataset.xReady='1';` — so
   re-invoking on a modal that has already wired its widgets is a no-op.
   ========================================================================= */

/* ----------------------------------------------------------------------
   Shared icon system (course-5 and course-6 origin, merged/renamed).
   Same construction as the standalone pages' icon()/iconWrap(): one circle
   badge + one single-color glyph path, 0 0 90 90 canvas. Renamed to avoid
   any future collision with per-academy icon helpers already present
   elsewhere in app.js (e.g. classifyIcon-style helpers in other modules).
   ---------------------------------------------------------------------- */
const fs5Glyphs={
 /* hazards — course-5 Module 2 (osha) and Module 7 (radiation) */
 sharp:"M60 20l10 10-30 30-6 14 14-6 30-30-10-10zM30 62l-8 18 18-8-10-10z",
 chemical:"M38 20h14v12l14 30a10 10 0 0 1-9 14H33a10 10 0 0 1-9-14l14-30V20zm3 8v6l-11 24h30l-11-24v-6h-8z",
 wetfloor:"M45 18c10 14 18 24 18 33a18 18 0 0 1-36 0c0-9 8-19 18-33zm0 12c-6 9-10 16-10 21a10 10 0 0 0 20 0c0-5-4-12-10-21zM22 72h46v6H22z",
 blockedexit:"M22 30h46v40H22V30zm6 6v28h34V36H28zm-6 12h46v6H22zM42 30h6v40h-6z",
 petescape:"M32 26a6 6 0 0 1 6 6v8h-12v-8a6 6 0 0 1 6-6zm26 0a6 6 0 0 1 6 6v8H52v-8a6 6 0 0 1 6-6zM45 40c11 0 20 9 20 18 0 7-6 10-20 10s-20-3-20-10c0-9 9-18 20-18zm-27 6l8 6-8 6v-12z",
 biohazard:"M45 16c9 14 17 24 17 33a17 17 0 0 1-34 0c0-9 8-19 17-33zm0 13c-6 9-11 16-11 20a11 11 0 0 0 22 0c0-4-5-11-11-20zm-6 20a6 6 0 1 0 12 0 6 6 0 0 0-12 0z",
 /* PPE — course-5 Module 3 */
 gloves:"M32 22h6v20h4V26h6v16h4V28h6v14h4v-8h6v30c0 10-7 18-18 18H44c-8 0-12-5-12-12V22zm6 32v10c0 4 2 6 6 6h12c8 0 12-5 12-12V50H38v4z",
 gown:"M36 18l9 6 9-6 14 8-6 14 4 34H24l4-34-6-14 14-8zm0 9l-6 4 4 9-3 28h28l-3-28 4-9-6-4-8 5-10-5z",
 mask:"M20 34l25-6 25 6v14c0 12-11 24-25 24S20 60 20 48V34zm6 5v9c0 9 8 18 19 18s19-9 19-18v-9l-19-4-19 4zm2 10h34v5H28v-5z",
 eyeprotection:"M18 38c8-8 18-12 27-12s19 4 27 12v14c0 6-5 10-11 10-5 0-9-3-11-7h-10c-2 4-6 7-11 7-6 0-11-4-11-10V38zm7 4v10c0 2 2 4 4 4 3 0 5-2 5-5v-4h22v4c0 3 2 5 5 5 2 0 4-2 4-4V42c-6-6-14-9-20-9s-14 3-20 9z",
 /* waste — course-5 Module 5 */
 sharpsbin:"M26 30h38l-4 40a8 8 0 0 1-8 7H38a8 8 0 0 1-8-7l-4-40zm7 7l3 33h18l3-33H33zM22 20h44v8H22v-8z",
 biobin:"M26 32h38l-4 38a8 8 0 0 1-8 7H38a8 8 0 0 1-8-7l-4-38zm7 7l3 31h18l3-31H33zM36 18h18l4 8H32l4-8zM45 42c5 7 9 13 9 17a9 9 0 0 1-18 0c0-4 4-10 9-17z",
 paper:"M30 18h22l14 14v40H30V18zm6 6v42h24V36H48V24H36zm18 1v8h8l-8-8z",
 laundry:"M26 26h38v46H26V26zm6 6v34h26V32H32zm13 5a12 12 0 1 1 0 24 12 12 0 0 1 0-24zm0 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM34 20h22v4H34v-4z",
 /* emergencies — course-5 Module 6 */
 fire:"M46 16c2 10 12 15 12 28 0 6-3 11-7 14 6-1 10-6 10-13 5 6 8 12 8 18 0 13-11 22-24 22s-24-9-24-21c0-14 12-22 16-32 2-5 3-11 2-16h7zm-1 22c-3 8-13 14-13 25 0 8 7 14 13 14s13-6 13-13c0-9-9-15-13-26z",
 power:"M50 14l-4 24h14L40 76l4-26H30L50 14zm-8 30l-1 8h9l-1 6 8-14h-8l2-12-9 12z",
 aggressivepet:"M24 24l12 8h18l12-8v18c0 16-9 28-21 28S24 58 24 42V24zm7 11v7c0 12 6 21 14 21s14-9 14-21v-7l-7 4H38l-7-4zm5 12h6l3 5 3-5h6l-6 10h-6l-6-10z",
 medical:"M38 18h14v16h16v14H52v16H38V48H22V34h16V18zm6 6v16H28v2h16v16h2V42h16v-2H46V24h-2z",
 earthquake:"M45 16a29 29 0 1 1 0 58 29 29 0 0 1 0-58zm0 6a23 23 0 0 0-22 17h14l4-9 5 14 5-11 3 6h13a23 23 0 0 0-22-17zm-22 23a23 23 0 0 0 44 0H50l-4-8-5 11-5-14-3 11H23z",
 fume:"M28 34a12 12 0 0 1 22-7 11 11 0 0 1 16 9 10 10 0 0 1-3 20H32a11 11 0 0 1-4-22zm4 6a5 5 0 0 0 1 10h31a4 4 0 0 0 1-8l-5-1 1-5a5 5 0 0 0-8-4l-4 3-3-5a6 6 0 0 0-11 4l1 6h-4zM32 62h10v6H32v-6zm16 0h10v6H48v-6z",
 /* radiation — course-5 Module 7 */
 door:"M28 18h34v56H28V18zm6 6v44h22V24H34zm18 18a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
 apron:"M36 18h18v6a9 9 0 0 0 9 6l4 2-4 12 3 30H24l3-30-4-12 4-2a9 9 0 0 0 9-6v-6zm6 6v1a15 15 0 0 1-11 11l2 7-3 25h30l-3-25 2-7a15 15 0 0 1-11-11v-1h-6z",
 dosimeter:"M32 20h26v50H32V20zm6 6v38h14V26H38zm3 5h8v10h-8V31zm0 15h8v4h-8v-4zm0 8h8v4h-8v-4z",
 unauthorized:"M45 20a12 12 0 1 1 0 24 12 12 0 0 1 0-24zm0 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM24 74c0-13 9-22 21-22s21 9 21 22h-6c0-10-6-16-15-16s-15 6-15 16h-6zM60 20l10 10-4 4-10-10 4-4zm-4 14l10-10 4 4-10 10-4-4z",
 clock:"M45 16a29 29 0 1 1 0 58 29 29 0 0 1 0-58zm0 6a23 23 0 1 0 0 46 23 23 0 0 0 0-46zm-3 6h6v18l13 8-3 5-16-10V28z",
 distance:"M18 40h54v10H18V40zm6 6v-2h4v2h-4zm10 0v-2h4v2h-4zm10 0v-2h4v2h-4zm10 0v-2h4v2h-4zm10 0v-2h4v2h-4zM22 24h4v10h-4V24zm42 0h4v10h-4V24zm-38 4h34v3H26v-3z",
 /* toggles — course-5 Module 4 (chemical) and Module 8 (security) */
 sds:"M30 18h22l14 14v40H30V18zm6 6v42h24V36H48V24H36zm4 20h16v4H40v-4zm0 9h16v4H40v-4z",
 storage:"M22 26h46v44H22V26zm6 6v14h34V32H28zm0 20v12h34V52H28zm8-14h8v6h-8v-6zm0 20h8v6h-8v-6z",
 spillkit:"M26 32h38v38H26V32zm6 6v26h26V38H32zm4-16h18v8H36v-8zm9 20c4 6 7 11 7 14a7 7 0 0 1-14 0c0-3 3-8 7-14z",
 eyewash:"M45 20c8 0 14 5 14 12h-6c0-4-3-6-8-6s-8 2-8 6h-6c0-7 6-12 14-12zm-3 12h6v14h16v6H26v-6h16V32zm-14 26h34v14H28V58zm6 6v2h22v-2H34z",
 /* course-6 additions — glyph paths copied verbatim from the standalone
    course-6/app.js GLYPHS map (new-for-L6 entries); door/sds/storage/
    unauthorized/medical above are already carried unchanged from
    course-5's map, matching course-6's own "carried" comment. */
 search:"M41 22a19 19 0 1 1 0 38 19 19 0 0 1 0-38zm0 7a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm16 30l4-4 13 13-4 4-13-13z",
 verify:"M45 16l22 8v20c0 14-9 24-22 30-13-6-22-16-22-30V24l22-8zm0 7l-15 5v16c0 10 6 18 15 23 9-5 15-13 15-23V28l-15-5zm-9 21l-4 4 10 10 17-17-4-4-13 13-6-6z",
 save:"M24 22h32l12 12v34H24V22z M30 28v12h24V28H30z M30 48h30v14H30V48z M36 53h18v4H36v-4z",
 lock:"M45 18a14 14 0 0 1 14 14v6h5v30H26V38h5v-6a14 14 0 0 1 14-14zm0 6a8 8 0 0 0-8 8v6h16v-6a8 8 0 0 0-8-8z M32 44v18h26V44H32z M42 48h6v10h-6V48z",
 person:"M45 20a13 13 0 1 1 0 26 13 13 0 0 1 0-26zm0 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM23 74c0-13 10-22 22-22s22 9 22 22h-6c0-10-7-16-16-16s-16 6-16 16h-6z",
 contactcard:"M20 26h50v38H20V26z M26 32v26h38V32H26z M31 37h12v12H31V37z M47 38h16v4H47v-4z M47 46h16v4H47v-4z M31 54h20v4H31v-4z",
 calendar:"M28 20h6v8h22v-8h6v8h8v44H20V28h8v-8z M26 34v32h38V34H26z M32 39h8v8h-8v-8z M45 39h8v8h-8v-8z M58 39h6v8h-6v-8z M32 52h8v8h-8v-8z M45 52h8v8h-8v-8z",
 arrival:"M38 20h30v50H38v-6h24V26H38v-6z M20 42h16v-9l15 12-15 12v-9H20v-6z",
 steps:"M22 28h8v8h-8v-8z M38 30h30v5H38v-5z M22 42h8v8h-8v-8z M38 44h30v5H38v-5z M22 56h8v8h-8v-8z M38 58h30v5H38v-5z",
 chart:"M34 18h22v6H34v-6z M26 24h12v6h14v-6h12v52H26V24z M32 36v34h26V36H32z M38 42h14v5H38v-5z M38 52h14v5H38v-5z M38 62h10v5H38v-5z",
 teamwork:"M34 24a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M58 26a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M18 68c0-10 7-18 16-18s16 8 16 18h-6c0-7-4-12-10-12s-10 5-10 12h-6z M53 68c0-9 4-16 10-16s10 7 10 16h-6c0-6-2-10-4-10s-4 4-4 10h-6z",
 ask:"M20 24h50v34H48l-13 13V58H20V24zM26 30v22h15v9l9-9h14V30H26z"
};

function fs5Icon(glyph){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 90 90');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
 circle.setAttribute('cx','45');circle.setAttribute('cy','45');circle.setAttribute('r','42');
 circle.setAttribute('class','fs5-icon-bg');
 svg.appendChild(circle);
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d',fs5Glyphs[glyph]||fs5Glyphs.sharp);
 path.setAttribute('class','fs5-icon-glyph');
 svg.appendChild(path);
 return svg;
}
function fs5IconWrap(glyph){
 const span=document.createElement('span');
 span.className='fs5-icon';
 span.appendChild(fs5Icon(glyph));
 return span;
}

/* ----------------------------------------------------------------------
   wireFoundationsSafetyWidgets(root) — course-5 "Safety & Security" ports:
   hazard-spotting grid, PPE selector, toggle-switch checklist, waste
   sorting, emergency response cards. All five look for their data-*
   attributes under `root` (the modal content root) instead of the whole
   document, and are idempotent per data-hazard-grid/data-ppe/etc. block —
   matching wireCanineWidgets's per-block dataset-ready flag pattern so a
   modal can be re-rendered without re-binding listeners twice.
   ---------------------------------------------------------------------- */
function wireFoundationsSafetyWidgets(root){
 if(!root)return;
 wireFs5HazardGrids(root);
 wireFs5Ppe(root);
 wireFs5Toggles(root);
 wireFs5Waste(root);
 wireFs5Emergencies(root);
}

const FS5_HAZARD_SETS={
 osha:[
  ['sharp','Unsecured sharp'],
  ['chemical','Unlabeled chemical'],
  ['wetfloor','Wet floor'],
  ['blockedexit','Blocked exit'],
  ['petescape','Pet escape risk'],
  ['biohazard','Uncontained bodily fluid']
 ],
 radiation:[
  ['door','Door unsecured'],
  ['apron','No protective apron'],
  ['dosimeter','No dosimeter badge'],
  ['unauthorized','Unauthorized person present'],
  ['clock','Unnecessary exposure time'],
  ['distance','Insufficient distance']
 ]
};

function wireFs5HazardGrids(root){
 root.querySelectorAll('[data-hazard-grid]').forEach(grid=>{
  if(grid.dataset.fs5HazardReady==='1')return;
  grid.dataset.fs5HazardReady='1';
  const key=grid.getAttribute('data-hazard-grid');
  const set=FS5_HAZARD_SETS[key];
  if(!set)return;
  const hint=grid.getAttribute('data-hint')||'Click to inspect';
  const status=root.querySelector(`[data-hazard-status="${key}"]`);
  const total=set.length;
  function report(){
   const found=grid.querySelectorAll('.fs5-hazard.found').length;
   if(!status)return;
   status.textContent=found===total
    ?`Excellent. You found all six hazards.`
    :`Hazards found: ${found} of ${total}.`;
   status.classList.toggle('correct',found===total);
  }
  set.forEach(([glyph,label])=>{
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='fs5-hazard';
   btn.setAttribute('data-hazard',label);
   btn.appendChild(fs5IconWrap(glyph));
   const strong=document.createElement('strong');
   strong.textContent=label;
   btn.appendChild(strong);
   const small=document.createElement('small');
   small.textContent=hint;
   btn.appendChild(small);
   btn.addEventListener('click',()=>{
    btn.classList.add('found');
    small.textContent='Identified';
    report();
   });
   grid.appendChild(btn);
  });
  report();
 });
}

const FS5_PPE_ITEMS=[
 ['gloves','Gloves'],
 ['gown','Gown'],
 ['mask','Mask'],
 ['eyeprotection','Eye protection']
];

function wireFs5Ppe(root){
 root.querySelectorAll('[data-ppe]').forEach(wrap=>{
  if(wrap.dataset.fs5PpeReady==='1')return;
  wrap.dataset.fs5PpeReady='1';
  const grid=wrap.querySelector('.fs5-ppe-grid');
  const status=wrap.querySelector('.fs5-ppe-status');
  if(!grid)return;
  FS5_PPE_ITEMS.forEach(([glyph,label])=>{
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='fs5-ppe-item';
   btn.setAttribute('aria-pressed','false');
   btn.appendChild(fs5IconWrap(glyph));
   const span=document.createElement('span');
   span.className='fs5-ppe-label';
   span.textContent=label;
   btn.appendChild(span);
   btn.addEventListener('click',()=>{
    const on=btn.classList.toggle('selected');
    btn.setAttribute('aria-pressed',on?'true':'false');
   });
   grid.appendChild(btn);
  });
  const check=wrap.querySelector('.fs5-ppe-check');
  if(check){
   check.addEventListener('click',()=>{
    const items=Array.from(grid.querySelectorAll('.fs5-ppe-item'));
    const all=items.length>0&&items.every(i=>i.classList.contains('selected'));
    if(!status)return;
    status.textContent=all
     ?'Correct. Enhanced precautions apply in this scenario.'
     :'Select all four items for this isolation scenario.';
    status.classList.toggle('correct',all);
    status.classList.toggle('wrong',!all);
   });
  }
 });
}

const FS5_TOGGLE_SETS={
 chemical:[
  ['sds','SDS binder or digital SDS access','on'],
  ['storage','Chemical storage area','on'],
  ['spillkit','Spill kit','on'],
  ['eyewash','Eyewash station','on']
 ],
 security:[
  ['door','Keep restricted areas controlled','on'],
  ['unauthorized','Challenge or escort unauthorized visitors','on'],
  ['sds','Protect passwords and Member information','on'],
  ['storage','Secure keys and controlled substances','on'],
  ['dosimeter','Report suspicious behavior','on'],
  ['blockedexit','Allow former Team Members into treatment without permission','off']
 ]
};
const FS5_TOGGLE_MESSAGES={
 security:{
  pass:'Correct. Access, information, keys, and controlled substances stay protected.',
  fail:'Review the final statement carefully: former Team Members require authorization and normal visitor controls.'
 }
};

function wireFs5Toggles(root){
 root.querySelectorAll('[data-toggles]').forEach(list=>{
  if(list.dataset.fs5ToggleReady==='1')return;
  list.dataset.fs5ToggleReady='1';
  const key=list.getAttribute('data-toggles');
  const set=FS5_TOGGLE_SETS[key];
  if(!set)return;
  const status=root.querySelector(`[data-toggle-status="${key}"]`);
  const autoSuccess=list.getAttribute('data-success');
  function allCorrect(){
   return Array.from(list.querySelectorAll('.fs5-switch'))
    .every(s=>(s.getAttribute('data-should')==='on')===s.classList.contains('on'));
  }
  set.forEach(([glyph,label,should])=>{
   const row=document.createElement('div');
   row.className='fs5-toggle-row';
   row.appendChild(fs5IconWrap(glyph));
   const text=document.createElement('span');
   text.className='fs5-toggle-label';
   text.textContent=label;
   row.appendChild(text);
   const sw=document.createElement('button');
   sw.type='button';
   sw.className='fs5-switch';
   sw.setAttribute('data-should',should);
   sw.setAttribute('aria-pressed','false');
   sw.setAttribute('aria-label',label);
   sw.addEventListener('click',()=>{
    const on=sw.classList.toggle('on');
    sw.setAttribute('aria-pressed',on?'true':'false');
    if(autoSuccess&&status&&allCorrect()){
     status.textContent=autoSuccess;
     status.classList.add('correct');
     status.classList.remove('wrong');
    }
   });
   row.appendChild(sw);
   list.appendChild(row);
  });
  const check=root.querySelector(`[data-toggle-check="${key}"]`);
  if(check&&status){
   const msg=FS5_TOGGLE_MESSAGES[key]||{pass:'Correct.',fail:'Review each statement and try again.'};
   check.addEventListener('click',()=>{
    const pass=allCorrect();
    status.textContent=pass?msg.pass:msg.fail;
    status.classList.toggle('correct',pass);
    status.classList.toggle('wrong',!pass);
   });
  }
 });
}

const FS5_WASTE_ITEMS=[
 ['sharp','Used needle','sharps'],
 ['biohazard','Blood-soaked gauze','bio'],
 ['paper','Clean paper wrapper','trash'],
 ['laundry','Soiled bedding','laundry']
];
const FS5_WASTE_ZONES=[
 ['paper','trash','Regular Trash'],
 ['biobin','bio','Biohazard'],
 ['sharpsbin','sharps','Sharps'],
 ['laundry','laundry','Laundry']
];

function wireFs5Waste(root){
 root.querySelectorAll('[data-waste]').forEach(wrap=>{
  if(wrap.dataset.fs5WasteReady==='1')return;
  wrap.dataset.fs5WasteReady='1';
  const tokens=wrap.querySelector('.fs5-waste-tokens');
  const zones=wrap.querySelector('.fs5-waste-zones');
  const status=wrap.querySelector('.fs5-waste-status');
  if(!tokens||!zones)return;
  let selected=null;
  function say(text,good){
   if(!status)return;
   status.textContent=text;
   status.classList.toggle('correct',good===true);
   status.classList.toggle('wrong',good===false);
  }
  FS5_WASTE_ITEMS.forEach(([glyph,label,type])=>{
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='fs5-waste-item';
   btn.setAttribute('data-type',type);
   btn.setAttribute('data-item',label);
   btn.appendChild(fs5IconWrap(glyph));
   const span=document.createElement('span');
   span.className='fs5-waste-label';
   span.textContent=label;
   btn.appendChild(span);
   btn.addEventListener('click',()=>{
    tokens.querySelectorAll('.fs5-waste-item').forEach(x=>x.classList.remove('selected'));
    btn.classList.add('selected');
    selected=btn;
   });
   tokens.appendChild(btn);
  });
  FS5_WASTE_ZONES.forEach(([glyph,type,label])=>{
   const zone=document.createElement('div');
   zone.className='fs5-waste-zone';
   zone.setAttribute('data-zone',type);
   zone.setAttribute('role','button');
   zone.setAttribute('tabindex','0');
   zone.appendChild(fs5IconWrap(glyph));
   const strong=document.createElement('strong');
   strong.textContent=label;
   zone.appendChild(strong);
   const small=document.createElement('small');
   small.textContent='Click after selecting an item';
   zone.appendChild(small);
   const bin=document.createElement('div');
   bin.className='fs5-waste-zone-items';
   zone.appendChild(bin);
   function drop(){
    if(!selected){say('Select an item first.',false);return;}
    if(selected.getAttribute('data-type')===type){
     const chip=document.createElement('span');
     chip.className='fs5-waste-chip';
     chip.textContent=selected.getAttribute('data-item');
     bin.appendChild(chip);
     selected.disabled=true;
     selected.classList.remove('selected');
     selected.classList.add('placed');
     selected=null;
     say('Correct disposal choice.',true);
    }else{
     say('That item belongs in a different category.',false);
    }
   }
   zone.addEventListener('click',drop);
   zone.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();drop();}
   });
   zones.appendChild(zone);
  });
 });
}

const FS5_EMERGENCIES=[
 ['fire','Fire','Follow the evacuation route, communicate, and report to the rally point.'],
 ['power','Power Failure','Protect patients and equipment, then notify hospital leadership.'],
 ['aggressivepet','Aggressive Pet','Secure the area and escalate immediately.'],
 ['medical','Medical Emergency','Notify the Medical Team and follow instructions.'],
 ['earthquake','Earthquake','Protect yourself, then follow evacuation or shelter procedures.'],
 ['fume','Gas or Fume Concern','Move away, warn others, and escalate.']
];

function wireFs5Emergencies(root){
 root.querySelectorAll('[data-emergency-grid]').forEach(grid=>{
  if(grid.dataset.fs5EmergencyReady==='1')return;
  grid.dataset.fs5EmergencyReady='1';
  FS5_EMERGENCIES.forEach(([glyph,name,response])=>{
   const card=document.createElement('div');
   card.className='fs5-emergency-card';
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='fs5-emergency-btn';
   btn.setAttribute('data-emergency',name);
   btn.setAttribute('aria-expanded','false');
   btn.appendChild(fs5IconWrap(glyph));
   const h4=document.createElement('strong');
   h4.textContent=name;
   btn.appendChild(h4);
   const small=document.createElement('small');
   small.textContent='Practice response';
   btn.appendChild(small);
   card.appendChild(btn);
   const body=document.createElement('p');
   body.className='fs5-emergency-response';
   body.textContent=response;
   card.appendChild(body);
   btn.addEventListener('click',()=>{
    const open=card.classList.toggle('revealed');
    btn.setAttribute('aria-expanded',open?'true':'false');
    small.textContent=open?'Correct response':'Practice response';
   });
   grid.appendChild(card);
  });
 });
}

/* ----------------------------------------------------------------------
   wireFoundationsWorkflowWidgets(root) — course-6 "Hannahware Basics"
   ports: habit-spotting grid, toggle-list (reuses fs5-toggle-row / fs5-switch,
   same as the standalone page reusing .l5-toggle-row / .l5-switch), sequencing
   widget, and role-matching widget.
   ---------------------------------------------------------------------- */
function wireFoundationsWorkflowWidgets(root){
 if(!root)return;
 wireFs6Habits(root);
 wireFs6Toggles(root);
 wireFs6Sequences(root);
 wireFs6Match(root);
}

const FS6_HABIT_SETS={
 navigation:[
  ['search','Look up before you act','Start every task by finding the Member and Pet in the system. Working from memory, or from a record someone else left open, is how information lands in the wrong place.'],
  ['verify','Confirm identity before charting','Check that the record in front of you belongs to the Pet you are actually working with. Names repeat, households have several Pets, and an entry in the wrong record is difficult to unwind.'],
  ['save','Save before switching','Confirm your entry is saved before you move to another record or task. An entry that was never saved is, to the next Team Member, an entry that never happened.'],
  ["door","Close out properly","Finish and close the record when the task is done. It protects the Member's information and it stops the next Team Member from charting into a record you left open."],
  ['ask','Ask before you guess','If you are unsure where something belongs or whether you are permitted to change it, ask your manager or mentor. A question costs seconds; a wrong entry can follow a Pet for years.']
 ]
};

function wireFs6Habits(root){
 root.querySelectorAll('[data-habits]').forEach(grid=>{
  if(grid.dataset.fs6HabitReady==='1')return;
  grid.dataset.fs6HabitReady='1';
  const key=grid.getAttribute('data-habits');
  const set=FS6_HABIT_SETS[key];
  if(!set)return;
  const status=root.querySelector(`[data-habit-status="${key}"]`);
  const total=set.length;
  function updateStatus(){
   if(!status)return;
   const revealed=grid.querySelectorAll('.fs6-habit.revealed').length;
   status.textContent=revealed===total
    ?'All five habits reviewed.'
    :`Habits reviewed: ${revealed} of ${total}`;
  }
  set.forEach(([glyph,title,body],i)=>{
   const card=document.createElement('div');
   card.className='fs6-habit';
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='fs6-habit-btn';
   btn.setAttribute('aria-expanded','false');
   btn.appendChild(fs5IconWrap(glyph));
   const strong=document.createElement('strong');
   strong.textContent=title;
   btn.appendChild(strong);
   const small=document.createElement('small');
   small.textContent='Why it matters';
   btn.appendChild(small);
   card.appendChild(btn);
   const bodyEl=document.createElement('p');
   bodyEl.className='fs6-habit-body';
   bodyEl.textContent=body;
   bodyEl.hidden=true;
   card.appendChild(bodyEl);
   btn.addEventListener('click',()=>{
    const open=card.classList.toggle('revealed');
    btn.setAttribute('aria-expanded',open?'true':'false');
    bodyEl.hidden=!open;
    updateStatus();
   });
   grid.appendChild(card);
  });
  updateStatus();
 });
}

/* Module 2's toggle checklist reuses the fs5-toggle-row / fs5-switch component
   above unchanged — only the data set differs from course-5's chemical/
   security sets, so this walks the same code shape as wireFs5Toggles but
   is kept as its own function/data table (FS6_TOGGLE_SETS) rather than
   merged into FS5_TOGGLE_SETS, since course-6 content is logically owned
   by the workflow-widgets entry point, not the safety one. */
const FS6_TOGGLE_SETS={
 information:[
  ['verify','Verify identity before discussing or changing account information','on'],
  ["person","Confirm you have the correct Member's record open before making a change",'on'],
  ['contactcard','Update contact details as soon as a Member tells you they have changed','on'],
  ['lock','Access only the Member information your current task requires','on'],
  ['storage','Keep Member information on approved Hannah systems and channels','on'],
  ["unauthorized","Share a Member's phone number with a friend who says they know the Member",'off']
 ]
};
const FS6_TOGGLE_MESSAGES={
 information:{
  pass:'Correct. Member information stays accurate, accessed only as needed, and inside approved Hannah channels.',
  fail:'Review the final statement carefully: Member information is never shared outside approved channels, even with someone who says they already know the Member.'
 }
};

function wireFs6Toggles(root){
 root.querySelectorAll('[data-toggles]').forEach(list=>{
  if(list.dataset.fs6ToggleReady==='1')return;
  const key=list.getAttribute('data-toggles');
  const set=FS6_TOGGLE_SETS[key];
  if(!set)return;
  /* fs5 toggle wiring already claims data-toggles blocks it recognizes;
     guard so this function only proceeds for keys in its own table, and
     still sets its own ready-flag to remain idempotent independently. */
  list.dataset.fs6ToggleReady='1';
  const status=root.querySelector(`[data-toggle-status="${key}"]`);
  const autoSuccess=list.getAttribute('data-success');
  function allCorrect(){
   return Array.from(list.querySelectorAll('.fs5-switch'))
    .every(s=>(s.getAttribute('data-should')==='on')===s.classList.contains('on'));
  }
  set.forEach(([glyph,label,should])=>{
   const row=document.createElement('div');
   row.className='fs5-toggle-row';
   row.appendChild(fs5IconWrap(glyph));
   const text=document.createElement('span');
   text.className='fs5-toggle-label';
   text.textContent=label;
   row.appendChild(text);
   const sw=document.createElement('button');
   sw.type='button';
   sw.className='fs5-switch';
   sw.setAttribute('data-should',should);
   sw.setAttribute('aria-pressed','false');
   sw.setAttribute('aria-label',label);
   sw.addEventListener('click',()=>{
    const on=sw.classList.toggle('on');
    sw.setAttribute('aria-pressed',on?'true':'false');
    if(autoSuccess&&status&&allCorrect()){
     status.textContent=autoSuccess;
     status.classList.add('correct');
     status.classList.remove('wrong');
    }
   });
   row.appendChild(sw);
   list.appendChild(row);
  });
  const check=root.querySelector(`[data-toggle-check="${key}"]`);
  if(check&&status){
   const msg=FS6_TOGGLE_MESSAGES[key]||{pass:'Correct.',fail:'Review each statement and try again.'};
   check.addEventListener('click',()=>{
    const pass=allCorrect();
    status.textContent=pass?msg.pass:msg.fail;
    status.classList.toggle('correct',pass);
    status.classList.toggle('wrong',!pass);
   });
  }
 });
}

/* Steps carry their own glyph (matching course-6's original render, which
   places an icon on both the token and, implicitly, its slot label once
   filled) and a fixed presentation order ("order") distinct from the
   scored/logical order implied by array position -- the learner must place
   token index 0 into slot 0, index 1 into slot 1, etc.; "order" only
   controls the shuffled left-to-right layout of the token tray. */
const FS6_SEQUENCES={
 checkin:{
  steps:[
   ['person','Confirm the Member and the Pet who arrived'],
   ['calendar','Confirm the appointment details match'],
   ['arrival','Update the arrival status in the system'],
   ['teamwork','Notify the care team the Pet is ready']
  ],
  order:[2,0,3,1],
  success:'Correct. Verify who arrived, confirm the appointment, make the arrival visible, then hand off to the care team.'
 }
};

function wireFs6Sequences(root){
 root.querySelectorAll('[data-sequence]').forEach(wrap=>{
  if(wrap.dataset.fs6SeqReady==='1')return;
  wrap.dataset.fs6SeqReady='1';
  const key=wrap.getAttribute('data-sequence');
  const def=FS6_SEQUENCES[key];
  if(!def)return;
  const slotsWrap=wrap.querySelector('.fs6-seq-slots');
  const tokensWrap=wrap.querySelector('.fs6-seq-tokens');
  const status=wrap.querySelector('.fs6-seq-status');
  if(!slotsWrap||!tokensWrap)return;
  const resetBtn=wrap.querySelector('.fs6-seq-reset');
  let position=0;
  function say(text,good){
   if(!status)return;
   status.textContent=text;
   status.classList.toggle('correct',good===true);
   status.classList.toggle('wrong',good===false);
  }
  function build(){
   slotsWrap.textContent='';
   tokensWrap.textContent='';
   position=0;
   def.steps.forEach((step,i)=>{
    const slot=document.createElement('div');
    slot.className='fs6-seq-slot';
    slot.setAttribute('data-slot',String(i+1));
    const num=document.createElement('span');
    num.className='fs6-seq-num';
    num.textContent=String(i+1);
    slot.appendChild(num);
    const label=document.createElement('span');
    label.className='fs6-seq-slot-label';
    label.textContent='Waiting';
    slot.appendChild(label);
    slotsWrap.appendChild(slot);
   });
   def.order.forEach(stepIndex=>{
    const [glyph,label]=def.steps[stepIndex];
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='fs6-seq-token';
    btn.setAttribute('data-step',String(stepIndex));
    btn.setAttribute('data-label',label);
    btn.appendChild(fs5IconWrap(glyph));
    const span=document.createElement('span');
    span.className='fs6-seq-token-label';
    span.textContent=label;
    btn.appendChild(span);
    btn.addEventListener('click',()=>{
     if(stepIndex!==position){
      say('That step comes at a different point in the sequence.',false);
      return;
     }
     const slot=slotsWrap.children[position];
     if(slot){
      slot.classList.add('filled');
      const slotLabel=slot.querySelector('.fs6-seq-slot-label');
      if(slotLabel)slotLabel.textContent=label;
     }
     btn.disabled=true;
     btn.classList.add('placed');
     position+=1;
     if(position===def.steps.length)say(def.success,true);
     else say(`Correct. Step ${position} of ${def.steps.length} placed.`,true);
    });
    tokensWrap.appendChild(btn);
   });
   say('Select the step that comes first.',null);
  }
  if(resetBtn)resetBtn.addEventListener('click',build);
  build();
 });
}

/* options: [roleCode, displayLabel] pairs used for BOTH the two choice
   buttons rendered on every row; rows: [glyph, promptText, correctRoleCode]. */
const FS6_MATCH_SETS={
 roles:{
  options:[['petnurse','PetNurse'],['aide','Nurse Aide']],
  rows:[
   ['medical','Performs the physical examination of the Pet','petnurse'],
   ['ask','Verbalizes exam findings out loud during the examination','petnurse'],
   ['chart','Performs the Hannahware data entry for those findings','aide'],
   ['verify',"Confirms the correct Pet's record is open before entering",'aide'],
   ['sds','Determines the treatment plan and follow-up','petnurse'],
   ['steps','Asks for a finding to be repeated when it was not clear','aide']
  ],
  success:'Correct on all six. The PetNurse examines and verbalizes; the Nurse Aide confirms the record and performs the entry.'
 }
};

function wireFs6Match(root){
 root.querySelectorAll('[data-match]').forEach(wrap=>{
  if(wrap.dataset.fs6MatchReady==='1')return;
  wrap.dataset.fs6MatchReady='1';
  const key=wrap.getAttribute('data-match');
  const def=FS6_MATCH_SETS[key];
  if(!def)return;
  const rowsWrap=wrap.querySelector('.fs6-match-rows');
  const status=wrap.querySelector('.fs6-match-status');
  if(!rowsWrap)return;
  const total=def.rows.length;
  let correctCount=0;
  def.rows.forEach(([glyph,label,correctRole])=>{
   const row=document.createElement('div');
   row.className='fs6-match-row';
   row.setAttribute('data-correct',correctRole);
   row.appendChild(fs5IconWrap(glyph));
   const p=document.createElement('p');
   p.className='fs6-match-prompt';
   p.textContent=label;
   row.appendChild(p);
   const choices=document.createElement('div');
   choices.className='fs6-match-choices';
   def.options.forEach(([role,display])=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='fs6-match-choice';
    btn.setAttribute('data-role',role);
    btn.textContent=display;
    btn.addEventListener('click',()=>{
     if(row.classList.contains('answered'))return;
     choices.querySelectorAll('.fs6-match-choice').forEach(b=>b.disabled=true);
     const isCorrect=role===correctRole;
     btn.classList.add(isCorrect?'correct':'wrong');
     if(!isCorrect){
      const rightBtn=choices.querySelector(`[data-role="${correctRole}"]`);
      if(rightBtn)rightBtn.classList.add('correct');
     }
     row.classList.add('answered');
     row.classList.toggle('right',isCorrect);
     if(isCorrect)correctCount+=1;
     updateStatus();
    });
    choices.appendChild(btn);
   });
   row.appendChild(choices);
   rowsWrap.appendChild(row);
  });
  function updateStatus(){
   if(!status)return;
   if(correctCount===total){
    status.textContent=def.success;
    status.classList.add('correct');
    status.classList.remove('wrong');
   }else{
    status.textContent=`Matched correctly: ${correctCount} of ${total}.`;
    status.classList.remove('correct','wrong');
   }
  }
  updateStatus();
 });
}


/* ----------------------------------------------------------------------
   wireFoundationsChoiceGrids(root) — shared inline knowledge-check
   component used directly inside module `content` HTML across every
   Foundations course (3, 4, 5, 6): a `.choice-grid[data-answer]` block
   of `.decision-option[data-choice]` buttons that grades itself on click
   and paints an adjacent `.choice-status` message. Course 3 and 4's
   standalone app.js implement the base version; course 5 and 6's
   standalone app.js extend it with an optional `data-explain` attribute
   on the grid whose text is appended to the status line (see e.g.
   academies/foundations/course-5/app.js). This single function covers
   both — `data-explain` is simply absent on course 3/4 grids, so
   appending it is a no-op there (matches those files' plain "Correct."
   / "Not quite — the correct answer is highlighted above." text
   exactly). Distinct from the generic end-of-module quiz array (`m.quiz`,
   rendered into #l2QuizContainer via renderModuleQuestion/answerQuizQuestion).
   Also wires the optional `.l4-coach` scenario-feedback panel that some
   of these knowledge checks sit above (course-4 Module 5): clicking any
   option in the paired choice-grid reveals the coach panel and shows the
   paragraph tagged `data-coach` matching the clicked `data-choice` value.
   ---------------------------------------------------------------------- */
function wireFoundationsChoiceGrids(root){
 if(!root)return;
 root.querySelectorAll('.choice-grid[data-answer]').forEach(grid=>{
  if(grid.dataset.fChoiceReady==='1')return;
  grid.dataset.fChoiceReady='1';
  const answer=grid.getAttribute('data-answer');
  const explain=grid.getAttribute('data-explain')||'';
  const status=grid.nextElementSibling&&grid.nextElementSibling.classList.contains('choice-status')
   ?grid.nextElementSibling
   :null;
  const coach=grid.parentElement?grid.parentElement.querySelector('.l4-coach'):null;
  grid.querySelectorAll('.decision-option').forEach(btn=>{
   btn.addEventListener('click',()=>{
    const choice=btn.getAttribute('data-choice');
    const isCorrect=choice===answer;
    grid.querySelectorAll('.decision-option').forEach(b=>b.classList.remove('correct','wrong'));
    if(isCorrect){
     btn.classList.add('correct');
     if(status){status.textContent=('Correct. '+explain).trim();status.classList.remove('wrong');status.classList.add('correct')}
    }else{
     btn.classList.add('wrong');
     const correctBtn=grid.querySelector(`[data-choice="${answer}"]`);
     if(correctBtn)correctBtn.classList.add('correct');
     if(status){status.textContent=('Not quite — the correct answer is highlighted above. '+explain).trim();status.classList.remove('correct');status.classList.add('wrong')}
    }
    if(coach){
     coach.classList.add('revealed');
     coach.querySelectorAll('[data-coach]').forEach(p=>{
      p.classList.toggle('shown',p.getAttribute('data-coach')===choice);
     });
    }
   });
  });
 });
}

/* ----------------------------------------------------------------------
   wireFoundationsCultureWidgets(root) — course-4 "Professionalism &
   Culture" ports the five bespoke widgets from academies/foundations/
   course-4/app.js: value flip-cards, a sort/categorize activity, the
   Hannah Translator phrase game, role-based uniform guide tabs, and the
   appearance classify activity. Ported faithfully from that file's exact
   interactions; only the DOM root changed (root instead of document) and
   a dataset ready-flag was added per block for idempotent modal re-render,
   matching the fs5/fs6 convention used elsewhere in this file.
   ---------------------------------------------------------------------- */
function shuffledFoundations(list){
 const out=list.slice();
 for(let i=out.length-1;i>0;i-=1){
  const j=Math.floor(Math.random()*(i+1));
  [out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}

function wireFoundationsCultureWidgets(root){
 if(!root)return;
 wireL4FlipCards(root);
 wireL4Sorter(root);
 wireL4Translator(root);
 wireL4RoleGuide(root);
 wireL4Classify(root);
}

/* Module 1 — value flip cards */
function wireL4FlipCards(root){
 root.querySelectorAll('[data-flip-group]').forEach(group=>{
  if(group.dataset.l4FlipReady==='1')return;
  group.dataset.l4FlipReady='1';
  const name=group.getAttribute('data-flip-group');
  const cards=Array.from(group.querySelectorAll('.l4-flip-card'));
  const progress=root.querySelector(`[data-flip-progress="${name}"]`);
  const revealed=new Set();

  function refresh(){
   if(!progress)return;
   progress.textContent=revealed.size===cards.length
    ?`All ${cards.length} values revealed. These eight words are how professionalism is measured at Hannah.`
    :`${revealed.size} of ${cards.length} values revealed.`;
  }

  cards.forEach((card,i)=>{
   card.addEventListener('click',()=>{
    const nowOpen=!card.classList.contains('flipped');
    card.classList.toggle('flipped',nowOpen);
    card.setAttribute('aria-expanded',String(nowOpen));
    if(nowOpen)revealed.add(i);
    refresh();
   });
  });
  refresh();
 });
}

/* Module 2 — sort / categorize */
function wireL4Sorter(root){
 root.querySelectorAll('[data-sorter]').forEach(sorter=>{
  if(sorter.dataset.l4SortReady==='1')return;
  sorter.dataset.l4SortReady='1';
  const pool=sorter.querySelector('.l4-sort-pool');
  const items=Array.from(sorter.querySelectorAll('.l4-sort-item'));
  const zones=Array.from(sorter.querySelectorAll('.l4-sort-zone'));
  const status=sorter.querySelector('.l4-sort-status');
  const resetBtn=sorter.querySelector('.l4-sort-reset');
  let active=null;

  function say(message,tone){
   if(!status)return;
   status.textContent=message;
   status.classList.remove('correct','wrong');
   if(tone)status.classList.add(tone);
  }

  function placedCount(){
   return items.filter(it=>it.classList.contains('placed')).length;
  }

  function clearActive(){
   if(active)active.classList.remove('selected');
   active=null;
   zones.forEach(z=>z.classList.remove('armed'));
  }

  items.forEach(item=>{
   item.addEventListener('click',()=>{
    if(item.classList.contains('placed'))return;
    if(active===item){clearActive();say('Selection cleared.',null);return}
    clearActive();
    active=item;
    item.classList.add('selected');
    zones.forEach(z=>z.classList.add('armed'));
    say(`"${item.textContent}" selected — now choose a column.`,null);
   });
  });

  function assign(zone,ev){
   // The active check must run before ignoring clicks that land on already-placed
   // chips, otherwise a full column becomes unclickable at its center.
   if(!active){
    if(ev&&ev.target&&ev.target.closest&&ev.target.closest('.l4-sort-item'))return;
    say('Select a behavior first, then choose a column.',null);
    return;
   }
   const item=active;
   const correct=item.getAttribute('data-bucket')===zone.getAttribute('data-zone');
   clearActive();
   item.classList.add('placed',correct?'correct':'wrong');
   const bin=zone.querySelector('.l4-sort-zone-items');
   if(bin)bin.appendChild(item);
   const done=placedCount()===items.length;
   if(correct){
    say(done
     ?'All six behaviors classified. Review any marked in red — those belong in the other column.'
     :`Correct. "${item.textContent}" belongs here. ${items.length-placedCount()} to go.`,'correct');
   }else{
    say(`Not quite — "${item.textContent}" belongs in the other column.`,'wrong');
   }
  }

  zones.forEach(zone=>{
   zone.addEventListener('click',ev=>assign(zone,ev));
   zone.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();assign(zone,null)}
   });
  });

  if(resetBtn){
   resetBtn.addEventListener('click',()=>{
    clearActive();
    items.forEach(item=>{
     item.classList.remove('placed','correct','wrong','selected');
     if(pool)pool.appendChild(item);
    });
    say('Activity reset.',null);
   });
  }
 });
}

/* Module 3 — Hannah Translator game */
const L4_TRANSLATOR_ROUNDS=[
 {
  phrase:'The owner called Corporate.',
  options:[
   {text:'The Member called Hannah Team Support.',correct:true,note:'Correct. “Owner” becomes Member, and “Corporate” becomes Hannah Team Support (HTS).'},
   {text:'The client called the administrative office.',correct:false,note:'Both terms are still off-brand — “client” and “administrative office” are exactly what we replace.'},
   {text:'The Pet Parent called Corporate.',correct:false,note:'Pet Parent is a valid Hannah term, but “Corporate” still needs to become Hannah Team Support.'}
  ]
 },
 {
  phrase:'The rabbit is ready.',
  options:[
   {text:'The bunny is ready.',correct:true,note:'Correct. Hannah says bunny, not rabbit.'},
   {text:'The animal is ready.',correct:false,note:'“Animal” is replaced by Pet — and we can be more specific than that here.'},
   {text:'The rabbit Pet is ready.',correct:false,note:'Still uses “rabbit.” The Hannah term is bunny.'}
  ]
 },
 {
  phrase:'The staff meeting begins at 2.',
  options:[
   {text:'The Team meeting begins at 2.',correct:true,note:'Correct. Staff becomes Team; individuals are Team Members.'},
   {text:'The employee meeting begins at 2.',correct:false,note:'“Employee” is replaced by Team Member, so an employee meeting is still off-brand.'},
   {text:'The department meeting begins at 2.',correct:false,note:'“Department” is replaced by Team as well — so this trades one off-brand word for another.'}
  ]
 },
 {
  phrase:'The receptionist will check the client in.',
  options:[
   {text:'The Service Coordinator will check the Member in.',correct:true,note:'Correct. Receptionist becomes Service Coordinator, and client becomes Member.'},
   {text:'The receptionist will check the Member in.',correct:false,note:'Half right. Member is correct, but the role title is Service Coordinator.'},
   {text:'The Service Coordinator will check the client in.',correct:false,note:'Half right. The role is correct, but “client” should be Member.'}
  ]
 },
 {
  phrase:'The feline in room 3 belongs to that client.',
  options:[
   {text:'The Cat in room 3 belongs to that Member.',correct:true,note:'Correct. Feline becomes Cat, and client becomes Member.'},
   {text:'The feline in room 3 belongs to that Pet Parent.',correct:false,note:'Pet Parent works, but “feline” should be Cat.'},
   {text:'The animal in room 3 belongs to that Member.',correct:false,note:'Member is right, but “animal” becomes Pet — and here we know it is a Cat.'}
  ]
 },
 {
  phrase:'Someone from the administrative office called about an employee.',
  options:[
   {text:'Someone from Hannah Team Support called about a Team Member.',correct:true,note:'Correct. Administrative office becomes Hannah Team Support (HTS); employee becomes Team Member.'},
   {text:'Someone from Corporate called about a Team Member.',correct:false,note:'Team Member is right, but “Corporate” is also replaced by Hannah Team Support.'},
   {text:'Someone from Hannah Team Support called about a staff person.',correct:false,note:'HTS is right, but “staff” becomes Team Member.'}
  ]
 }
];

function wireL4Translator(root){
 root.querySelectorAll('[data-translator]').forEach(widget=>{
  if(widget.dataset.l4TranslatorReady==='1')return;
  widget.dataset.l4TranslatorReady='1';
  const progress=widget.querySelector('.l4-translator-progress');
  const phraseEl=widget.querySelector('.l4-translator-phrase');
  const optionsEl=widget.querySelector('.l4-translator-options');
  const feedbackEl=widget.querySelector('.l4-translator-feedback');
  const nextBtn=widget.querySelector('.l4-translator-next');
  const restartBtn=widget.querySelector('.l4-translator-restart');
  let index=0;
  let score=0;
  let answered=false;
  let shownOptions=[];

  function render(){
   const round=L4_TRANSLATOR_ROUNDS[index];
   answered=false;
   shownOptions=shuffledFoundations(round.options);
   if(progress)progress.textContent=`Phrase ${index+1} of ${L4_TRANSLATOR_ROUNDS.length} · Score ${score}`;
   if(phraseEl)phraseEl.textContent=`“${round.phrase}”`;
   if(feedbackEl){feedbackEl.textContent='';feedbackEl.classList.remove('correct','wrong')}
   if(nextBtn)nextBtn.hidden=true;
   if(restartBtn)restartBtn.hidden=true;
   if(!optionsEl)return;
   optionsEl.textContent='';
   shownOptions.forEach(option=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='l4-translator-option';
    btn.textContent=option.text;
    btn.addEventListener('click',()=>choose(btn,option));
    optionsEl.appendChild(btn);
   });
  }

  function choose(btn,option){
   if(answered)return;
   answered=true;
   if(option.correct)score+=1;
   Array.from(optionsEl.children).forEach((child,i)=>{
    child.disabled=true;
    if(shownOptions[i].correct)child.classList.add('correct');
   });
   if(!option.correct)btn.classList.add('wrong');
   if(feedbackEl){
    feedbackEl.textContent=option.note;
    feedbackEl.classList.toggle('correct',!!option.correct);
    feedbackEl.classList.toggle('wrong',!option.correct);
   }
   if(progress)progress.textContent=`Phrase ${index+1} of ${L4_TRANSLATOR_ROUNDS.length} · Score ${score}`;
   if(index<L4_TRANSLATOR_ROUNDS.length-1){
    if(nextBtn)nextBtn.hidden=false;
   }else{
    if(feedbackEl){
     feedbackEl.textContent=`${option.note} — Final score: ${score} of ${L4_TRANSLATOR_ROUNDS.length}.`;
    }
    if(restartBtn)restartBtn.hidden=false;
   }
  }

  if(nextBtn)nextBtn.addEventListener('click',()=>{index+=1;render()});
  if(restartBtn)restartBtn.addEventListener('click',()=>{index=0;score=0;render()});
  render();
 });
}

/* Module 4 — role-based uniform guide tabs */
function wireL4RoleGuide(root){
 root.querySelectorAll('[data-role-guide]').forEach(guide=>{
  if(guide.dataset.l4RoleReady==='1')return;
  guide.dataset.l4RoleReady='1';
  const tabs=Array.from(guide.querySelectorAll('.l4-role-tab'));
  const panels=Array.from(guide.querySelectorAll('.l4-role-panel'));

  function select(role,focus){
   tabs.forEach(tab=>{
    const on=tab.getAttribute('data-role')===role;
    tab.classList.toggle('active',on);
    tab.setAttribute('aria-selected',String(on));
    tab.tabIndex=on?0:-1;
    if(on&&focus)tab.focus();
   });
   panels.forEach(panel=>{
    panel.hidden=panel.getAttribute('data-role-panel')!==role;
   });
  }

  tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>select(tab.getAttribute('data-role'),false));
   tab.addEventListener('keydown',ev=>{
    if(ev.key!=='ArrowRight'&&ev.key!=='ArrowLeft')return;
    ev.preventDefault();
    const step=ev.key==='ArrowRight'?1:-1;
    const nextTab=tabs[(i+step+tabs.length)%tabs.length];
    select(nextTab.getAttribute('data-role'),true);
   });
  });

  if(tabs.length)select(tabs[0].getAttribute('data-role'),false);
 });
}

/* Module 4 — appearance standards classification */
const L4_CLASSIFY_GLYPHS={
 hair:'M45 26c-13 0-22 9-22 21v9h44v-9c0-12-9-21-22-21Zm-14 30v-9c0-8 6-14 14-14s14 6 14 14v9Z',
 fragrance:'M39 22h12v7h-12Zm-6 11h24v25a5 5 0 0 1-5 5H38a5 5 0 0 1-5-5Z',
 jewelry:'M45 24a8 8 0 0 1 8 8h-6a2 2 0 0 0-4 0h-6a8 8 0 0 1 8-8Zm0 18a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z',
 footwear:'M26 40h16l6 8h14a6 6 0 0 1 6 6v6H26Z',
 uniform:'M36 24h18l12 8-6 8-3-2v24H33V38l-3 2-6-8Z',
 makeup:'M38 22h14l-2 12H40Zm1 16h12v22a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4Z',
 ppe:'M24 38h42v6a21 21 0 0 1-42 0Zm-6 2h6v10h-6Zm48 0h6v10h-6Z',
 tattoo:'M30 30h30v10a15 15 0 0 1-30 0Zm4 24h22v6H34Z',
 nails:'M38 24h14v22a7 7 0 0 1-14 0Zm0 26h14v10H38Z'
};

const L4_CLASSIFY_ITEMS=[
 {glyph:'hair',label:'Hair tied back and off the collar',answer:'ok',note:'Appropriate. Hair is secured, out of the face, and will not contact a Pet or a sterile field.'},
 {glyph:'fragrance',label:'Cologne applied heavily before a shift',answer:'improve',note:'Needs improvement. Strong fragrance can distress Pets and trigger reactions in Members. Hannah is fragrance-light.'},
 {glyph:'jewelry',label:'Small, plain stud earrings',answer:'ok',note:'Appropriate. Studs sit flush, cannot be grabbed, and do not interfere with PPE.'},
 {glyph:'jewelry',label:'Long dangling necklace worn over scrubs',answer:'improve',note:'Needs improvement. Dangling jewelry is a grab hazard around Pets and cannot be sanitized between rooms.'},
 {glyph:'uniform',label:'Clean, pressed Hannah scrub jacket',answer:'ok',note:'Appropriate. The uniform is intact, clean, and clearly identifies you as a Hannah Team Member.'},
 {glyph:'footwear',label:'Open-toe sandals in the treatment area',answer:'improve',note:'Needs improvement. Closed-toe shoes are required anywhere Pets, instruments, or fluids are handled.'},
 {glyph:'makeup',label:'Neutral, natural makeup',answer:'ok',note:'Appropriate. Makeup is permitted when it reads as professional and understated.'},
 {glyph:'ppe',label:'Facial jewelry that blocks a fitted mask seal',answer:'improve',note:'Needs improvement. Anything that breaks a mask seal fails the PPE compatibility standard.'},
 {glyph:'tattoo',label:'Visible tattoo with non-offensive content',answer:'ok',note:'Appropriate. Visible tattoos are acceptable as long as the imagery and wording remain professional.'},
 {glyph:'nails',label:'Long acrylic nails that prevent proper glove fit',answer:'improve',note:'Needs improvement. Nails must allow gloves to seat correctly and must not scratch a Pet.'}
];

function l4ClassifyIcon(glyph){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 90 90');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
 circle.setAttribute('cx','45');
 circle.setAttribute('cy','45');
 circle.setAttribute('r','42');
 circle.setAttribute('class','l4-classify-icon-bg');
 svg.appendChild(circle);
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d',L4_CLASSIFY_GLYPHS[glyph]||L4_CLASSIFY_GLYPHS.uniform);
 path.setAttribute('class','l4-classify-icon-glyph');
 svg.appendChild(path);
 return svg;
}

function wireL4Classify(root){
 root.querySelectorAll('[data-classify]').forEach(widget=>{
  if(widget.dataset.l4ClassifyReady==='1')return;
  widget.dataset.l4ClassifyReady='1';
  const grid=widget.querySelector('.l4-classify-grid');
  const status=widget.querySelector('.l4-classify-status');
  const resetBtn=widget.querySelector('.l4-classify-reset');
  if(!grid)return;
  let answeredCount=0;
  let correctCount=0;

  function say(){
   if(!status)return;
   if(answeredCount===0){
    status.textContent=`Classify each of the ${L4_CLASSIFY_ITEMS.length} appearance details below.`;
    status.classList.remove('correct','wrong');
    return;
   }
   const done=answeredCount===L4_CLASSIFY_ITEMS.length;
   status.textContent=done
    ?`${correctCount} of ${L4_CLASSIFY_ITEMS.length} classified correctly. Read the notes on any you missed.`
    :`${answeredCount} of ${L4_CLASSIFY_ITEMS.length} classified · ${correctCount} correct.`;
   status.classList.toggle('correct',done&&correctCount===L4_CLASSIFY_ITEMS.length);
   status.classList.remove('wrong');
  }

  function build(){
   grid.textContent='';
   answeredCount=0;
   correctCount=0;
   shuffledFoundations(L4_CLASSIFY_ITEMS).forEach(item=>{
    const card=document.createElement('article');
    card.className='l4-classify-card';

    const icon=document.createElement('div');
    icon.className='l4-classify-icon';
    icon.appendChild(l4ClassifyIcon(item.glyph));
    card.appendChild(icon);

    const label=document.createElement('p');
    label.className='l4-classify-label';
    label.textContent=item.label;
    card.appendChild(label);

    const buttons=document.createElement('div');
    buttons.className='l4-classify-buttons';
    const note=document.createElement('p');
    note.className='l4-classify-note';

    [['ok','Appropriate'],['improve','Needs improvement']].forEach(([value,text])=>{
     const btn=document.createElement('button');
     btn.type='button';
     btn.className='l4-classify-choice';
     btn.textContent=text;
     btn.addEventListener('click',()=>{
      if(card.classList.contains('answered'))return;
      const right=value===item.answer;
      card.classList.add('answered',right?'correct':'wrong');
      Array.from(buttons.children).forEach(b=>{b.disabled=true});
      btn.classList.add(right?'correct':'wrong');
      note.textContent=item.note;
      note.classList.add('shown');
      answeredCount+=1;
      if(right)correctCount+=1;
      say();
     });
     buttons.appendChild(btn);
    });

    card.appendChild(buttons);
    card.appendChild(note);
    grid.appendChild(card);
   });
   say();
  }

  if(resetBtn)resetBtn.addEventListener('click',build);
  build();
 });
}

/* ================================================================
   Member Services Course 1 — "Member Service Success" widgets
   Ported from academies/member-services/course-1/app.js into the
   shared engine. Prefix: msc1 / Msc1. No IIFE, no "use strict",
   matching the file's existing compact top-level style. Idempotency
   is per widget-instance via a dataset ready-flag, matching the
   fs5/fs6 convention.
   ================================================================ */
function msc1Why(text){
 if(!text)return'';
 return String(text).replace(/^(Correct\.|Incorrect\.|Best\.|Not appropriate\.|Not appropriate at all\.|Not this one\.|Not the best fit\.|Not the closest fit\.|Not the best\.|Not first\.|Not the strongest\.|Incomplete\.|Correct\b\.?|Present\.|Not present here\.|Not the primary breakdown\.|Not the breakdown shown\.|Yes\.|Not a problem here\.|Not appropriate\.)\s*/,'');
}
/* Generic single-answer grader: works for radio-group items AND select-group
   items (module 1 needs-sort = radios; module 2 five-needs = <select>). */
function wireMsc1SingleAnswer(root){
 root.querySelectorAll('[data-msc1-group]').forEach(group=>{
  if(group.dataset.msc1Ready==='1')return;
  group.dataset.msc1Ready='1';
  const key=group.getAttribute('data-msc1-group');
  const checkBtn=group.querySelector(`[data-msc1-check="${key}"]`);
  const resetBtn=group.querySelector(`[data-msc1-reset="${key}"]`);
  const status=group.querySelector(`[data-msc1-status="${key}"]`);
  const items=Array.from(group.querySelectorAll('.msc1-item'));
  function clearFeedback(){
   items.forEach(item=>{
    const fb=item.querySelector('.msc1-feedback');
    if(fb){fb.remove();}
   });
  }
  function selectedFor(item){
   const radio=item.querySelector('input[type="radio"]:checked');
   if(radio)return{input:radio,value:radio.value,optEl:radio};
   const select=item.querySelector('select');
   if(select&&select.value)return{input:select,value:select.value,optEl:select.options[select.selectedIndex]};
   return null;
  }
  function whyFor(sel){
   if(!sel)return'';
   if(sel.optEl&&sel.optEl.tagName==='OPTION')return sel.optEl.getAttribute('data-why')||'';
   return sel.input.getAttribute('data-why')||'';
  }
  if(checkBtn)checkBtn.addEventListener('click',()=>{
   clearFeedback();
   let correct=0,answered=0;
   items.forEach(item=>{
    const answer=item.getAttribute('data-answer');
    const sel=selectedFor(item);
    if(sel)answered+=1;
    const isCorrect=!!sel&&sel.value===answer;
    if(isCorrect)correct+=1;
    const fb=document.createElement('p');
    fb.className='msc1-feedback '+(!sel?'is-partial':isCorrect?'is-correct':'is-wrong');
    const mark=!sel?'\u2014 Not answered.':isCorrect?'\u2713 Correct. ':'\u2717 Not quite. ';
    fb.textContent=mark+(sel?msc1Why(whyFor(sel)):'Choose an option, then check your answer.');
    item.appendChild(fb);
   });
   if(status){
    if(answered<items.length)status.textContent=`Answered ${answered} of ${items.length}. Answer every item, then check again.`;
    else status.textContent=`You got ${correct} of ${items.length} correct.`;
   }
  });
  if(resetBtn)resetBtn.addEventListener('click',()=>{
   items.forEach(item=>{
    item.querySelectorAll('input[type="radio"]').forEach(r=>{r.checked=false;});
    const select=item.querySelector('select');
    if(select)select.value='';
   });
   clearFeedback();
   if(status)status.textContent='';
   const first=group.querySelector('input[type="radio"],select');
   if(first)first.focus();
  });
 });
}
/* Reusable 4-category checkbox grader: ok (correctly checked), missed
   (should be checked, was not), extra (checked but should not be), left
   (correctly left unchecked). Shared by listening-barriers and
   message-problem-identification activities. */
function wireMsc1MultiCategory(root){
 root.querySelectorAll('[data-msc1-multi]').forEach(group=>{
  if(group.dataset.msc1Ready==='1')return;
  group.dataset.msc1Ready='1';
  const key=group.getAttribute('data-msc1-multi');
  const checkBtn=group.querySelector(`[data-msc1-check="${key}"]`);
  const resetBtn=group.querySelector(`[data-msc1-reset="${key}"]`);
  const status=group.querySelector(`[data-msc1-status="${key}"]`);
  const boxes=Array.from(group.querySelectorAll('input[type="checkbox"]'));
  let resultEl=group.querySelector('.msc1-result');
  if(checkBtn)checkBtn.addEventListener('click',()=>{
   if(resultEl){resultEl.remove();resultEl=null;}
   let ok=0,missed=0,extra=0,left=0;
   const rows=[];
   boxes.forEach(box=>{
    const shouldCheck=box.getAttribute('data-correct')==='true';
    const isChecked=box.checked;
    const label=box.closest('label');
    const text=label?label.textContent.trim():box.value;
    const why=msc1Why(box.getAttribute('data-why')||'');
    let cat;
    if(shouldCheck&&isChecked){cat='ok';ok+=1;}
    else if(shouldCheck&&!isChecked){cat='missed';missed+=1;}
    else if(!shouldCheck&&isChecked){cat='extra';extra+=1;}
    else{cat='left';left+=1;}
    rows.push({cat,text,why});
   });
   const total=boxes.length;
   const passed=missed===0&&extra===0;
   resultEl=document.createElement('div');
   resultEl.className='msc1-result '+(passed?'is-pass':'is-fail');
   const summary=document.createElement('p');
   summary.textContent=`Correctly identified: ${ok}. Missed: ${missed}. Selected but not present: ${extra}. Correctly left unselected: ${left} of ${total}.`;
   resultEl.appendChild(summary);
   const ul=document.createElement('ul');
   rows.forEach(r=>{
    const li=document.createElement('li');
    li.className='cat-'+r.cat;
    const tag=r.cat==='ok'?'\u2713 Correctly selected \u2014 ':r.cat==='missed'?'\u2717 Missed \u2014 ':r.cat==='extra'?'\u2717 Selected, but not present \u2014 ':'\u2713 Correctly left unselected \u2014 ';
    const strong=document.createElement('strong');
    strong.textContent=tag+r.text+': ';
    li.appendChild(strong);
    li.appendChild(document.createTextNode(r.why));
    ul.appendChild(li);
   });
   resultEl.appendChild(ul);
   group.appendChild(resultEl);
   if(status)status.textContent=passed?'All correct.':'Review the itemized feedback below.';
  });
  if(resetBtn)resetBtn.addEventListener('click',()=>{
   boxes.forEach(b=>{b.checked=false;});
   if(resultEl){resultEl.remove();resultEl=null;}
   if(status)status.textContent='';
   if(boxes[0])boxes[0].focus();
  });
 });
}
/* Greeting builder: 3 fieldsets (clear/caring/confident radios), live
   aria-live preview assembled from data-msc1-part-text, plus check/reset. */
function wireMsc1GreetingBuilder(root){
 root.querySelectorAll('[data-msc1-builder]').forEach(builder=>{
  if(builder.dataset.msc1Ready==='1')return;
  builder.dataset.msc1Ready='1';
  const key=builder.getAttribute('data-msc1-builder');
  const parts=Array.from(builder.querySelectorAll('[data-msc1-part]'));
  const preview=builder.querySelector('.msc1-preview-text');
  const checkBtn=builder.querySelector(`[data-msc1-check="${key}"]`);
  const resetBtn=builder.querySelector(`[data-msc1-reset="${key}"]`);
  const status=builder.querySelector(`[data-msc1-status="${key}"]`);
  function updatePreview(){
   const chosen=parts.map(part=>{
    const radio=part.querySelector('input[type="radio"]:checked');
    return radio?radio.getAttribute('data-msc1-part-text'):null;
   });
   if(chosen.every(Boolean)&&preview){
    preview.textContent='\u201c'+chosen.join(' ')+'\u201d';
   }else if(preview){
    preview.textContent='Choose an option in each of the three sets above.';
   }
  }
  builder.querySelectorAll('input[type="radio"]').forEach(input=>{
   input.addEventListener('change',updatePreview);
  });
  if(checkBtn)checkBtn.addEventListener('click',()=>{
   parts.forEach(part=>{
    const old=part.querySelector('.msc1-feedback');
    if(old)old.remove();
    const answer=part.getAttribute('data-answer');
    const radio=part.querySelector('input[type="radio"]:checked');
    const fb=document.createElement('p');
    if(!radio){
     fb.className='msc1-feedback is-partial';
     fb.textContent='Choose an option for this set, then check again.';
    }else{
     const isCorrect=radio.value===answer;
     fb.className='msc1-feedback '+(isCorrect?'is-correct':'is-wrong');
     fb.textContent=(isCorrect?'\u2713 Strong choice. ':'\u2717 Falls short. ')+msc1Why(radio.getAttribute('data-why')||'');
    }
    part.appendChild(fb);
   });
   if(status){
    const allAnswered=parts.every(part=>part.querySelector('input[type="radio"]:checked'));
    status.textContent=allAnswered?'Read the feedback under each set above.':'Choose an option in every set, then check your greeting.';
   }
  });
  if(resetBtn)resetBtn.addEventListener('click',()=>{
   parts.forEach(part=>{
    part.querySelectorAll('input[type="radio"]').forEach(r=>{r.checked=false;});
    const fb=part.querySelector('.msc1-feedback');
    if(fb)fb.remove();
   });
   if(status)status.textContent='';
   updatePreview();
   const first=builder.querySelector('input[type="radio"]');
   if(first)first.focus();
  });
  updatePreview();
 });
}
/* Reflection textarea save: bespoke, non-persistent (no localStorage —
   matches the spirit of "reflection saved" without local-only storage). */
function wireMsc1Reflections(root){
 root.querySelectorAll('[data-msc1-reflection]').forEach(wrap=>{
  if(wrap.dataset.msc1Ready==='1')return;
  wrap.dataset.msc1Ready='1';
  const key=wrap.getAttribute('data-msc1-reflection');
  const textarea=wrap.querySelector('textarea');
  const status=wrap.querySelector(`[data-msc1-reflection-status="${key}"]`);
  const saveBtn=wrap.querySelector(`[data-msc1-save-reflection="${key}"]`);
  if(!textarea||!saveBtn)return;
  saveBtn.addEventListener('click',()=>{
   const text=textarea.value.trim();
   if(!text){
    if(status)status.textContent='Write something first, then save.';
    textarea.focus();
    return;
   }
   if(status)status.textContent='Reflection saved for this session.';
  });
 });
}
/* Verbatim "recover" branching scenario data, captured from the standalone
   course-1/app.js SCENARIOS.recover array. */
const MSC1_SCENARIOS={
 recover:[
  {
   heading:'Step 1 \u2014 the first ten seconds',
   text:'A Member arrives for Luna\u2019s recheck. She has waited 40 minutes past her appointment time, the practitioner she expected is not the one available today, and she says, loudly enough for the lobby to hear: \u201cThis is the second time this has happened. Does anyone here actually plan the day?\u201d',
   options:[
    {text:'\u201cI am sorry this happened again, and I understand why you are frustrated \u2014 a 40 minute wait with Luna is a lot to ask of you.\u201d',best:true,why:'Best. You apologize for the experience, empathize with the effect on her and Luna, and you have not blamed anyone or promised anything you cannot deliver. Emotion first.'},
    {text:'\u201cI\u2019m sorry you feel that way. Let me get you checked in.\u201d',best:false,why:'This apologizes for her reaction rather than for what happened, which is why it lands as a dismissal. Rewrite it: \u201cI am sorry this happened, and I understand why you are frustrated.\u201d'},
    {text:'\u201cWe are extremely short-staffed today, so the schedule is running long for everyone.\u201d',best:false,why:'Explaining before acknowledging sounds like a defense. The explanation may be true, and it is not what she can hear yet.'},
    {text:'\u201cLet me see what I can take off today\u2019s bill to make up for it.\u201d',best:false,why:'Billing adjustments are not a service-recovery tool you can reach for on your own. This course sets no pricing or credit authority \u2014 that follows Hannah protocol and your leader.'}
   ]
  },
  {
   heading:'Step 2 \u2014 find out what she actually needs',
   text:'Her shoulders drop slightly. She says: \u201cI took a half day for this. And now it is someone who has never seen Luna before.\u201d',
   options:[
    {text:'\u201cSo the wait cost you a half day, and the bigger worry is that today\u2019s practitioner does not know Luna\u2019s history. Did I get that right?\u201d',best:true,why:'Best. You paraphrase both the fact and the feeling, and you invite correction rather than assuming. This is where you learn that the real concern is continuity, not the clock.'},
    {text:'\u201cEvery practitioner here reads the record before the visit, so it will be fine.\u201d',best:false,why:'You may be right, and you have jumped to a conclusion and closed the topic. She has not been asked what she is actually worried about.'},
    {text:'\u201cI completely understand. Do you want to reschedule for next week instead?\u201d',best:false,why:'This offers a solution before understanding the problem \u2014 and rescheduling may cost her another half day. Ask first.'},
    {text:'\u201cI hear you. Anything else before I check you in?\u201d',best:false,why:'\u201cAnything else?\u201d invites \u201cno.\u201d Nothing was played back, so she still does not know what you heard or what will be done with it.'}
   ]
  },
  {
   heading:'Step 3 \u2014 close the loop',
   text:'She nods: \u201cExactly. I just do not want to explain everything from scratch again.\u201d Luna is now due to go back. What do you do before they go?',
   options:[
    {text:'\u201cHere is what I will do: I will note in Luna\u2019s record that continuity matters to you, and I will tell the practitioner myself that Luna\u2019s history and last visit need to be reviewed before she comes in. Then I will check back with you before you leave. What questions do you have for me?\u201d',best:true,why:'Best. You assure with a specific action you can actually own, name yourself as the owner, and finish with an open comprehension check instead of \u201cany questions?\u201d'},
    {text:'\u201cI will make sure you always get the same practitioner from now on.\u201d',best:false,why:'A promise you cannot guarantee. Scheduling and staffing are not yours to commit to, and a broken promise costs more than the original wait.'},
    {text:'\u201cBased on what you have told me about Luna, I would not worry \u2014 this is probably nothing serious.\u201d',best:false,why:'This is a medical opinion. Interpreting Luna\u2019s condition is the medical team\u2019s decision under the current Hannah protocol for your role.'},
    {text:'\u201cYou are all set \u2014 go ahead and take a seat, and someone will call you.\u201d',best:false,why:'No owner, no acknowledgement of what she just told you, no check for understanding. The interaction ends where it started.'}
   ]
  }
 ]
};
function wireMsc1Branching(root){
 root.querySelectorAll('[data-msc1-branch]').forEach(wrap=>{
  if(wrap.dataset.msc1Ready==='1')return;
  wrap.dataset.msc1Ready='1';
  const key=wrap.getAttribute('data-msc1-branch');
  const steps=MSC1_SCENARIOS[key];
  if(!steps)return;
  const sceneEl=wrap.querySelector('[data-msc1-branch-scene]');
  const optionsEl=wrap.querySelector('[data-msc1-branch-options]');
  const feedbackEl=wrap.querySelector('[data-msc1-branch-feedback]');
  const progressEl=wrap.querySelector('[data-msc1-branch-progress]');
  const nextBtn=wrap.querySelector('[data-msc1-branch-next]');
  const resetBtn=wrap.querySelector('[data-msc1-branch-reset]');
  if(!sceneEl||!optionsEl)return;
  let index=0,bestCount=0;
  function render(){
   const step=steps[index];
   sceneEl.textContent='';
   const h=document.createElement('h4');
   h.textContent=step.heading;
   const p=document.createElement('p');
   p.textContent=step.text;
   sceneEl.appendChild(h);
   sceneEl.appendChild(p);
   if(progressEl)progressEl.textContent=`Step ${index+1} of ${steps.length}`;
   if(feedbackEl){feedbackEl.textContent='';feedbackEl.className='msc1-branch-feedback';}
   if(nextBtn)nextBtn.hidden=true;
   optionsEl.textContent='';
   step.options.forEach(opt=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='msc1-branch-option';
    btn.setAttribute('aria-pressed','false');
    btn.textContent=opt.text;
    btn.addEventListener('click',()=>{
     optionsEl.querySelectorAll('.msc1-branch-option').forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed','false');});
     btn.setAttribute('aria-pressed','true');
     if(opt.best)bestCount+=1;
     if(feedbackEl){
      feedbackEl.className='msc1-branch-feedback msc1-feedback '+(opt.best?'is-correct':'is-wrong');
      feedbackEl.textContent=(opt.best?'\u2713 Strong choice \u2014 ':'\u2717 Consider a different approach \u2014 ')+msc1Why(opt.why);
     }
     if(nextBtn){
      nextBtn.hidden=false;
      nextBtn.textContent=index<steps.length-1?`Continue to step ${index+2}`:'See scenario summary';
      nextBtn.focus();
     }
    });
    optionsEl.appendChild(btn);
   });
  }
  function summary(){
   sceneEl.textContent='';
   const h=document.createElement('h4');
   h.textContent='Scenario summary';
   const p=document.createElement('p');
   p.textContent=`You chose the strongest response at ${bestCount} of ${steps.length} steps. The pattern that works: acknowledge the experience, paraphrase what you heard, then assure with a next step you can personally own \u2014 and route anything involving billing, staffing commitments, or medical meaning to Hannah protocol and your leader.`;
   sceneEl.appendChild(h);
   sceneEl.appendChild(p);
   optionsEl.textContent='';
   if(feedbackEl){feedbackEl.textContent='';feedbackEl.className='msc1-branch-feedback';}
   if(progressEl)progressEl.textContent='Scenario complete';
   if(nextBtn)nextBtn.hidden=true;
  }
  if(nextBtn)nextBtn.addEventListener('click',()=>{
   if(index<steps.length-1){index+=1;render();}
   else summary();
  });
  if(resetBtn)resetBtn.addEventListener('click',()=>{
   index=0;bestCount=0;render();
   const first=optionsEl.querySelector('button');
   if(first)first.focus();
  });
  render();
 });
}
/* Printable job aid trigger. */
function wireMsc1PrintJobAid(root){
 const btn=root.querySelector('[data-msc1-print]');
 if(!btn||btn.dataset.msc1Ready==='1')return;
 btn.dataset.msc1Ready='1';
 btn.addEventListener('click',()=>{window.print();});
}
/* Option-level-explanations for the final assessment, cloned from
   wireAipOptionExplanations. Reuses the existing generic .aip-optexp* CSS
   and the shared #l2QuizContainer/#l2fb-{qi} quiz machinery \u2014 no new CSS
   needed. Marker: [data-msc1-optexp]. */
function wireMsc1OptionExplanations(root){
 const marker=root.querySelector('[data-msc1-optexp]');
 if(!marker||marker.dataset.msc1OptexpReady==='1')return;
 marker.dataset.msc1OptexpReady='1';
 let map=[];
 try{map=JSON.parse(marker.dataset.msc1Optexp||'[]')}catch(e){map=[]}
 const container=root.querySelector('#l2QuizContainer');
 if(!container||!map.length)return;
 const build=()=>{
  Object.keys(quizAnswers).forEach(key=>{
   const qi=+key;
   const entry=map[qi];
   if(!entry)return;
   const host=document.querySelector('#l2fb-'+qi);
   if(!host||!host.innerHTML.trim()||host.querySelector('[data-aip-optexp-panel]'))return;
   const answer=quizAnswers[key];
   const chosen=typeof answer?.oi==='number'?answer.oi:null;
   const panel=document.createElement('div');
   panel.className='aip-optexp';
   panel.setAttribute('data-aip-optexp-panel','');
   if(chosen!==null&&entry.options[chosen]){
    const mine=document.createElement('p');
    mine.className='aip-optexp-mine';
    const lead=document.createElement('strong');
    const isRight=chosen===entry.correct;
    lead.textContent=(isRight?'\u2713 Your answer was correct \u2014 ':'\u2715 Your answer was not correct \u2014 ')+entry.options[chosen].label+': ';
    mine.appendChild(lead);
    mine.appendChild(document.createTextNode(entry.options[chosen].why));
    panel.appendChild(mine);
    if(!isRight){
     const right=document.createElement('p');
     right.className='aip-optexp-right';
     const rl=document.createElement('strong');
     rl.textContent='\u2713 The correct answer is '+entry.options[entry.correct].label+': ';
     right.appendChild(rl);
     right.appendChild(document.createTextNode(entry.options[entry.correct].why));
     panel.appendChild(right);
    }
   }
   const head=document.createElement('p');
   head.className='aip-optexp-head';
   head.textContent='Why the other options are not appropriate';
   panel.appendChild(head);
   const ul=document.createElement('ul');
   entry.options.forEach((opt,idx)=>{
    if(idx===chosen)return;
    const li=document.createElement('li');
    const tag=document.createElement('strong');
    tag.textContent=(idx===entry.correct?'\u2713 ':'\u2715 ')+opt.label+': ';
    li.appendChild(tag);
    li.appendChild(document.createTextNode(opt.why));
    if(idx===entry.correct)li.className='is-correct';
    ul.appendChild(li);
   });
   panel.appendChild(ul);
   host.appendChild(panel);
  });
 };
 const observer=new MutationObserver(()=>build());
 observer.observe(container,{childList:true,subtree:true});
 build();
}
/* Top-level dispatcher, matching the wireAsepsisWidgets/wireCtcOptionExplanations
   convention: called once from the outer renderModuleModal block, and calls all
   msc1 sub-wire-functions internally, ending with option-explanations. */
function wireMsc1Widgets(root){
 if(!root)return;
 wireMsc1SingleAnswer(root);
 wireMsc1MultiCategory(root);
 wireMsc1GreetingBuilder(root);
 wireMsc1Reflections(root);
 wireMsc1Branching(root);
 wireMsc1PrintJobAid(root);
 wireMsc1OptionExplanations(root);
}

const moduleModalState={saving:false,message:'',isError:false,reviewSaveStatus:'idle',reflectionSavedText:'',reflectionSaved:false};
function resetModuleModalState(){
 moduleModalState.saving=false;
 moduleModalState.message='';
 moduleModalState.isError=false;
 moduleModalState.reviewSaveStatus='idle';
 moduleModalState.reflectionSavedText='';
 moduleModalState.reflectionSaved=false;
}
function setModuleModalMessage(message,{error=false}={}){
 moduleModalState.message=message||'';
 moduleModalState.isError=!!message&&error;
}
function lessonUsesTriageContinueFlow(lesson){return !!lesson&&CONTINUE_FLOW_LESSON_SLUGS.has(lesson.slug)}
function lessonModules(lesson){return Array.isArray(lesson?.content?.modules)?lesson.content.modules:[]}
function nextLessonModule(lesson,module){
 const modules=lessonModules(lesson);
 const idx=modules.findIndex(item=>item.id===module?.id);
 return idx>=0?modules[idx+1]||null:null;
}
function isLastLessonModule(lesson,module){return !nextLessonModule(lesson,module)}
function triagePrimaryActionLabel(lesson,module){return isLastLessonModule(lesson,module)?'Finish lesson':'Continue'}
function triagePrimaryActionAriaLabel(lesson,module){
 const next=nextLessonModule(lesson,module);
 return next
  ?`Continue to Module ${next.id}: ${next.title}`
  :`Finish ${lesson.title} and return to curriculum`;
}
function triageModuleStatusMarkup(){
 if(!moduleModalState.message)return '';
 const tone=moduleModalState.isError?'is-error':'is-info';
 const role=moduleModalState.isError?'alert':'status';
 const live=moduleModalState.isError?'assertive':'polite';
 return `<div class="triage-module-status ${tone}" role="${role}" aria-live="${live}" aria-atomic="true">${escapeHtml(moduleModalState.message)}</div>`;
}
function focusModuleModalHeading(){
 requestAnimationFrame(()=>{
  const heading=document.querySelector('#l2ModuleModalTitle');
  heading?.focus?.();
 });
}
function focusLessonModuleButton(moduleId){
 requestAnimationFrame(()=>{
  const btn=moduleId!=null?document.querySelector(`.l2-open-module[data-module="${moduleId}"]`):null;
  if(btn){btn.focus();return}
  document.querySelector('#backToAcademiesL2')?.focus?.();
 });
}
function closeActiveModuleToLesson(opts={}){
 const st=activeState();
 if(opts.tab)st.tab=opts.tab;
 const focusModuleId=opts.focusModuleId??activeModule?.id;
 activeModule=null;
 resetModuleModalState();
 if(modal.open)modal.close();
 paintLesson();
 focusLessonModuleButton(focusModuleId);
}
function openNextTriageModule(lesson,module){
 const next=nextLessonModule(lesson,module);
 if(!next){
  closeActiveModuleToLesson({tab:'curriculum',focusModuleId:module.id});
  return;
 }
 activeModule=next;
 quizAnswers={};
 resetModuleModalState();
 renderModuleModal({focusHeading:true});
}
function renderManualCompleteMarkup(m,lesson,st){
 const needsReflection=!!m.reflectionRequired;
 const savedReflection=moduleModalState.reflectionSavedText||'';
 const reflectionBlock=needsReflection?`
  <div class="triage-reflection" style="margin:14px 0">
   <label for="l2ReflectionText" style="display:block;font-weight:600;margin-bottom:6px">${m.reflectionPrompt||'Add a short reflection before completing this module.'}</label>
   <textarea id="l2ReflectionText" rows="4" style="width:100%" placeholder="Type your reflection here…">${escapeHtml(savedReflection)}</textarea>
   <div id="l2ReflectionStatus" class="${moduleModalState.reflectionSaved?'correct':''}" style="margin-top:6px;font-size:.86rem;color:var(--muted)">${moduleModalState.reflectionSaved?'Reflection saved.':''}</div>
   <button class="secondary" id="l2SaveReflectionButton" style="margin-top:8px">Save reflection</button>
  </div>`:'';
 const canComplete=!needsReflection||moduleModalState.reflectionSaved;
 return `<div class="triage-manual-complete">
   <p>${m.completionBody||'Use this when you have reviewed the source content and are ready to mark the module complete.'}</p>
   ${reflectionBlock}
   <div class="triage-manual-actions">
    <button class="secondary" id="l2CloseModuleModal">Return to curriculum</button>
    <button class="primary" id="l2ManualCompleteButton" ${canComplete?'':'disabled aria-disabled="true"'}>${st.moduleProgress[m.id]?'Marked complete':'Mark module complete'}</button>
   </div>
  </div>`;
}
function triageManualActionMarkup(module,lesson){
 const saving=moduleModalState.saving;
 const primaryLabel=saving?(isLastLessonModule(lesson,module)?'Saving lesson…':'Saving…'):triagePrimaryActionLabel(lesson,module);
 return `<div class="triage-manual-complete" aria-busy="${saving?'true':'false'}">
    <p>${module.completionBody||'Use this when you have reviewed the source content and are ready to mark the module complete.'}</p>
    ${triageModuleStatusMarkup()}
    <div class="triage-manual-actions">
     <button class="secondary triage-module-action" id="l2CloseModuleModal" ${saving?'disabled':''}>Return to curriculum</button>
     <button class="primary triage-module-action" id="l2ManualCompleteButton" ${saving?'disabled':''} aria-label="${escapeHtml(triagePrimaryActionAriaLabel(lesson,module))}">${primaryLabel}</button>
    </div>
   </div>`;
}
function renderTriageReviewResult(module,lesson){
 const host=document.querySelector('#l2QuizResult');
 if(!host)return;
 const total=moduleQuestionCount(module);
 const saving=moduleModalState.reviewSaveStatus==='saving';
 const saved=moduleModalState.reviewSaveStatus==='saved';
 const finalModule=isLastLessonModule(lesson,module);
 const primaryLabel=saving
  ?(finalModule?'Saving lesson…':'Saving completion…')
  :saved
  ?(finalModule?'Finish lesson':'Continue')
  :(finalModule?'Try finishing lesson again':'Try saving again');
 const primaryId=saved?'l2TriageContinueButton':'l2TriageRetryButton';
 const primaryAria=saved?` aria-label="${escapeHtml(triagePrimaryActionAriaLabel(lesson,module))}"`:'';
 host.innerHTML=`<div class="feedback-box"><strong>Review complete.</strong> You finished all ${total} source review ${total===1?'item':'items'}. This module is intentionally ungraded until Hannah validates authoritative answer keys.</div>
  ${triageModuleStatusMarkup()}
  <div class="triage-module-result-actions" aria-busy="${saving?'true':'false'}">
   <button class="secondary triage-module-action" id="l2RetakeQuiz" ${saving?'disabled':''}>Start the review again</button>
   <button class="secondary triage-module-action" id="l2CloseModuleModal" ${saving?'disabled':''}>Return to curriculum</button>
   <button class="primary triage-module-action" id="${primaryId}" ${saving?'disabled':''}${primaryAria}>${primaryLabel}</button>
  </div>`;
 document.querySelector('#l2RetakeQuiz')?.addEventListener('click',()=>{quizAnswers={};resetModuleModalState();renderModuleModal()});
 document.querySelector('#l2CloseModuleModal')?.addEventListener('click',()=>closeActiveModuleToLesson({focusModuleId:module.id}));
 document.querySelector('#l2TriageContinueButton')?.addEventListener('click',()=>openNextTriageModule(lesson,module));
 document.querySelector('#l2TriageRetryButton')?.addEventListener('click',()=>{void saveTriageReviewModule()});
}
async function saveTriageReviewModule(){
 const m=activeModule,lesson=activeLesson(),st=activeState();
 if(!m||!lesson||moduleModalState.saving)return false;
 const wasComplete=!!st.moduleProgress[m.id];
 const needsSave=!wasComplete||!st.progressRow;
 const snap=snapshotModuleState(st,m.id);
 if(!needsSave){
  moduleModalState.reviewSaveStatus='saved';
  setModuleModalMessage(isLastLessonModule(lesson,m)?'Lesson completion already saved. Finish lesson when ready.':'Completion already saved. Continue when ready.');
  renderTriageReviewResult(m,lesson);
  return true;
 }
 moduleModalState.saving=true;
 moduleModalState.reviewSaveStatus='saving';
 setModuleModalMessage(isLastLessonModule(lesson,m)?'Saving lesson completion…':'Saving review completion…');
 const isRemote=!(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson));
 let saved;
 if(isRemote){
  /* Same governed module_complete self-report path as completeManualModule() -- ungraded
     review/triage modules have no answer key to verify, so this is an existence + not-scored
     check on the server, not a client-asserted moduleProgress write. Render before we know the
     outcome (matches the "saving…" message just set), then again once settled. */
  renderTriageReviewResult(m,lesson);
  try{
   const result=await recordCompletionRemotely(lesson.id,'module_complete',m.id,{});
   Object.assign(st.moduleProgress,result.moduleProgress||{[m.id]:true});
   saved=await saveProgress(lesson,st);
  }catch(error){
   saved=false;
  }
 }else{
  st.moduleProgress[m.id]=true;
  renderTriageReviewResult(m,lesson);
  saved=await saveProgress(lesson,st);
 }
 if(!saved){
  restoreModuleState(st,m.id,snap);
  moduleModalState.saving=false;
  moduleModalState.reviewSaveStatus='error';
  setModuleModalMessage('Progress could not be saved. Your responses are still here. Try saving again.',{error:true});
  renderTriageReviewResult(m,lesson);
  return false;
 }
 moduleModalState.saving=false;
 moduleModalState.reviewSaveStatus='saved';
 setModuleModalMessage(isLastLessonModule(lesson,m)?'Lesson completion saved. Finish lesson when ready.':'Completion saved. Continue when ready.');
 renderTriageReviewResult(m,lesson);
 if(!wasComplete)toast(`${m.title} complete`);
 return true;
}
function openLessonModule(id){
 activeModule=activeLesson().content.modules.find(m=>m.id===id);
 quizAnswers={};
 resetModuleModalState();
 renderModuleModal({focusHeading:true});
}
function renderModuleModal(opts={}){
 const m=activeModule,lesson=activeLesson(),st=activeState();
 if(!m||!lesson)return;
 const answeredCount=Object.keys(quizAnswers).length;
 const meta=moduleAssessmentMeta(m,answeredCount);
 const total=moduleQuestionCount(m);
 const hasQuiz=total>0;
 const answeredPct=moduleAnsweredPercent(m,answeredCount);
 const usesTriageFlow=lessonUsesTriageContinueFlow(lesson);
 openModal(`<span class="eyebrow">Module ${m.id} of ${lesson.content.modules.length} • ${m.minutes} min</span>
  <h1 class="modal-title" id="l2ModuleModalTitle" tabindex="-1">${m.title}</h1>
  ${m.content}
  <div style="margin-top:22px;border-top:1px solid var(--line);padding-top:18px">
   <div class="section-head"><div><span class="eyebrow">${meta.eyebrow}</span><h2>${meta.heading}</h2></div>${meta.label?`<span class="l2-quiz-score" id="l2QuizScoreLabel">${meta.label}</span>`:''}</div>
   ${meta.showBar?`<div class="progress"><span id="l2QuizProgressBar" style="width:${answeredPct}%"></span></div>`:''}
   ${moduleIsManual(m)
    ?usesTriageFlow
     ?triageManualActionMarkup(m,lesson)
     :renderManualCompleteMarkup(m,lesson,st)
    :''}
   ${hasQuiz?`<div id="l2QuizContainer">${m.quiz.map((q,qi)=>renderModuleQuestion(q,qi,m.quiz[qi-1])).join('')}</div>`:''}
   <div id="l2QuizResult" style="margin-top:16px"></div>
  </div>`);
 document.querySelectorAll('#l2QuizContainer .decision-option').forEach(btn=>btn.onclick=()=>answerQuizQuestion(+btn.dataset.qi,+btn.dataset.oi));
 document.querySelectorAll('#l2QuizContainer .triage-inline-submit').forEach(btn=>btn.onclick=()=>answerQuizQuestion(+btn.dataset.qi));
 document.querySelector('#l2ManualCompleteButton')?.addEventListener('click',()=>{void completeManualModule()});
 document.querySelector('#l2SaveReflectionButton')?.addEventListener('click',()=>{void saveModuleReflection()});
 document.querySelector('#l2CloseModuleModal')?.addEventListener('click',()=>closeActiveModuleToLesson({focusModuleId:m.id}));
 if(m.hwWidget)wireHwWidget(m.hwWidget);
 wireAnatomyWidgets(document.querySelector('#modalContent'));
 wireSampleCollectionWidgets(document.querySelector('#modalContent'));
 wireCanineWidgets(document.querySelector('#modalContent'));
 wireImagingWidgets(document.querySelector('#modalContent'));
 wireCasePresentationWidgets(document.querySelector('#modalContent'));
 wireMedicationSafetyWidgets(document.querySelector('#modalContent'));
 wireAsepsisWidgets(document.querySelector('#modalContent'));
 wireCatheterWidgets(document.querySelector('#modalContent'));
 wireLaboratoryProceduresWidgets(document.querySelector('#modalContent'));
 wireFoundationsSafetyWidgets(document.querySelector('#modalContent'));
 wireFoundationsWorkflowWidgets(document.querySelector('#modalContent'));
 wireFoundationsChoiceGrids(document.querySelector('#modalContent'));
 wireFoundationsCultureWidgets(document.querySelector('#modalContent'));
 wireMsc1Widgets(document.querySelector('#modalContent'));
 if(hasQuiz&&answeredCount===total)void renderQuizResult();
 if(opts.focusHeading)focusModuleModalHeading();
}
/* Trusted per-question scoring call. The lesson content the browser holds never carries the
   real q.correct/q.exp for a DB-backed lesson (see redact_lesson_content / lessons_public) --
   this is the only place that learns a question's verdict, and only after the learner has
   already submitted a selection for it. Never trust a locally-known "correct" value here. */
async function checkQuizAnswerRemotely(lessonId,moduleId,questionIndex,selected){
 const {data,error}=await sb.functions.invoke('submit-quiz-answer',{
  body:{lesson_id:lessonId,module_id:moduleId,question_index:questionIndex,selected}
 });
 if(error)throw error;
 return data;
}
function paintQuizAnswerResult(qi,{hasKey,isCorrect,correctAnswer,explanation,multi,selected}){
 const m=activeModule;
 const wrap=document.querySelector(`#l2q-${qi}`);
 if(multi){
  wrap.querySelectorAll('input').forEach((input,idx)=>{
   input.disabled=true;
   const row=input.closest('.triage-check-option');
   if(hasKey){
    if(Array.isArray(correctAnswer)&&correctAnswer.includes(idx))row?.classList.add('is-correct');
    else if(selected.includes(idx))row?.classList.add('is-wrong');
   }else if(selected.includes(idx))row?.classList.add('is-selected');
  });
  document.querySelectorAll(`.triage-inline-submit[data-qi="${qi}"]`).forEach(btn=>btn.disabled=true);
 }else{
  wrap.querySelectorAll('.decision-option').forEach((btn,idx)=>{
   btn.disabled=true;
   if(hasKey){
    if(idx===correctAnswer)btn.classList.add('correct');
    else if(idx===selected[0])btn.classList.add('wrong');
   }else if(idx===selected[0])btn.classList.add('selected');
  });
 }
 const feedbackLead=hasKey?(isCorrect?'Correct.':'Not quite.'):'Response recorded.';
 const fb=document.querySelector(`#l2fb-${qi}`);
 if(fb)fb.innerHTML=`<div class="feedback"><p><strong>${feedbackLead}</strong> ${explanation||''}</p></div>`;
 const label=document.querySelector('#l2QuizScoreLabel');
 if(label){
  const answered=Object.keys(quizAnswers).length;
  label.textContent=moduleIsUngradedReview(m)?`${answered}/${moduleQuestionCount(m)} reviewed`:`${answered}/${moduleQuestionCount(m)} answered`;
 }
 const bar=document.querySelector('#l2QuizProgressBar');
 if(bar)bar.style.width=moduleAnsweredPercent(m,Object.keys(quizAnswers).length)+'%';
}
/* Bundled/offline fallback lessons ship as static bundled JS (no live Supabase row), so there is
   no server to score against and no answer-key exposure to fix -- keep the original synchronous,
   client-side check for those only. */
function answerQuizQuestionLocally(qi,oi,q,multi,selected){
 const m=activeModule;
 const hasKey=moduleHasAnswerKey(q);
 const isCorrect=hasKey?(multi?moduleSelectionsMatch(selected,q.correct):selected[0]===q.correct):null;
 quizAnswers[qi]=multi?{selected,correct:isCorrect}:{oi:selected[0],correct:isCorrect};
 paintQuizAnswerResult(qi,{hasKey,isCorrect,correctAnswer:q.correct,explanation:q.exp||'',multi,selected});
 if(Object.keys(quizAnswers).length===moduleQuestionCount(m))void renderQuizResult();
}
async function answerQuizQuestion(qi,oi){
 const m=activeModule,lesson=activeLesson();
 if(quizAnswers[qi])return;
 const q=m.quiz[qi];
 const multi=moduleQuestionType(q)==='multi_select';
 const selected=multi?[...document.querySelectorAll(`#l2q-${qi} input:checked`)].map(input=>+input.dataset.oi):[oi];
 if(multi&&!selected.length)return;
 if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
  answerQuizQuestionLocally(qi,oi,q,multi,selected);
  return;
 }
 /* Lock immediately (before the await) so a rapid second click can't double-submit while we're
    waiting on the server, and disable the inputs so nothing looks answerable mid-flight. */
 quizAnswers[qi]={pending:true};
 const wrap=document.querySelector(`#l2q-${qi}`);
 if(multi)wrap?.querySelectorAll('input').forEach(input=>input.disabled=true);
 else wrap?.querySelectorAll('.decision-option').forEach(btn=>btn.disabled=true);
 document.querySelectorAll(`.triage-inline-submit[data-qi="${qi}"]`).forEach(btn=>btn.disabled=true);
 const fb=document.querySelector(`#l2fb-${qi}`);
 if(fb)fb.innerHTML=`<div class="feedback"><p>Checking…</p></div>`;
 let result;
 try{
  result=await checkQuizAnswerRemotely(lesson.id,m.id,qi,multi?selected:selected[0]);
 }catch(error){
  delete quizAnswers[qi];
  if(multi)wrap?.querySelectorAll('input').forEach(input=>input.disabled=false);
  else wrap?.querySelectorAll('.decision-option').forEach(btn=>btn.disabled=false);
  document.querySelectorAll(`.triage-inline-submit[data-qi="${qi}"]`).forEach(btn=>btn.disabled=false);
  if(fb)fb.innerHTML=`<div class="feedback"><p><strong>Could not check this answer.</strong> Check your connection and try again.</p></div>`;
  return;
 }
 const hasKey=!!result.has_key;
 const isCorrect=hasKey?!!result.correct:null;
 quizAnswers[qi]=multi?{selected,correct:isCorrect}:{oi:selected[0],correct:isCorrect};
 paintQuizAnswerResult(qi,{hasKey,isCorrect,correctAnswer:result.correct_answer,explanation:result.explanation||'',multi,selected});
 if(Object.keys(quizAnswers).length===moduleQuestionCount(m))void renderQuizResult();
}
async function completeManualModule(){
 const m=activeModule,lesson=activeLesson(),st=activeState();
 const usesTriageFlow=lessonUsesTriageContinueFlow(lesson);
 if(usesTriageFlow&&moduleModalState.saving)return;
 const snap=snapshotModuleState(st,m.id);
 const wasComplete=!!st.moduleProgress[m.id];
 const needsSave=!wasComplete||!st.progressRow;
 if(usesTriageFlow&&!needsSave){
  openNextTriageModule(lesson,m);
  return;
 }
 if(usesTriageFlow){
  moduleModalState.saving=true;
  setModuleModalMessage(isLastLessonModule(lesson,m)?'Saving lesson completion…':'Saving module completion…');
  renderModuleModal();
 }
 const isRemote=!(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson));
 let saved=true;
 if(needsSave){
  if(m.reflectionRequired&&!moduleModalState.reflectionSaved){
   /* Defense in depth: the Mark complete button is already disabled client-side
      until a reflection is saved (see renderManualCompleteMarkup), but guard the
      network call too in case this function is ever invoked from elsewhere. */
   setModuleModalMessage('Save your reflection before marking this module complete.',{error:true});
   renderModuleModal();
   return;
  }
  if(isRemote){
   /* module_complete is the governed, self-report kind (see record-completion) -- the server
      validates the module isn't scored, merges it into moduleProgress, and recomputes
      status/completed_at. The client never asserts moduleProgress[m.id] directly.
      When the module requires a reflection, the saved text rides along as an extra
      payload field so record-completion can persist it server-side instead of the
      client-only localStorage the standalone course-5/course-6 pages used. */
   try{
    const extra=m.reflectionRequired?{reflection:moduleModalState.reflectionSavedText}:{};
    const result=await recordCompletionRemotely(lesson.id,'module_complete',m.id,extra);
    Object.assign(st.moduleProgress,result.moduleProgress||{[m.id]:true});
    saved=await saveProgress(lesson,st);
   }catch(error){
    saved=false;
   }
  }else{
   st.moduleProgress[m.id]=true;
   saved=await saveProgress(lesson,st);
  }
 }
 if(!saved){
  restoreModuleState(st,m.id,snap);
  if(usesTriageFlow){
   moduleModalState.saving=false;
   setModuleModalMessage('Progress could not be saved. Stay in this module and try Continue again.',{error:true});
  }
  renderModuleModal();
  return;
 }
 if(usesTriageFlow){
  if(!wasComplete)toast(`${m.title} complete`);
  openNextTriageModule(lesson,m);
  return;
 }
 if(!wasComplete)toast(`${m.title} complete`);
 modal.close();
 paintLesson();
}
async function saveModuleReflection(){
 const m=activeModule;
 const minChars=Number.isFinite(Number(m.reflectionMinChars))?Number(m.reflectionMinChars):25;
 const textarea=document.querySelector('#l2ReflectionText');
 const status=document.querySelector('#l2ReflectionStatus');
 const value=(textarea?.value||'').trim();
 if(value.length<minChars){
  moduleModalState.reflectionSaved=false;
  if(status){
   status.textContent=`Add a little more detail before saving (minimum ${minChars} characters).`;
   status.classList.remove('correct');
   status.classList.add('wrong');
  }
  return;
 }
 moduleModalState.reflectionSavedText=value;
 moduleModalState.reflectionSaved=true;
 renderModuleModal();
}
/* Trusted aggregate-scoring call. The server reads its own quiz_responses ledger (populated
   verdict-by-verdict by submit-quiz-answer) rather than trusting anything the client tallied,
   so a modified browser can no longer fabricate a passing module score or attempt count. */
async function finalizeModuleAttemptRemotely(lessonId,moduleId){
 const {data,error}=await sb.functions.invoke('submit-assessment-attempt',{
  body:{lesson_id:lessonId,module_id:moduleId}
 });
 if(error)throw error;
 return data;
}
async function extractFunctionErrorMessage(error,fallback){
 try{
  const body=await error?.context?.json?.();
  if(body?.error)return body.error;
 }catch(e){}
 return fallback;
}
/* Trusted write boundary for checklist items, case exercises, and self-attestation -- the
   server validates the claim against the lesson's live content (and, for attestation, against
   the same server-trusted moduleProgress/moduleScores/checklist records) instead of trusting
   whatever st.checklist/st.casesCompleted/st.attested a modified browser might send. */
async function recordCompletionRemotely(lessonId,kind,itemKey,extra={}){
 const {data,error}=await sb.functions.invoke('record-completion',{
  body:{lesson_id:lessonId,kind,item_key:String(itemKey),...extra}
 });
 if(error){
  const message=await extractFunctionErrorMessage(error,'Could not save this — check your connection and try again.');
  throw new Error(message);
 }
 return data;
}
async function renderQuizResult(){
 const m=activeModule,lesson=activeLesson(),st=activeState();
 if(lessonUsesTriageContinueFlow(lesson)&&moduleIsUngradedReview(m)){
  if(moduleModalState.reviewSaveStatus==='idle')await saveTriageReviewModule();
  else renderTriageReviewResult(m,lesson);
  return;
 }
 const total=moduleQuestionCount(m);
 const correctCount=Object.values(quizAnswers).filter(a=>a.correct===true).length;
 const review=m.mode==='review';
 const ungradedReview=moduleIsUngradedReview(m);
 /* Lessons may set a stricter pass mark per module; the shared default stays 75%. */
 const threshold=Number.isFinite(Number(m.passThreshold))?Number(m.passThreshold):75;
 const snap=snapshotModuleState(st,m.id);
 const scored=moduleUsesScoring(m);
 const remoteScoring=scored&&!(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson));
 let pct,passed;
 if(remoteScoring){
  const resultEl=document.querySelector('#l2QuizResult');
  if(resultEl)resultEl.innerHTML='<div class="feedback-box"><strong>Scoring…</strong></div>';
  let result;
  try{
   result=await finalizeModuleAttemptRemotely(lesson.id,m.id);
  }catch(error){
   if(resultEl)resultEl.innerHTML='<div class="feedback-box"><strong>Could not score this module.</strong> Check your connection and try again.</div><div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary" id="l2RetryScoring">Retry</button></div>';
   document.querySelector('#l2RetryScoring')?.addEventListener('click',()=>void renderQuizResult());
   return;
  }
  pct=result.score;
  passed=!!result.passed;
  st.moduleScores[m.id]=pct;
  if(passed)st.moduleProgress[m.id]=true;
 }else{
  pct=total?Math.round((correctCount/total)*100):0;
  passed=review||ungradedReview?true:pct>=threshold;
  if(scored)st.moduleScores[m.id]=pct;
  if(passed)st.moduleProgress[m.id]=true;
 }
 document.querySelector('#l2QuizResult').innerHTML=ungradedReview
  ?`<div class="feedback-box"><strong>Review complete.</strong> You finished all ${total} source review ${total===1?'item':'items'}. This module is intentionally ungraded until Hannah validates authoritative answer keys.</div>
  <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
   <button class="secondary" id="l2RetakeQuiz">Start the review again</button>
   <button class="primary" id="l2CloseModuleModal">Return to curriculum</button>
  </div>`
  :review
  ?`<div class="feedback-box"><strong>Review complete.</strong> You answered ${correctCount} of ${total} correctly. There is no pass mark for this review — its purpose is to show you which areas to revisit. Reopen any module from the curriculum to re-read the terms behind the items you missed.</div>
  <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
   <button class="secondary" id="l2RetakeQuiz">Start the review again</button>
   <button class="primary" id="l2CloseModuleModal">Return to curriculum</button>
  </div>`
  :`<div class="feedback-box"><strong>Score: ${pct}%</strong> (${correctCount} of ${total} correct) — ${passed?'Module marked complete.':`Retake recommended (${threshold}% needed to mark complete).`}</div>
  <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
   ${!passed?'<button class="secondary" id="l2RetakeQuiz">Retake knowledge check</button>':''}
   <button class="primary" id="l2CloseModuleModal">Return to curriculum</button>
  </div>`;
 document.querySelector('#l2RetakeQuiz')?.addEventListener('click',()=>{quizAnswers={};resetModuleModalState();renderModuleModal()});
 document.querySelector('#l2CloseModuleModal')?.addEventListener('click',()=>closeActiveModuleToLesson({focusModuleId:m.id}));
 /* Attempt counting and quiz_score are now owned by finalize-module-attempt (server) for
    remotely-scored modules -- saveProgress() below deliberately omits those fields in that
    case so it can't clobber the server-computed values with a stale client tally. */
 const saved=await saveProgress(lesson,st,{attempt:!remoteScoring&&scored});
 if(!saved){
  restoreModuleState(st,m.id,snap);
  return;
 }
 if(passed)toast(review||ungradedReview?`${m.title} complete`:`${m.title} module complete — ${pct}%`);
}

/* ---- Case runner ---- */
function openLessonCase(id){
 const st=activeState();
 st.caseId=id;st.caseStep=0;
 renderLessonCase();
 switchView('level2CaseRunner');
}
function renderLessonCase(){
 const lesson=activeLesson(),st=activeState();
 const c=lesson.content.cases.find(x=>x.id===st.caseId); if(!c)return;
 document.querySelector('#l2CaseTitle').textContent=c.title;
 document.querySelector('#l2CaseSubtitle').textContent=`${c.species} • ${c.stages[st.caseStep]}`;
 document.querySelector('#l2CaseStepLabel').textContent=c.stages[st.caseStep];
 document.querySelector('#l2CaseProgress').style.width=`${((st.caseStep+1)/c.stages.length)*100}%`;
 document.querySelector('#l2CaseStageNav').innerHTML=c.stages.map((s,i)=>`<button class="${i===st.caseStep?'active':''}" data-l2-case-step="${i}">${i+1}. ${s}</button>`).join('');
 document.querySelector('#l2CasePatientName').textContent=c.patient;
 document.querySelector('#l2CaseSignalment').textContent=c.signalment;
 document.querySelector('#l2CaseHistory').textContent=c.history;
 document.querySelector('#l2CaseStepName').textContent=c.stages[st.caseStep];
 document.querySelector('#l2CaseStageContent').innerHTML=c.content[st.caseStep];
 const hwCfg=c.hwWidgets&&c.hwWidgets[String(st.caseStep)]; if(hwCfg)wireHwWidget(hwCfg);
 wireAnatomyWidgets(document.querySelector('#l2CaseStageContent'));
 document.querySelectorAll('[data-l2-case-step]').forEach(b=>b.onclick=()=>{st.caseStep=+b.dataset.l2CaseStep;renderLessonCase()});
 if(!st.caseDecisions[c.id])st.caseDecisions[c.id]={};
 const chosenForCase=st.caseDecisions[c.id];
 Object.keys(c.decisions).forEach(hostId=>{
  const el=document.querySelector('#'+hostId);
  if(!el)return;
  const d=c.decisions[hostId];
  const priorChoice=chosenForCase[hostId];
  el.innerHTML=d.opts.map((o,i)=>`<button class="case-choice" data-opt="${i}">${o}</button>`).join('')+'<div class="l2-case-feedback"></div>';
  if(Number.isInteger(priorChoice)){
   el.querySelectorAll('.case-choice').forEach((b2,i2)=>{b2.disabled=true;if(i2===d.correct)b2.classList.add('selected')});
   el.querySelector('.l2-case-feedback').innerHTML=`<div class="feedback"><p><strong>${priorChoice===d.correct?'Correct.':'Consider the veterinarian-approved answer:'}</strong> ${d.exp}</p></div>`;
  }
  el.querySelectorAll('.case-choice').forEach(btn=>btn.onclick=()=>{
   const chosen=+btn.dataset.opt;
   chosenForCase[hostId]=chosen;
   el.querySelectorAll('.case-choice').forEach((b2,i2)=>{b2.disabled=true;if(i2===d.correct)b2.classList.add('selected')});
   el.querySelector('.l2-case-feedback').innerHTML=`<div class="feedback"><p><strong>${chosen===d.correct?'Correct.':'Consider the veterinarian-approved answer:'}</strong> ${d.exp}</p></div>`;
   toast(chosen===d.correct?'Correct decision recorded':'Feedback recorded');
  });
 });
 document.querySelector(`#completeL2Case${c.id}`)?.addEventListener('click',async btnEvt=>{
  if(isBundledFallbackLesson(lesson)||isLocalOnlyLesson(lesson)){
   if(!st.casesCompleted.includes(c.id))st.casesCompleted.push(c.id);
   toast(`${c.title} completed`);
   await saveProgress(lesson,st);
   st.tab='cases';
   switchView('level2');
   paintLesson();
   return;
  }
  const decisionHostIds=Object.keys(c.decisions||{});
  const unanswered=decisionHostIds.filter(hostId=>!Number.isInteger(chosenForCase[hostId]));
  if(unanswered.length>0){
   toast('Answer every decision point in this case before marking it complete');
   return;
  }
  const completeBtn=btnEvt?.currentTarget;
  if(completeBtn)completeBtn.disabled=true;
  try{
   const result=await recordCompletionRemotely(lesson.id,'case',c.id,{decisions:chosenForCase});
   if(Array.isArray(result.casesCompleted))st.casesCompleted=result.casesCompleted;
   else if(!st.casesCompleted.includes(c.id))st.casesCompleted.push(c.id);
   toast(`${c.title} completed`);
   await saveProgress(lesson,st);
   st.tab='cases';
   switchView('level2');
   paintLesson();
  }catch(error){
   toast(error.message||'Could not save this case completion');
   if(completeBtn)completeBtn.disabled=false;
  }
 });
}

function askHannahAboutLesson(){
 const prompt=activeLesson()?.content?.header?.askPrompt;
 switchView('ask');
 if(prompt)document.querySelector('#askInput').value=prompt;
}
document.querySelector('#openAskHannahL2')?.addEventListener('click',askHannahAboutLesson);
document.querySelector('#openAskHannahL2Overview')?.addEventListener('click',askHannahAboutLesson);
document.querySelector('#backToAcademiesL2')?.addEventListener('click',()=>openCourseHub(currentCourse.slug,currentCourse.label));
// Back-button click handling for #backToMedicalAcademyFromL2Hub is wired dynamically
// per-course inside paintCourseHubHeader() (see courseAcademyContext) so it can route
// to whichever academy owns the current course, not just Medical Academy.
document.querySelector('#exitLevel2Case')?.addEventListener('click',()=>{activeState().tab='cases';switchView('level2');paintLesson()});
document.querySelector('#level2ResourcesBtn')?.addEventListener('click',()=>{
 const h=activeLesson()?.content?.header||{};
 openModal(`<span class="eyebrow">Level 2 resources</span><h1>${h.resourcesTitle||'Resource library'}</h1><p>${h.resourcesBody||''}</p><p class="safety-note"><strong>Prototype boundary</strong><span>${h.resourcesNote||''}</span></p>`);
});
document.querySelectorAll('[data-l2tab]').forEach(b=>b.onclick=()=>{activeState().tab=b.dataset.l2tab;paintLesson()});

document.addEventListener('hls:authenticated',()=>{renderLevel2Hub()});
})();
