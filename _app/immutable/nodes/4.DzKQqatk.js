import{$ as e,B as t,D as n,E as r,F as i,J as a,R as o,_ as s,at as c,ct as l,et as u,ft as d,g as f,gt as p,ht as m,it as h,k as g,lt as _,ot as v,pt as y,rt as b,ut as x,v as S,z as C}from"../chunks/Ct72VBfv.js";import{t as w}from"../chunks/THIoQDAr.js";import{i as T,r as E,t as D}from"../chunks/Gb9DrIC6.js";var O=t(`<span> </span>`),k=t(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`);function A(t,h){y(h,!0);let g=[`def refine(ideas):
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
    return topics`],v=Math.max(...g.map(e=>e.split(`
`).length)),C=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),w=_(0),T=_(0),E=x(()=>g[a(w)]),D=x(()=>(a(E).slice(0,a(T)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,n)=>{let r=``;return r=C.has(e)||/^\d+$/.test(e)?`text-accent`:n[t-1]===`def`||n[t+1]===`(`||n[t-1]===`.`&&n[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:r}}));u(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){l(T,a(E).length,!0);return}let e;function t(){a(T)<a(E).length?(l(T,a(T)+1),e=setTimeout(t,a(E)[a(T)-1]===`
`?220:55)):e=setTimeout(()=>{l(T,0),l(w,(a(w)+1)%g.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var A=k(),j=b(A);r(b(j),17,()=>a(D),n,(t,n)=>{var r=O(),l=c(r,!0);e(()=>{s(r,1,S(a(n).cls),`svelte-sl1jwl`),i(l,a(n).text)}),o(t,r)}),m(),p(j),p(A),e(()=>f(A,`height: calc(${v??``} * 1.5em)`)),o(t,A),d()}var j=e=>{o(e,M())},M=t(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),N=t(`<span class="block svelte-804qae"><!></span>`),P=t(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=t(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=t(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`);function L(t,s){y(s,!0);let m=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],S=_(0),w=_(0),T=x(()=>m[a(S)]);u(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){l(w,m[0].tests.length+1);return}let e=!1,t,n=e=>new Promise(n=>t=setTimeout(n,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=m[t];l(S,t,!0),l(w,0),await n(600);for(let t=1;t<=e.length+1;t++)l(w,t,!0),await n(450);await n(3e3),t=(t+1)%m.length}})(),()=>{e=!0,clearTimeout(t)}});var E=I();f(E,`height: calc(4 * 1.5em)`);var D=b(E),O=b(D),k=e=>{var t=N();j(b(t)),p(t),o(e,t)};g(O,e=>{a(w)===0&&e(k)});var A=v(O);r(A,17,()=>a(T).tests,n,(t,n,r)=>{var s=C(),l=h(s),u=t=>{var s=P(),l=v(b(s),2),u=c(l),d=v(l),f=e=>{j(e)};g(d,e=>{a(w)===r+1&&e(f)}),p(s),e(()=>i(u,`test_${a(n)??``}`)),o(t,s)};g(l,e=>{a(w)>r&&e(u)}),o(t,s)});var M=v(A),L=t=>{var n=F(),r=b(n),s=c(r),l=v(r,2),u=c(l);j(v(l)),p(n),e(()=>{i(s,`${a(T).tests.length??``} passed`),i(u,`in ${a(T).time??``}`)}),o(t,n)};g(M,e=>{a(w)>a(T).tests.length&&e(L)}),p(D),p(E),o(t,E),d()}var R=t(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1);function z(e){let t=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];w(e,{get links(){return t},intro:e=>{var t=R();m(2),o(e,t)},upper:e=>{A(e,{})},lower:e=>{L(e,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}var B=t(`<!> <!>`,1);function V(e){let t=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,n={"@context":`https://schema.org`,"@type":`WebSite`,name:E,url:`${T}/`,description:t};var r=B(),i=h(r);D(i,{title:`irufano - The Developer's Knowledge Hub`,description:t,path:`/`,get jsonLd(){return n}}),z(v(i,2),{}),o(e,r)}export{V as component};