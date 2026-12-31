import{$ as e,A as t,B,Ct as a,D,E,H as o,L,O,Q as l,St as u,V,X as f,Z as p,_t as m,et as h,ft as g,ht as _,lt as S,pt as w,tt as b,ut as x,v,vt as C,y}from"../chunks/Db-OjGrZ.js";import{t as T}from"../chunks/Lsdo_HQ-.js";import{i,r,t as c}from"../chunks/XKca_7jf.js";var k=o(`<span> </span>`),A=o(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`),j=e=>{var t=M();B(e,t)},M=o(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),N=o(`<span class="block svelte-804qae"><!></span>`),P=o(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=o(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=o(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`),s=o(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1),R=o(`<!> <!>`,1);function z(o){let M=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,z={"@context":`https://schema.org`,"@type":`WebSite`,name:r,url:`${i}/`,description:M};var n=R(),d=p(n);c(d,{title:`irufano - The Developer's Knowledge Hub`,description:M,path:`/`,get jsonLd(){return z}}),function(o){let i=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Materials`,description:`Interactive slides`,href:`/materials`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];T(o,{get links(){return i},intro:e=>{var t=s();u(2),B(e,t)},upper:e=>{(function(e,t){C(t,!0);let o=[`def refine(ideas):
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
    return topics`],V=Math.max(...o.map(e=>e.split(`
`).length)),p=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),T=w(0),i=w(0),r=_(()=>o[b(T)]),c=_(()=>(b(r).slice(0,b(i)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,B)=>{let a=``;return a=p.has(e)||/^\d+$/.test(e)?`text-accent`:B[t-1]===`def`||B[t+1]===`(`||B[t-1]===`.`&&B[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:a}}));x(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){g(i,h(b(r).length));return}let e;function t(){b(i)<b(r).length?(g(i,b(i)+1),e=setTimeout(t,b(r)[b(i)-1]===`
`?220:55)):e=setTimeout(()=>{g(i,0),g(T,(b(T)+1)%o.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var j=A(),M=f(j),N=f(M);E(N,17,()=>b(c),D,(e,t)=>{var a=k(),D=l(a,!0);S(()=>{y(a,1,O(b(t).cls),`svelte-sl1jwl`),L(D,b(t).text)}),B(e,a)}),u(),a(M),a(j),S(()=>v(j,`height: calc(${V??``} * 1.5em)`)),B(e,j),m()})(e,{})},lower:o=>{(function(o,O){C(O,!0);let u=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],y=w(0),T=w(0),i=_(()=>u[b(y)]);x(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){g(T,u[0].tests.length+1);return}let e=!1,t,B=e=>new Promise(B=>t=setTimeout(B,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=u[t];g(y,h(t)),g(T,0),await B(600);for(let t=1;t<=e.length+1;t++)g(T,h(t)),await B(450);await B(3e3),t=(t+1)%u.length}})(),()=>{e=!0,clearTimeout(t)}});var r=I();v(r,`height: calc(4 * 1.5em)`);var c=f(r),k=f(c),A=e=>{var t=N();j(f(t)),a(t),B(e,t)};t(k,e=>{b(T)===0&&e(A)});var M=e(k);E(M,17,()=>b(i).tests,D,(D,E,o)=>{var O=V(),u=p(O),m=D=>{var O=P(),u=e(f(O),2),V=l(u),p=e(u),m=e=>{j(e)};t(p,e=>{b(T)===o+1&&e(m)}),a(O),S(()=>L(V,`test_${b(E)??``}`)),B(D,O)};t(u,e=>{b(T)>o&&e(m)}),B(D,O)});var s=e(M),R=t=>{var D=F(),E=f(D),o=l(E),O=e(E,2),u=l(O);j(e(O)),a(D),S(()=>{L(o,`${b(i).tests.length??``} passed`),L(u,`in ${b(i).time??``}`)}),B(t,D)};t(s,e=>{b(T)>b(i).tests.length&&e(R)}),a(c),a(r),B(o,r),m()})(o,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}(e(d,2),{}),B(o,n)}export{z as component};