import{B as e,D as t,E as n,I as r,V as i,Y as a,_ as o,_t as s,at as c,ct as l,dt as u,et as d,ft as f,g as p,ht as m,k as h,mt as g,ot as _,st as v,tt as y,ut as b,v as x,vt as S,z as C}from"../chunks/BF7iJ6La.js";import{t as w}from"../chunks/Dv6ufNfw.js";import{i as T,r as E,t as D}from"../chunks/pgavezxK.js";var O=i(`<span> </span>`),k=i(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`);function A(e,i){m(i,!0);let l=[`def refine(ideas):
    notes = []
    for i in ideas:
        notes.append(i.solid())
    return notes`,`def capture(idea):
    note = Note(idea)
    note.tags = extract_tags(idea)
    brain.save(note)
    return note`,`def link(a, b):
    a.links.add(b)
    b.links.add(a)
    return a.links & b.links`,`def recall(query):
    hits = brain.search(query)
    hits.sort(key=lambda n: n.score)
    return hits[:5]`,`def distill(notes):
    ideas = set()
    for n in notes:
        ideas |= n.key_points()
    return sorted(ideas)`,`def review(note, recalled):
    if recalled:
        note.interval *= 2
    else:
        note.interval = 1`,`def daily_note(date):
    path = f"notes/{date}.md"
    if not exists(path):
        write(path, "# Today")
    return path`,`def organize(notes):
    topics = defaultdict(list)
    for n in notes:
        topics[n.topic].append(n)
    return topics`],h=Math.max(...l.map(e=>e.split(`
`).length)),_=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),w=u(0),T=u(0),E=f(()=>l[a(w)]),D=f(()=>(a(E).slice(0,a(T)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,n)=>{let r=``;return r=_.has(e)||/^\d+$/.test(e)?`text-accent`:n[t-1]===`def`||n[t+1]===`(`||n[t-1]===`.`&&n[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:r}}));y(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){b(T,a(E).length,!0);return}let e;function t(){a(T)<a(E).length?(b(T,a(T)+1),e=setTimeout(t,a(E)[a(T)-1]===`
`?220:55)):e=setTimeout(()=>{b(T,0),b(w,(a(w)+1)%l.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var A=k(),j=c(A);n(c(j),17,()=>a(D),t,(e,t)=>{var n=O(),i=v(n,!0);d(()=>{o(n,1,x(a(t).cls),`svelte-sl1jwl`),r(i,a(t).text)}),C(e,n)}),s(),S(j),S(A),d(()=>p(A,`height: calc(${h??``} * 1.5em)`)),C(e,A),g()}var j=e=>{C(e,M())},M=i(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),N=i(`<span class="block svelte-804qae"><!></span>`),P=i(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=i(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=i(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`);function L(i,o){m(o,!0);let s=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],x=u(0),w=u(0),T=f(()=>s[a(x)]);y(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){b(w,s[0].tests.length+1);return}let e=!1,t,n=e=>new Promise(n=>t=setTimeout(n,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=s[t];b(x,t,!0),b(w,0),await n(600);for(let t=1;t<=e.length+1;t++)b(w,t,!0),await n(450);await n(3e3),t=(t+1)%s.length}})(),()=>{e=!0,clearTimeout(t)}});var E=I();p(E,`height: calc(4 * 1.5em)`);var D=c(E),O=c(D),k=e=>{var t=N();j(c(t)),S(t),C(e,t)};h(O,e=>{a(w)===0&&e(k)});var A=l(O);n(A,17,()=>a(T).tests,t,(t,n,i)=>{var o=e(),s=_(o),u=e=>{var t=P(),o=l(c(t),2),s=v(o),u=l(o),f=e=>{j(e)};h(u,e=>{a(w)===i+1&&e(f)}),S(t),d(()=>r(s,`test_${a(n)??``}`)),C(e,t)};h(s,e=>{a(w)>i&&e(u)}),C(t,o)});var M=l(A),L=e=>{var t=F(),n=c(t),i=v(n),o=l(n,2),s=v(o);j(l(o)),S(t),d(()=>{r(i,`${a(T).tests.length??``} passed`),r(s,`in ${a(T).time??``}`)}),C(e,t)};h(M,e=>{a(w)>a(T).tests.length&&e(L)}),S(D),S(E),C(i,E),g()}var R=i(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1);function z(e){let t=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Materials`,description:`Interactive slides`,href:`/materials`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];w(e,{get links(){return t},intro:e=>{var t=R();s(2),C(e,t)},upper:e=>{A(e,{})},lower:e=>{L(e,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}var B=i(`<!> <!>`,1);function V(e){let t=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,n={"@context":`https://schema.org`,"@type":`WebSite`,name:E,url:`${T}/`,description:t};var r=B(),i=_(r);D(i,{title:`irufano - The Developer's Knowledge Hub`,description:t,path:`/`,get jsonLd(){return n}}),z(l(i,2),{}),C(e,r)}export{V as component};