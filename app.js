const $=s=>document.getElementById(s),tools=[
['Compress','M3 3l6 6m0-5v5H4m17-6-6 6m5 0h-5V4M3 21l6-6H4m5 5v-5m12 6-6-6h5m-5 5v-5','Reduce JPEG file size.'],
['Resize','M14 3h7v7m0-7-7 7M3 14v7h7m-7 0 7-7','Scale to a new width.'],
['Convert','M3 8h18l-5-5m5 13H3l5 5','Switch image formats.'],
['Crop','M6 2v16h16M2 6h16v16','Fit a standard aspect ratio.'],
['Rotate','M3 10a9 9 0 1 1 2 8M3 4v6h6','Turn by 90° or 180°.'],
['Flip','M12 2v20M8 5 2 19h6zM16 5l6 14h-6z','Mirror either axis.'],
['Grayscale','M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18v18m3-16v14m3-13v12','Create a monochrome image.'],
['Watermark','M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2M8 15q0 3 3 3','Add your own signature.']]
const pos=(i,r)=>[Math.sin(i*Math.PI/4)*r,-Math.cos(i*Math.PI/4)*r]
let current=0,source,sample,seq=0,link,sampleURL,loading=0
const bytes=n=>n>1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB'
async function decode(file,name){
 const img=new Image(),url=URL.createObjectURL(file);img.src=url
 try{await img.decode();if(img.width*img.height>40000000)throw Error();return {img,name,size:file.size,type:file.type}}finally{URL.revokeObjectURL(url)}
}
const ready=fetch('sky.jpg').then(r=>r.blob()).then(b=>decode(b,'Meadow.jpg')).then(s=>{
 sample=s
}).catch(()=>{sample=null})
function pick(){$('upload').value='';$('upload').click()}
async function loadFile(file){
 if(!file)return
 const id=++loading
 try{if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error()
 const data=await decode(file,file.name);if(id!==loading)return;source=data;openTool(current)
 }catch{alert('Please choose a readable JPEG, PNG or WebP up to 40 megapixels.')}
}
$('upload').onchange=e=>loadFile(e.target.files[0])
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])}
$('close').onclick=()=>$('editor').close()
$('choice').onchange=e=>openTool(+e.target.value)

async function openTool(i){
 current=i;if(!source){await ready;source=sample}
 if(!source)return pick()
 $('title').textContent=tools[i][0];$('choice').value=i
 const select=arr=>'<select id=opt aria-label="Options">'+arr.map(v=>'<option>'+v+'</option>').join('')+'</select>'
 $('settings').innerHTML=['<label>JPEG quality <span id=q></span><input type=range id=opt value=65 min=5 max=100></label>','<label>Width in pixels<input id=opt type=number min=1 max=8192 value="'+Math.min(1920,Math.ceil(source.img.width/2))+'"></label>',select(['PNG','JPEG','WebP']),select(['Center square','16:9','4:5','3:2']),select(['90° clockwise','180°','90° counterclockwise']),select(['Horizontal','Vertical']),'','<label>Watermark text<input id=opt maxlength=60 value="© OrbitKit"></label>'][i]
 if($('opt'))$('opt').oninput=()=>render(false)
 $('editor').querySelector('button:last-child').textContent=source===sample?'Choose your image':'Choose another image';if(!$('editor').open)$('editor').showModal()
 render(false)
}
function render(initial){
 const data=initial?sample:source,{img,name,size,type}=data,i=initial?0:current,v=initial?65:$('opt')?.value,k=$('opt')?.selectedIndex,id=initial?0:++seq
 let w=img.width,h=img.height,W=w,H=h,mime=type
 if(!initial){$('save').hidden=true;$('info').textContent='Preparing preview…';$('result').removeAttribute('src')}
 const fail=msg=>{if(!initial)$('info').textContent=msg}
 if(i===0){mime='image/jpeg';if(!initial)$('q').textContent=v+'%'}
 if(i===1){W=Number(v);H=Math.max(1,Math.round(h*W/w));if(!Number.isInteger(W)||W<1||Math.max(W,H)>8192||W*H>40000000)return fail('Choose a width that keeps both sides under 8,193 px and the image within 40 MP.')}
 if(i===2)mime='image/'+v.toLowerCase()
 if(i===3){let r=[1,16/9,4/5,1.5][k];W=Math.max(1,Math.round(Math.min(w,h*r)));H=Math.max(1,Math.round(Math.min(h,w/r)))}
 if(i===4&&k!==1)[W,H]=[h,w]
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
 if(!g)return fail('Try a smaller image.')
 if(mime==='image/jpeg'){g.fillStyle='white';g.fillRect(0,0,W,H)}
 g.save();g.translate(W/2,H/2)
 if(i===4)g.rotate((k+1)*Math.PI/2)
 if(i===5)g.scale(k?1:-1,k?-1:1)
 if(i===1){w=W;h=H}
 g.drawImage(img,-w/2,-h/2,w,h);g.restore()
 if(i===6){const pixels=g.getImageData(0,0,W,H),a=pixels.data;for(let j=0;j<a.length;j+=4)a[j]=a[j+1]=a[j+2]=.299*a[j]+.587*a[j+1]+.114*a[j+2];g.putImageData(pixels,0,0)}
 if(i===7){if(!v.trim())return fail('Enter your watermark text.');g.font='bold '+Math.min(W/20,H/9)+'px Arial';g.textAlign='right';g.fillStyle='white';g.shadowColor='black';g.shadowBlur=W/140;g.fillText(v,W*.96,H*.93,W*.92)}
 c.toBlob(b=>{
 if(!initial&&id!==seq)return
 if(!b||b.type!==mime)return fail('This browser cannot export that format or size. Try PNG or a smaller image.')
 const url=URL.createObjectURL(b)
 if(initial){sampleURL=url;$('after').src=url;$('size').textContent=bytes(b.size)+' · '+Math.round(100*(1-b.size/size))+'% smaller';return}
 if(link)URL.revokeObjectURL(link);link=url;$('result').src=url
 $('info').textContent=name+' · '+bytes(size)+' → '+bytes(b.size)+' · '+W+' × '+H+(i===0&&b.size>=size?' · Larger than original. Lower the quality.':'')
 $('save').href=url;$('save').download=name.replace(/\.[^.]+$/,'')+'-'+tools[i][0].toLowerCase()+'.'+mime.slice(6);$('save').textContent='Download '+mime.slice(6).toUpperCase();$('save').hidden=false
 },mime,i===0?v/100:.94)
}
