const categories=['Popular','Images','PDF','Text'],colors=['#2580fa','#8c54ec','#13b77b','#fa6044','#ef9a0b','#e34c9e','#00a7c9','#5364ef']
const all=[...tools.map(([n,,d],i)=>[n,['minimize-2','maximize-2','repeat-2','crop','rotate-cw','flip-horizontal','contrast','droplet'][i],d]),
['Merge PDFs','files','Combine PDFs in selection order.'],['Extract','file-output','Save selected pages to a PDF.'],['Rotate PDF','rotate-cw','Turn every page clockwise.'],['Reorder','list-ordered','Arrange pages in a custom order.'],['Images to PDF','image','Place each image on a new page.'],['Number pages','hash','Add page numbers at the bottom.'],['Reverse','arrow-down-up','Reverse the page order.'],['Remove pages','file-minus','Delete selected pages.'],
['Word count','whole-word','Count words, characters and lines.'],['Clean text','eraser','Trim extra spaces and blank lines.'],['Change case','case-sensitive','Switch between letter cases.'],['Sort lines','list-ordered','Alphabetize lines in either direction.'],['Deduplicate','copy-check','Keep the first copy of each line.'],['Slugify','link','Make a URL slug from a title.'],['JSON format','braces','Validate and indent JSON.'],['Find & replace','replace','Replace exact text throughout.']]
const group=i=>Math.floor(i/8)+1
const logo='<svg viewBox="0 0 40 40">'+Array.from({length:8},(_,j)=>'<rect x="17.5" y="2" width="5" height="14" rx="2.5" transform="rotate('+j*45+' 20 20)"/>').join('')+'</svg>'
document.querySelectorAll('.mark').forEach(m=>m.innerHTML=logo)
if(/Mac|iPhone|iPad/.test(navigator.platform))document.querySelector('.shortcut').textContent='⌘ K'
const icon=n=>'<i data-lucide="'+n+'"></i>', tile=(i,k)=>'<span class=tile style="--tone:'+colors[k%8]+'">'+icon(all[i][1])+'</span>'
let cat=0,filter=0
function searchTools(){$('tools').scrollIntoView();$('query').focus({preventScroll:true});filter=0;$('query').value='';list()}
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if((e.key==='/'&&!e.target.matches('input,textarea'))||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();searchTools()}})
function demo(){source=null;openTool(0)}
tools.forEach(([name],i)=>$('choice').add(new Option(name,i)))
categories.forEach((n,i)=>{
 const b=document.createElement('button');b.innerHTML=icon(['star','image','file-text','type'][i])+n;b.onclick=()=>wheel(i);$('tabs').append(b)
 const f=document.createElement('button');f.textContent=i?n:'All';f.onclick=()=>{filter=i;list()};$('filters').append(f)
})
function wheel(c){
 cat=c;[...$('tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===c))
 $('arcs').innerHTML='';document.querySelectorAll('.slice').forEach(b=>b.remove())
 let ids=c?Array.from({length:8},(_,i)=>8*(c-1)+i):[0,1,2,8,16,17,3,12]
 ids.forEach((i,k)=>{
 const [x,y]=pos(k,35.3),b=document.createElement('button'),arc=document.createElementNS('http://www.w3.org/2000/svg','path')
 arc.setAttribute('d','M'+pos(k-.5,98)+' A98 98 0 0 1 '+pos(k+.5,98)+' L'+pos(k+.5,36)+' A36 36 0 0 0 '+pos(k-.5,36)+'Z')
 $('arcs').append(arc)
 b.className='slice';b.style.cssText='left:'+(50+x)+'%;top:'+(50+y)+'%';b.innerHTML=tile(i,k)+all[i][0];$('wheel').append(b)
 for(const el of [b,arc]){el.onclick=()=>launch(i);el.onmouseenter=()=>arc.classList.add('active');el.onmouseleave=()=>arc.classList.remove('active')}
 })
 lucide.createIcons()
}
function list(){
 [...$('filters').children].forEach((b,i)=>b.setAttribute('aria-pressed',filter===i))
 $('grid').innerHTML=''
 all.forEach(([n,,d],i)=>{
 const g=categories[group(i)]
 if(filter&&group(i)!==filter||!(n+' '+d+' '+g).toLowerCase().includes($('query').value.toLowerCase().trim()))return
 const b=document.createElement('button');b.innerHTML=tile(i,i)+'<small>'+g+'</small><b>'+n+'</b><p>'+d+'</p>';b.onclick=()=>launch(i);$('grid').append(b)
 })
 $('empty').hidden=!!$('grid').children.length
 lucide.createIcons()
}
$('query').oninput=list
wheel(0);list()
let pdfURL,job=0
function launch(i){
 if(i<8)return openTool(i)
 $('nameTool').textContent=all[i][0];$('description').textContent=all[i][2];$('statusLine').textContent='';$('download').hidden=true
 if(i>=16)textEditor(i);else pdfEditor(i)
 $('extra').showModal()
}
function textEditor(i){
 const options={18:'<select id=mode aria-label="Case"><option>UPPERCASE</option><option>lowercase</option><option>Title Case</option></select>',19:'<select id=mode aria-label="Direction"><option>A to Z</option><option>Z to A</option></select>',23:'<input id=match placeholder="Find"><input id=sub placeholder="Replace with">'}
 $('inputs').innerHTML='<textarea id=original aria-label="Input text" placeholder="Paste text here…"></textarea>'+(options[i]||'')+'<textarea id=output readonly aria-label="Result" placeholder="Result"></textarea><button class=orange id=copy>Copy result</button>'
 const update=()=>{
 let s=$('original').value,lines=s.split('\n'),m=$('mode')?.selectedIndex,r=''
 $('statusLine').textContent=''
 try{switch(i){
 case 16:r=(s.trim()?s.trim().split(/\s+/).length:0)+' words · '+Array.from(s).length+' characters · '+(s?lines.length:0)+(s&&lines.length===1?' line':' lines');break
 case 17:r=lines.map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n');break
 case 18:r=m===0?s.toUpperCase():m===1?s.toLowerCase():s.toLowerCase().replace(/(^|\s)\p{L}/gu,c=>c.toUpperCase());break
 case 19:r=lines.sort((a,b)=>(m?-1:1)*a.localeCompare(b,undefined,{numeric:true})).join('\n');break
 case 20:r=[...new Set(lines)].join('\n');break
 case 21:r=s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,'-').replace(/^-|-$/g,'');break
 case 22:r=s.trim()?JSON.stringify(JSON.parse(s),null,2):'';break
 case 23:r=$('match').value?s.split($('match').value).join($('sub').value):s
 }}catch{$('statusLine').textContent='Invalid JSON. Check the brackets, quotes and commas.'}
 $('output').value=r
 }
 $('inputs').oninput=update;update()
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('output').value);$('statusLine').textContent='Copied'}catch{$('output').select();$('statusLine').textContent='Select Copy on your device.'}}
}
function pdfEditor(i){
 const range=[9,11,15].includes(i)
 $('inputs').innerHTML='<input id=files aria-label="Files" type=file '+([8,12].includes(i)?'multiple ':'')+'accept="'+(i===12?'image/png,image/jpeg,image/webp':'application/pdf')+'"><div id=order></div>'+(range?'<label>Page numbers in order<input id=pages placeholder="Example: 3, 1-2"></label>':'')+(i===10?'<select id=angle aria-label="Rotation"><option>90°</option><option>180°</option><option>270°</option></select>':'')+'<button class=orange id=build>Create PDF</button>'
 function reset(){job++;$('download').hidden=true;$('statusLine').textContent='';$('build').disabled=false;if(pdfURL)URL.revokeObjectURL(pdfURL)}
 reset();$('inputs').oninput=reset
 $('files').onchange=()=>{$('order').textContent=Array.from($('files').files,f=>f.name).join(' → ')}
 $('build').onclick=async()=>{
 reset();const id=job,files=[...$('files').files],say=s=>{if(id===job)$('statusLine').textContent=s}
 if(files.length<(i===8?2:1))return say(i===8?'Choose two or more PDF files together.':'Choose a file first.')
 $('build').disabled=true;say('Creating PDF…')
 try{
 const {PDFDocument,degrees}=PDFLib
 let out=await PDFDocument.create()
 for(const file of files){
 if(id!==job)return
 if(i===12){
 const {img}=await decode(file,file.name),c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0)
 const pic=await out.embedPng(c.toDataURL()),scale=Math.min(595/img.width,842/img.height),width=img.width*scale,height=img.height*scale
 out.addPage([width,height]).drawImage(pic,{x:0,y:0,width,height});continue
 }
 const doc=await PDFDocument.load(await file.arrayBuffer()),n=doc.getPageCount();let ids=doc.getPageIndices()
 if(i===10||i===13){
 out=doc;doc.getPages().forEach((p,j)=>{if(i===10)p.setRotation(degrees((p.getRotation().angle+90*($('angle').selectedIndex+1))%360));else p.drawText(String(j+1),{x:p.getWidth()/2,y:14,size:11})});continue
 }
 if(range){
 const want=[]
 for(let part of $('pages').value.split(',')){
 const parsed=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
 if(!parsed||+parsed[1]<1||+(parsed[2]||parsed[1])>n||+(parsed[2]||parsed[1])<+parsed[1])return say('Use page numbers from 1 to '+n+' and ascending ranges.')
 for(let j=+parsed[1];j<=+(parsed[2]||parsed[1]);j++){want.push(j-1);if(want.length>10000)return say('Select up to 10,000 pages.')}
 }
 if(i===11&&(want.length!==n||new Set(want).size!==n))return say('Include each of the '+n+' pages once.')
 const selected=new Set(want);ids=i===15?ids.filter(j=>!selected.has(j)):want
 if(!ids.length)return say('Keep at least one page.')
 }
 if(i===14)ids.reverse()
 for(const p of await out.copyPages(doc,ids))out.addPage(p)
 }
 const data=await out.save();if(id!==job)return
 pdfURL=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));$('download').href=pdfURL;$('download').download='OrbitKit-'+all[i][0]+'.pdf';$('download').hidden=false;say('Ready · '+out.getPageCount()+' page(s) · '+bytes(data.length))
 }catch{say(i===12?'Choose readable JPEG, PNG or WebP files.':'Could not create this PDF. Try a smaller, unlocked PDF.')}finally{if(id===job)$('build').disabled=false}
 }
}
