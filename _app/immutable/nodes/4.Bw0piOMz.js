import{B as e,D as t,E as n,F as r,R as i,U as a,Y as o,_ as s,_t as c,at as l,b as u,ct as d,dt as f,et as p,f as m,ft as h,g,ht as _,k as v,mt as y,nt as b,ot as x,rt as S,st as C,tt as w,ut as T,v as E,vt as D,z as O}from"../chunks/-DNBNZnq.js";import{t as k}from"../chunks/Dfm1cLDg.js";import{t as A}from"../chunks/D74SEoGU.js";var j=e(`<span> </span>`),M=e(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-sl1jwl" aria-hidden="true"><code class="svelte-sl1jwl"><!><span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-sl1jwl"></span></code></pre>`);function N(e,a){_(a,!0);let u=[`def refine(ideas):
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
    return topics`],d=Math.max(...u.map(e=>e.split(`
`).length)),p=new Set([`def`,`for`,`in`,`return`,`if`,`not`,`else`,`lambda`]),m=f(0),v=f(0),x=h(()=>u[o(m)]),S=h(()=>(o(x).slice(0,o(v)).match(/\w+|\s+|[^\w\s]/g)??[]).map((e,t,n)=>{let r=``;return r=p.has(e)||/^\d+$/.test(e)?`text-accent`:n[t-1]===`def`||n[t+1]===`(`||n[t-1]===`.`&&n[t+1]===`(`?`text-fg`:`text-fg-muted`,{text:e,cls:r}}));b(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){T(v,o(x).length,!0);return}let e;function t(){o(v)<o(x).length?(T(v,o(v)+1),e=setTimeout(t,o(x)[o(v)-1]===`
`?220:55)):e=setTimeout(()=>{T(v,0),T(m,(o(m)+1)%u.length),e=setTimeout(t,700)},2800)}return e=setTimeout(t,700),()=>clearTimeout(e)});var O=M(),k=l(O);n(l(k),17,()=>o(S),t,(e,t)=>{var n=j(),a=C(n,!0);w(()=>{s(n,1,E(o(t).cls),`svelte-sl1jwl`),r(a,o(t).text)}),i(e,n)}),c(),D(k),D(O),w(()=>g(O,`height: calc(${d??``} * 1.5em)`)),i(e,O),y()}var P=e=>{i(e,F())},F=e(`<span class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent svelte-804qae"></span>`),I=e(`<span class="block svelte-804qae"><!></span>`),L=e(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae">✓</span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),R=e(`<span class="block svelte-804qae"><span class="text-accent svelte-804qae"> </span> <span class="text-fg-muted svelte-804qae"> </span><!></span>`),z=e(`<pre class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre svelte-804qae" aria-hidden="true"><code class="svelte-804qae"><!><!><!></code></pre>`);function B(e,a){_(a,!0);let s=[{tests:[`capture_idea`,`tag_note`,`save_to_brain`],time:`0.12s`},{tests:[`link_notes`,`find_backlinks`,`graph_edges`],time:`0.09s`},{tests:[`search_by_tag`,`rank_results`,`recall_idea`],time:`0.21s`},{tests:[`key_points`,`summarize_notes`,`drop_duplicates`],time:`0.15s`},{tests:[`spaced_repetition`,`schedule_review`,`update_interval`],time:`0.08s`},{tests:[`organize_topics`,`build_index`,`find_gaps`],time:`0.18s`},{tests:[`sync_notes`,`daily_note`,`export_markdown`],time:`0.33s`}],c=f(0),u=f(0),p=h(()=>s[o(c)]);b(()=>{if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){T(u,s[0].tests.length+1);return}let e=!1,t,n=e=>new Promise(n=>t=setTimeout(n,e));return(async()=>{let t=0;for(;!e;){let{tests:e}=s[t];T(c,t,!0),T(u,0),await n(600);for(let t=1;t<=e.length+1;t++)T(u,t,!0),await n(450);await n(3e3),t=(t+1)%s.length}})(),()=>{e=!0,clearTimeout(t)}});var m=z();g(m,`height: calc(4 * 1.5em)`);var S=l(m),E=l(S),k=e=>{var t=I();P(l(t)),D(t),i(e,t)};v(E,e=>{o(u)===0&&e(k)});var A=d(E);n(A,17,()=>o(p).tests,t,(e,t,n)=>{var a=O(),s=x(a),c=e=>{var a=L(),s=d(l(a),2),c=C(s),f=d(s),p=e=>{P(e)};v(f,e=>{o(u)===n+1&&e(p)}),D(a),w(()=>r(c,`test_${o(t)??``}`)),i(e,a)};v(s,e=>{o(u)>n&&e(c)}),i(e,a)});var j=d(A),M=e=>{var t=R(),n=l(t),a=C(n),s=d(n,2),c=C(s);P(d(s)),D(t),w(()=>{r(a,`${o(p).tests.length??``} passed`),r(c,`in ${o(p).time??``}`)}),i(e,t)};v(j,e=>{o(u)>o(p).tests.length&&e(M)}),D(S),D(m),i(e,m),y()}var V=e(`<h1 class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl">The Developer's <br/>Second <span class="text-accent">Brain</span>.</h1> <p class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0">A centralized system for organizing findings and converting technical
      notes into actionable assets.</p>`,1);function H(e){let t=[{label:`Posts`,description:`Developer notes and docs`,href:`/posts`},{label:`Tools`,description:`Tools and utilities`,href:`/tools`}];k(e,{get links(){return t},intro:e=>{var t=V();c(2),i(e,t)},upper:e=>{N(e,{})},lower:e=>{B(e,{})},$$slots:{intro:!0,upper:!0,lower:!0}})}var U=a(e(`<meta name="description"/> <link rel="canonical"/> <meta property="og:type" content="website"/> <meta property="og:url"/> <meta property="og:title"/> <meta property="og:description"/> <meta property="og:image"/> <meta property="og:image:width" content="1200"/> <meta property="og:image:height" content="630"/> <meta name="twitter:card" content="summary_large_image"/> <meta name="twitter:title"/> <meta name="twitter:description"/> <meta name="twitter:image"/> <script type="application/ld+json">
		{
			"@context": "https://schema.org",
			"@type": "WebSite",
			"name": "irufano",
			"url": "https://irufano.is-a.dev/",
			"description": "Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools."
		}
	<\/script>`,1));function W(e){let t=`irufano - The Developer's Knowledge Hub`,n=`Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.`;u(`1ewzqr7`,e=>{var r=U(),a=x(r);m(a,`content`,n);var o=d(a,2),s=d(o,4),l=d(s,2);m(l,`content`,t);var u=d(l,2);m(u,`content`,n);var f=d(u,2),h=d(f,8);m(h,`content`,t);var g=d(h,2);m(g,`content`,n);var _=d(g,2);c(2),w(()=>{m(o,`href`,`https://irufano.is-a.dev/`),m(s,`content`,`https://irufano.is-a.dev/`),m(f,`content`,A),m(_,`content`,A)}),p(()=>{S.title=`irufano - The Developer's Knowledge Hub`}),i(e,r)}),H(e,{})}export{W as component};