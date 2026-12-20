export function plain(value){
  const span=document.createElement("span");
  span.textContent=String(value??"");
  return span.innerHTML;
}
export async function debate(base,system,messages,model="gpt-6-luna"){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),18000);
  try {
    const history=messages.slice(-14);
    if(!history.length && model.startsWith("gemini-")) history.push({role:"user",content:"Présente brièvement ton point de vue."});
    for(const candidate of model==="gpt-6-luna"?[model,"gpt-4o-mini"]:[model]){
      const response=await fetch(base+"/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:candidate,system,messages:history,temperature:1}),signal:controller.signal
      });
      if(candidate==="gpt-6-luna" && [400,404,422].includes(response.status)) continue;
      if(!response.ok) break;
      const data=await response.json();
      if(typeof data.reply==="string" && data.reply.trim()) return data.reply.trim();
      break;
    }
    throw new Error("Service de dialogue indisponible");
  } finally {clearTimeout(timer);}
}

export function showPrompt(node, prompts, index){
  if(!node) return;
  node.setAttribute("role","status");
  node.textContent="Sans IA · "+prompts[index%prompts.length];
  node.scrollIntoView({block:"nearest"});
}
