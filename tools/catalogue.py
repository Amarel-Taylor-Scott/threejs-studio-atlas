"""Derive an offline, credential-free desk and CSV files from public references."""
from pathlib import Path
import argparse, collections, csv, hashlib, io, json, re, datetime
BASE=Path(__file__).resolve().parents[1]
SRC=BASE/'data';UI=BASE/'web'
NAME=re.compile(r'[A-Za-z0-9][A-Za-z0-9-]{0,38}/[A-Za-z0-9_.-]+')
PIN=re.compile(r'[\da-f]{40}')
def require(ok,msg):
    if not ok:raise ValueError(msg)
def field(v):
    if isinstance(v,list):v=' | '.join(map(str,v))
    if isinstance(v,bool):v=int(v)
    s=str(v)
    return "'"+s if s.lstrip().startswith(('=','+','-','@')) else s
def table(rows,names):
    out=io.StringIO()
    t=csv.writer(out,lineterminator='\n');t.writerow(names)
    for r in rows:t.writerow(field(r.get(k,''))for k in names)
    return out.getvalue()
def data():
    read=lambda s:json.loads((SRC/s).read_text())
    lines=lambda s:[json.loads(x)for x in(SRC/s).read_text().splitlines() if x.strip()]
    rows=lines('projects.jsonl');files=lines('examples.jsonl');tech=read('techniques.json');counts=read('counts.json')
    keys=set();ids=set();states=collections.Counter()
    for v in rows:
        name=v['name'];r=v['id']
        require(NAME.fullmatch(name) and name.casefold() not in keys and PIN.fullmatch(v['head']),name)
        require(isinstance(r,int) and r>0 and r not in ids,'Duplicate or indeterminate ID')
        require(all(NAME.fullmatch(k)for k in v['aliases']),'Alias syntax')
        require(datetime.datetime.fromisoformat(v['checked']).tzinfo,'Time of check')
        require(v['source'] and isinstance(v['fork'],bool) and isinstance(v['archive'],bool),'Source or status')
        if 'checkout'in v:require(PIN.fullmatch(v['checkout']),name)
        if v.get('idChanged'):require(r not in v['idChanged'],'ID ambiguity')
        if v.get('readme'):require(v['readme'].lower().startswith('https://github.com/'+name.lower()+'/blob/'),name)
        if v['state'] in ['Used','Tested']:require(v.get('observation'),'Evidence missing')
        keys.add(name.casefold());ids.add(r);states[v['state']]+=1
        v['url']='https://github.com/'+name
        v['revision']=v['url']+'/tree/'+v['head']
    require(counts['included']==len(rows) and states==counts['evidence'],'State totals')
    require(counts['requests']==counts['public']+counts['unresolved'],'Coverage')
    require(counts['distinctPublicIds']==len(rows)+sum(counts['excludedIds'].values()),'Identity rollup')
    require(counts['archives']==sum(v['archive']for v in rows),'Archives')
    require(counts['unclassified']==sum(v['licence']in ('','NOASSERTION') for v in rows),'Licence flags')
    require(counts['namedTrials']==sum('trial'in v for v in rows),'Trial coverage')
    require(len({v['slug'] for v in files})==len(files)==counts['exampleCount'],'Example catalogue')
    require(len({v['url']for v in tech})==len(tech)==counts['techniqueCount'],'Technique catalogue')
    for v in tech:require(v['url'].startswith('https://maniengine.com/threejsworld/technique/'),'External link')
    for v in files:
        slug=v['slug']
        require(re.fullmatch(r'[a-z0-9_-]+',slug,re.I) and isinstance(v['tags'],list),slug)
        v['url']='https://threejs.org/examples/#'+slug
        v['source']='https://github.com/mrdoob/three.js/blob/dev/examples/'+slug+'.html'
    return dict(projects=rows,examples=files,techniques=tech,counts=counts)
def outputs(d):
    slots='name id state section role url revision language licence archive fork parent pushed checked branch trial observation about aliases idChanged keywords source topics checkout'.split()
    result={
       'data/projects.csv':table(d['projects'],slots),
       'data/three-examples.csv':table(d['examples'],['section','slug','url','source','tags']),
       'data/techniques.csv':table(d['techniques'],['title','url','task'])}
    sections=collections.defaultdict(list)
    for v in d['examples']:sections[v['section']].append(v)
    outline=['# Three.js example index','','[Example browser](https://threejs.org/examples/) · [CSV](../data/three-examples.csv) · [Manifest identifiers](../data/sources.json)','',
           f"{len(d['examples'])} entries from the Three.js development-branch manifest. The links follow upstream and can differ from a pinned runtime. Only the index and its metadata were checked in bulk. See [the walking example](https://threejs.org/examples/#webgl_animation_walk) for the starting animation study.",'']
    for title,values in sections.items():
        outline+=['## '+title+' · '+str(len(values)),'','| Example | Source | Supplied tags |','|---|---|---|']
        for item in values:
            tags=', '.join(item['tags']).replace('|',', ')
            outline+=[f"| [{item['slug']}]({item['url']}) | [Source]({item['source']}) | {tags} |"]
        outline+=['']
    result['guide/examples.md']='\n'.join(outline).strip()+'\n'
    return result
def pack(d):
    def array(rows,ignore=()):
        fields=sorted({k for r in rows for k in r}-set(ignore))
        return dict(fields=fields,rows=[[r.get(k)for k in fields]for r in rows])
    short=dict(projects=array(d['projects'],['url','revision']),examples=array(d['examples']),
        techniques=d['techniques'],counts=d['counts'])
    stub=(UI/'index.html').read_text()
    for marker,name in [('STYLE','atlas.css'),('PROGRAM','atlas.js'),('DIAGRAM','mark.svg')]:
        token='<!--'+marker+'-->'
        require(stub.count(token)==1,token)
        stub=stub.replace(token,(UI/name).read_text())
    payload=json.dumps(short,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
    require(stub.count('<!--DATA-->')==1,'Data placeholder')
    return stub.replace('<!--DATA-->',payload).encode()
def main():
    a=argparse.ArgumentParser()
    a.add_argument('--check',action='store_true');a.add_argument('--html',type=Path)
    opts=a.parse_args()
    d=data();items=outputs(d)
    for p,s in items.items():
        b=s.encode();path=BASE/p
        if opts.check: require(path.read_bytes()==b,'Mismatch '+p)
        else: path.write_bytes(b)
    if opts.html:
        b=pack(d)
        if opts.check:require(opts.html.read_bytes()==b,'Outdated browser')
        else:
            opts.html.parent.mkdir(parents=True,exist_ok=True)
            opts.html.write_bytes(b)
        print('Browser bytes',len(b),'SHA-256',hashlib.sha256(b).hexdigest())
    print('Checked',len(d['projects']),'projects,',len(d['examples']),'examples,',len(d['techniques']),'techniques')
if __name__=='__main__':main()
