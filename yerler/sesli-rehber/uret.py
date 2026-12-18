"""Sesli rehber üretimi: python3 uret.py <slug> <dil> [<dil>...]
Paragraf paragraf ElevenLabs (önceki/sonraki metinle), md5 önbelleği; değişmeyen paragraf yeniden kredi harcamaz.
Çıktı: assets/sesli-rehber/<slug>-<dil>.mp3 (mono 48 kHz 64 kbps, -18 LUFS, başta 0,4 sn sessizlik)."""
import hashlib, json, os, subprocess, sys
KOK = os.path.dirname(os.path.abspath(__file__))
ONBELLEK = os.environ.get('SR_ONBELLEK', '/tmp/sr-onbellek')
SES = {'tr': 'pMQM2vAjnEa9PmfDvgkY', 'en': 'onwK4e9ZLuTAKqWW03F9', 'de': 'kaGxVtjLwllv1bi2GFag',
       'ru': 'rQOBu7YxCDxGiFdTm28w', 'ja': 'dPcjEUo6wYUfUq2tFJwq'}
ARA = 0.7
os.makedirs(ONBELLEK, exist_ok=True)
slug, diller = sys.argv[1], sys.argv[2:]
for dil in diller:
    pars = [p.strip().replace('\n', ' ') for p in open(f'{KOK}/metin/{dil}/{slug}.txt').read().split('\n\n') if p.strip()]
    parcalar = []
    for i, t in enumerate(pars):
        body = {'text': t, 'model_id': 'eleven_multilingual_v2'}
        if i > 0: body['previous_text'] = pars[i - 1]
        if i < len(pars) - 1: body['next_text'] = pars[i + 1]
        h = hashlib.md5(json.dumps([SES[dil], body], ensure_ascii=False).encode()).hexdigest()
        out = f'{ONBELLEK}/{h}.mp3'
        if not os.path.exists(out) or os.path.getsize(out) < 1000:
            r = subprocess.run(['curl', '-s', '-o', out + '.tmp', '-w', '%{http_code}', '-X', 'POST',
                f'https://api.elevenlabs.io/v1/text-to-speech/{SES[dil]}?output_format=mp3_44100_128',
                '-H', 'xi-api-key: dummy', '-H', 'Content-Type: application/json', '-d', json.dumps(body)],
                capture_output=True, text=True)
            if r.stdout != '200':
                print(dil, i + 1, 'HATA', r.stdout, open(out + '.tmp', errors='ignore').read()[:300]); sys.exit(1)
            os.rename(out + '.tmp', out)
            print(dil, i + 1, 'üretildi', len(t), flush=True)
        parcalar.append(out)
    girdi, filtre = [], []
    for j, p in enumerate(parcalar):
        girdi += ['-i', p]; filtre.append(f'[{j}:a]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur={ARA}[a{j}]')
    n = len(parcalar)
    fc = ';'.join(filtre) + ';' + ''.join(f'[a{j}]' for j in range(n)) + f'concat=n={n}:v=0:a=1,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=400,asetpts=N/SR/TB[o]'
    ara = f'{ONBELLEK}/{slug}-{dil}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *girdi, '-filter_complex', fc, '-map', '[o]', '-ac', '1', '-ar', '48000', ara], check=True)
    LN = 'loudnorm=I=-18:TP=-1.5:LRA=11'
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', ara, '-af', LN + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(o[o.rindex('{'):o.rindex('}') + 1])
    LN += f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    hedef = f'{KOK}/../../assets/sesli-rehber/{slug}-{dil}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ara, '-af', LN + ',aresample=48000,asetpts=N/SR/TB', '-ac', '1', '-ar', '48000', '-b:a', '64k', hedef], check=True)
    print(dil, 'tamam', hedef)
