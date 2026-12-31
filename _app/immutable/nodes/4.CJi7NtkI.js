import{$ as e,A as t,B,Et as D,G as i,N,Tt as o,U as s,W as c,_t as l,at as u,b,bt as f,et as p,gt as m,j,k,mt as _,nt as v,pt as y,rt as d,tt as S,x,xt as C,yt as w}from"../chunks/nPw9r90_.js";import{t as T}from"../chunks/Dj6R6bt_.js";import{i as E,r,t as O}from"../chunks/Em47PWow.js";var g=i(`<span> </span>`),A=i(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`),h=e=>{var t=M();s(e,t)},M=i(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),a=i(`<span class="block svelte-804qae"><!></span>`),P=i(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=i(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=i(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`),L=i(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1),R=i(`<!> <!>`,1);function z(i){let M=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,z={"@context":`https://schema.org`,"@type":`WebSite`,name:r,url:`${E}/`,description:M};var n=R(),V=p(n);O(V,{title:`irufano - The Developer's Knowledge Hub`,description:M,path:`/`,get jsonLd(){return z}}),function(i){let E=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Materials`,description:`Interactive slides`,href:`/materials`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];T(i,{get links(){return E},intro:e=>{var t=L();o(2),s(e,t)},upper:i=>{(function(i,N){C(N,!0);let c=[`def refine(ideas):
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
    return topics`],p=Math.max(...c.map(e=>e.split(`
`).length)),v=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),T=l(0),E=l(0),r=w(()=>c[u(T)]),O=w(()=>(u(r).slice(0,u(E)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,B)=>{let D=``;return D=v.has(e)||/^\d+$/.test(e)?`text-accent`:B[t-1]===`def`||B[t+1]===`(`||B[t-1]===`.`&&B[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:D}}));_(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){m(E,d(u(r).length));return}let e;function t(){u(E)<u(r).length?(m(E,u(E)+1),e=setTimeout(t,u(r)[u(E)-1]===`
`?220:55)):e=setTimeout(()=>{m(E,0),m(T,(u(T)+1)%c.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var h=A(),M=e(h),a=e(M);k(a,17,()=>u(O),t,(e,t)=>{var D=g(),i=S(D,!0);y(()=>{x(D,1,j(u(t).cls),`svelte-sl1jwl`),B(i,u(t).text)}),s(e,D)}),o(),D(M),D(h),y(()=>b(h,`height: calc(${p??``} * 1.5em)`)),s(i,h),f()})(i,{})},lower:i=>{(function(i,o){C(o,!0);let j=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],x=l(0),T=l(0),E=w(()=>j[u(x)]);_(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){m(T,j[0].tests.length+1);return}let e=!1,t,B=e=>new Promise(B=>t=setTimeout(B,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=j[t];m(x,d(t)),m(T,0),await B(600);for(let t=1;t<=e.length+1;t++)m(T,d(t)),await B(450);await B(3e3),t=(t+1)%j.length}})(),()=>{e=!0,clearTimeout(t)}});var r=I();b(r,`height: calc(4 * 1.5em)`);var O=e(r),g=e(O),A=t=>{var B=a();h(e(B)),D(B),s(t,B)};N(g,e=>{u(T)===0&&e(A)});var M=v(g);k(M,17,()=>u(E).tests,t,(t,i,o)=>{var l=c(),b=p(l),f=t=>{var c=P(),l=v(e(c),2),b=S(l),f=v(l),p=e=>{h(e)};N(f,e=>{u(T)===o+1&&e(p)}),D(c),y(()=>B(b,`test_${u(i)??``}`)),s(t,c)};N(b,e=>{u(T)>o&&e(f)}),s(t,l)});var L=v(M),R=t=>{var i=F(),N=e(i),o=S(N),c=v(N,2),l=S(c);h(v(c)),D(i),y(()=>{B(o,`${u(E).tests.length??``} passed`),B(l,`in ${u(E).time??``}`)}),s(t,i)};N(L,e=>{u(T)>u(E).tests.length&&e(R)}),D(O),D(r),s(i,r),f()})(i,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}(v(V,2),{}),s(i,n)}export{z as component};