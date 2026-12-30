import{$ as e,A as t,B as n,G as r,N as i,St as a,U as o,W as s,at as c,b as l,dt as u,ft as d,gt as f,ht as p,it as m,j as h,lt as g,mt as _,ut as v,vt as y,x as b,xt as x,y as S,yt as C}from"../chunks/DPCAghIr.js";import{t as w}from"../chunks/D0CPEc8O.js";import{i as T,r as E,t as D}from"../chunks/FrUQ_Ffw.js";var O=r(`<span> </span>`),k=r(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`);function A(r,i){C(i,!0);let s=[`def refine(ideas):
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
    return topics`],d=Math.max(...s.map(e=>e.split(`
`).length)),v=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),w=p(0),T=p(0),E=f(()=>s[e(w)]),D=f(()=>(e(E).slice(0,e(T)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,n)=>{let r=``;return r=v.has(e)||/^\d+$/.test(e)?`text-accent`:n[t-1]===`def`||n[t+1]===`(`||n[t-1]===`.`&&n[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:r}}));c(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){_(T,e(E).length,!0);return}let t;function n(){e(T)<e(E).length?(_(T,e(T)+1),t=setTimeout(n,e(E)[e(T)-1]===`
`?220:55)):t=setTimeout(()=>{_(T,0),_(w,(e(w)+1)%s.length),t=setTimeout(n,700)},2800)}return t=setTimeout(n,700),()=>clearTimeout(t)});var A=k(),j=g(A);t(g(j),17,()=>e(D),h,(t,r)=>{var i=O(),a=u(i,!0);m(()=>{l(i,1,b(e(r).cls),`svelte-sl1jwl`),n(a,e(r).text)}),o(t,i)}),x(),a(j),a(A),m(()=>S(A,`height: calc(${d??``} * 1.5em)`)),o(r,A),y()}var j=e=>{o(e,M())},M=r(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),N=r(`<span class="block svelte-804qae"><!></span>`),P=r(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=r(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=r(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`);function L(r,l){C(l,!0);let b=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],x=p(0),w=p(0),T=f(()=>b[e(x)]);c(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){_(w,b[0].tests.length+1);return}let e=!1,t,n=e=>new Promise(n=>t=setTimeout(n,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=b[t];_(x,t,!0),_(w,0),await n(600);for(let t=1;t<=e.length+1;t++)_(w,t,!0),await n(450);await n(3e3),t=(t+1)%b.length}})(),()=>{e=!0,clearTimeout(t)}});var E=I();S(E,`height: calc(4 * 1.5em)`);var D=g(E),O=g(D),k=e=>{var t=N();j(g(t)),a(t),o(e,t)};i(O,t=>{e(w)===0&&t(k)});var A=d(O);t(A,17,()=>e(T).tests,h,(t,r,c)=>{var l=s(),f=v(l),p=t=>{var s=P(),l=d(g(s),2),f=u(l),p=d(l),h=e=>{j(e)};i(p,t=>{e(w)===c+1&&t(h)}),a(s),m(()=>n(f,`test_${e(r)??``}`)),o(t,s)};i(f,t=>{e(w)>c&&t(p)}),o(t,l)});var M=d(A),L=t=>{var r=F(),i=g(r),s=u(i),c=d(i,2),l=u(c);j(d(c)),a(r),m(()=>{n(s,`${e(T).tests.length??``} passed`),n(l,`in ${e(T).time??``}`)}),o(t,r)};i(M,t=>{e(w)>e(T).tests.length&&t(L)}),a(D),a(E),o(r,E),y()}var R=r(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1);function z(e){let t=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Materials`,description:`Interactive slides`,href:`/materials`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];w(e,{get links(){return t},intro:e=>{var t=R();x(2),o(e,t)},upper:e=>{A(e,{})},lower:e=>{L(e,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}var B=r(`<!> <!>`,1);function V(e){let t=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,n={"@context":`https://schema.org`,"@type":`WebSite`,name:E,url:`${T}/`,description:t};var r=B(),i=v(r);D(i,{title:`irufano - The Developer's Knowledge Hub`,description:t,path:`/`,get jsonLd(){return n}}),z(d(i,2),{}),o(e,r)}export{V as component};