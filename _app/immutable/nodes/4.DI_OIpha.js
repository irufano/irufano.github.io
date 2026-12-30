import{H as e,O as t,R as n,U as r,V as i,Z as a,_t as o,b as s,bt as c,ct as l,ft as u,gt as d,j as f,k as p,lt as m,mt as h,nt as g,pt as _,rt as v,st as y,ut as b,v as x,y as S,yt as C}from"../chunks/coIyB_ez.js";import{t as w}from"../chunks/C70PSCH2.js";import{i as T,r as E,t as D}from"../chunks/CFXAfOH5.js";var O=r(`<span> </span>`),k=r(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`);function A(e,r){o(r,!0);let l=[`def refine(ideas):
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
    return topics`],f=Math.max(...l.map(e=>e.split(`
`).length)),b=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),w=_(0),T=_(0),E=h(()=>l[a(w)]),D=h(()=>(a(E).slice(0,a(T)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,n)=>{let r=``;return r=b.has(e)||/^\d+$/.test(e)?`text-accent`:n[t-1]===`def`||n[t+1]===`(`||n[t-1]===`.`&&n[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:r}}));v(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){u(T,a(E).length,!0);return}let e;function t(){a(T)<a(E).length?(u(T,a(T)+1),e=setTimeout(t,a(E)[a(T)-1]===`
`?220:55)):e=setTimeout(()=>{u(T,0),u(w,(a(w)+1)%l.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var A=k(),j=y(A);t(y(j),17,()=>a(D),p,(e,t)=>{var r=O(),o=m(r,!0);g(()=>{S(r,1,s(a(t).cls),`svelte-sl1jwl`),n(o,a(t).text)}),i(e,r)}),C(),c(j),c(A),g(()=>x(A,`height: calc(${f??``} * 1.5em)`)),i(e,A),d()}var j=e=>{i(e,M())},M=r(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),N=r(`<span class="block svelte-804qae"><!></span>`),P=r(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),F=r(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),I=r(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`);function L(r,s){o(s,!0);let S=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],C=_(0),w=_(0),T=h(()=>S[a(C)]);v(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){u(w,S[0].tests.length+1);return}let e=!1,t,n=e=>new Promise(n=>t=setTimeout(n,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=S[t];u(C,t,!0),u(w,0),await n(600);for(let t=1;t<=e.length+1;t++)u(w,t,!0),await n(450);await n(3e3),t=(t+1)%S.length}})(),()=>{e=!0,clearTimeout(t)}});var E=I();x(E,`height: calc(4 * 1.5em)`);var D=y(E),O=y(D),k=e=>{var t=N();j(y(t)),c(t),i(e,t)};f(O,e=>{a(w)===0&&e(k)});var A=b(O);t(A,17,()=>a(T).tests,p,(t,r,o)=>{var s=e(),u=l(s),d=e=>{var t=P(),s=b(y(t),2),l=m(s),u=b(s),d=e=>{j(e)};f(u,e=>{a(w)===o+1&&e(d)}),c(t),g(()=>n(l,`test_${a(r)??``}`)),i(e,t)};f(u,e=>{a(w)>o&&e(d)}),i(t,s)});var M=b(A),L=e=>{var t=F(),r=y(t),o=m(r),s=b(r,2),l=m(s);j(b(s)),c(t),g(()=>{n(o,`${a(T).tests.length??``} passed`),n(l,`in ${a(T).time??``}`)}),i(e,t)};f(M,e=>{a(w)>a(T).tests.length&&e(L)}),c(D),c(E),i(r,E),d()}var R=r(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1);function z(e){let t=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Materials`,description:`Interactive slides`,href:`/materials`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];w(e,{get links(){return t},intro:e=>{var t=R();C(2),i(e,t)},upper:e=>{A(e,{})},lower:e=>{L(e,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}var B=r(`<!> <!>`,1);function V(e){let t=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`,n={"@context":`https://schema.org`,"@type":`WebSite`,name:E,url:`${T}/`,description:t};var r=B(),a=l(r);D(a,{title:`irufano - The Developer's Knowledge Hub`,description:t,path:`/`,get jsonLd(){return n}}),z(b(a,2),{}),i(e,r)}export{V as component};