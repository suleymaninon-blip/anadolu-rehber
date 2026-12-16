import json,subprocess,re,sys
md=open('/home/user/anadolu-rehber/filmler/ahlat/senaryo.md').read()
def satirlar(baslik):
    b=md.split(baslik)[1].split('###')[0].split('(Türkçe')[0]
    return [re.sub(r'^\d+\.\s*','',l).strip() for l in b.splitlines() if re.match(r'^\d+\.',l)]
SES={'en':('onwK4e9ZLuTAKqWW03F9',satirlar('### İngilizce')),'tr':('pMQM2vAjnEa9PmfDvgkY',satirlar('### Türkçe'))}
for dil,(vid,ls) in SES.items():
    for i,t in enumerate(ls):
        body={'text':t,'model_id':'eleven_multilingual_v2'}
        if i>0: body['previous_text']=ls[i-1]
        if i<len(ls)-1: body['next_text']=ls[i+1]
        out=f'{dil}{i+1}.mp3'
        r=subprocess.run(['curl','-s','-o',out,'-w','%{http_code}','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128','-H','xi-api-key: dummy','-H','Content-Type: application/json','-d',json.dumps(body)],capture_output=True,text=True)
        print(dil,i+1,r.stdout,len(t),flush=True)
