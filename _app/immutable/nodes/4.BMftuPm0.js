import{B as e,D as t,E as n,I as r,V as i,Y as a,_ as o,_t as s,at as c,dt as l,et as u,g as d,gt as f,it as p,k as m,lt as h,mt as g,ot as _,pt as v,st as y,tt as b,ut as x,v as S,z as C}from"../chunks/CSc8K-7u.js";import{t as w}from"../chunks/CflGEOQv.js";import{i as T,r as E,t as D}from"../chunks/DeSWcxZ-.js";var O=i(`<span> </span>`),k=i(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`);function A(e,i){g(i,!0);let c=[`def refine(ideas):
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
    return topics`],m=Math.max(...c.map(e=>e.split(`
`).length)),y=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),w=x(0),T=x(0),E=l(()=>c[a(w)]),D=l(()=>(a(E).slice(0,a(T)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,n)=>{let r=``;return r=y.has(e)||/^\d+$/.test(e)?`text-accent`:n[t-1]===`def`||n[t+1]===`(`||n[t-1]===`.`&&n[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:r}}));b(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){h(T,a(E).length,!0);return}let e;function t(){a(T)<a(E).length?(h(T,a(T)+1),e=setTimeout(t,a(E)[a(T)-1]===`
`?220:55)):e=setTimeout(()=>{h(T,0),h(w,(a(w)+1)%c.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var A=k(),j=p(A);n(p(j),17,()=>a(D),t,(e,t)=>{var n=O(),i=_(n,!0);u(()=>{o(n,1,S(a(t).cls),`svelte-sl1jwl`),r(i,a(t).text)}),C(e,n)}),f(),s(j),s(A),u(()=>d(A,`height: calc(${m??``} * 1.5em)`)),C(e,A),v()}var j=e=>{C(e,M())},M=i(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),N=i(`<span class="block svelte-804qae"><!></span>`),P=i(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=i(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=i(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`);function L(i,o){g(o,!0);let f=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],S=x(0),w=x(0),T=l(()=>f[a(S)]);b(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){h(w,f[0].tests.length+1);return}let e=!1,t,n=e=>new Promise(n=>t=setTimeout(n,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=f[t];h(S,t,!0),h(w,0),await n(600);for(let t=1;t<=e.length+1;t++)h(w,t,!0),await n(450);await n(3e3),t=(t+1)%f.length}})(),()=>{e=!0,clearTimeout(t)}});var E=I();d(E,`height: calc(4 * 1.5em)`);var D=p(E),O=p(D),k=e=>{var t=N();j(p(t)),s(t),C(e,t)};m(O,e=>{a(w)===0&&e(k)});var A=y(O);n(A,17,()=>a(T).tests,t,(t,n,i)=>{var o=e(),l=c(o),d=e=>{var t=P(),o=y(p(t),2),c=_(o),l=y(o),d=e=>{j(e)};m(l,e=>{a(w)===i+1&&e(d)}),s(t),u(()=>r(c,`test_${a(n)??``}`)),C(e,t)};m(l,e=>{a(w)>i&&e(d)}),C(t,o)});var M=y(A),L=e=>{var t=F(),n=p(t),i=_(n),o=y(n,2),c=_(o);j(y(o)),s(t),u(()=>{r(i,`${a(T).tests.length??``} passed`),r(c,`in ${a(T).time??``}`)}),C(e,t)};m(M,e=>{a(w)>a(T).tests.length&&e(L)}),s(D),s(E),C(i,E),v()}var R=i(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1);function z(e){let t=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];w(e,{get links(){return t},intro:e=>{var t=R();f(2),C(e,t)},upper:e=>{A(e,{})},lower:e=>{L(e,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}var B=i(`<!> <!>`,1);function V(e){let t=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,n={"@context":`https://schema.org`,"@type":`WebSite`,name:E,url:`${T}/`,description:t};var r=B(),i=c(r);D(i,{title:`irufano - The Developer's Knowledge Hub`,description:t,path:`/`,get jsonLd(){return n}}),z(y(i,2),{}),C(e,r)}export{V as component};